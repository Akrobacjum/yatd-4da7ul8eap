using System;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Gloomheart: Dungeon Roguelike")]
[assembly: AssemblyProduct("Gloomheart: Dungeon Roguelike")]
[assembly: AssemblyVersion("0.38.1.0")]
[assembly: AssemblyInformationalVersion("0.38.1-preview")]
// Without this the runtime applies .NET 4.0 rules to a program built with the
// bare compiler: HTTPS then offers only TLS 1.0, which GitHub Pages refuses,
// and every update check ends with "Cannot reach the server".
[assembly: System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.8", FrameworkDisplayName = ".NET Framework 4.8")]

#if !DEMO
internal static class GameRequests
{
    const string Sync = "https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1";
#if DESKTOP_REPORTS
    const string Config = "https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json";
    const string Echo = "https://script.googleusercontent.com/macros/echo?";
    static readonly System.Text.RegularExpressions.Regex Script = new System.Text.RegularExpressions.Regex(
        @"\Ahttps://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec\z");
#endif

    internal static bool Allows(CoreWebView2WebResourceContext context, string method, string url)
    {
        // WebView2 may classify fetch as XmlHttpRequest. Never permit a
        // document, script, frame, image, etc. to use the API exceptions.
        if (context != CoreWebView2WebResourceContext.XmlHttpRequest &&
            context != CoreWebView2WebResourceContext.Fetch) return false;
        if (url == Sync) return method == "POST" || method == "OPTIONS";
#if DESKTOP_REPORTS
        if (url == Config) return method == "GET";
        // Apps Script can redirect its reply to a single-use echo URL.
        if (method == "GET") return url.StartsWith(Echo, StringComparison.Ordinal) && url.Length > Echo.Length;
        if (method == "POST") return Script.IsMatch(url);
#endif
        return false;
    }
}
#endif

internal sealed class DungeonWindow : Form
{
#if DEMO
    const string GameTitle = "Gloomheart · Demo";
    const string AppKey = "YATD-Demo";
#else
    const string GameTitle = "Gloomheart: Dungeon Roguelike";
    const string AppKey = "YATD";
#endif
    const string Host = "yatd.example";
    const string Origin = "https://" + Host + "/";
    const string Page = Origin + "index.html";

    readonly WebView2 web = new WebView2();
    bool full, closing, ready, shortcutHeld;
    Rectangle beforeFull;
    FormWindowState beforeState;

    static string L(string pl, string en) =>
        CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "pl" ? pl : en;

    [STAThread]
    static void Main()
    {
        bool first;
        using (var single = new Mutex(true, @"Local\Akrobacjum." + AppKey, out first))
        {
            if (!first)
            {
                MessageBox.Show(L("Gra już działa.", "The game is already running."), GameTitle);
                return;
            }
            CoreWebView2Environment.SetLoaderDllFolderPath(AppDomain.CurrentDomain.BaseDirectory);
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new DungeonWindow());
        }
    }

    DungeonWindow()
    {
        Text = GameTitle;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(12, 10, 17);
        AutoScaleMode = AutoScaleMode.None;
        StartPosition = FormStartPosition.CenterScreen;
        var area = Screen.FromPoint(Cursor.Position).WorkingArea;
        MinimumSize = new Size(800, 540);
        ClientSize = new Size(Math.Min(1440, area.Width - 70), Math.Min(900, area.Height - 90));
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);
        // The game opens on the whole screen. F11, Alt+Enter and the button in
        // the game's menu bring back the window.
        Load += (s, e) => SetFull(true);
        Shown += Start;
        Deactivate += async (s, e) => { shortcutHeld = false; if (!closing) await SuspendGame(); };
        FormClosing += SaveBeforeClosing;
    }

#if DESKTOP_REPORTS
    // Keep the local origin across launchers, updates and language changes.
    const string Loading = Origin + "checking.html";
    GameUpdate updater;
    GameUpdate.Game localGame;
    SessionUpdates session;
    readonly System.Windows.Forms.Timer pulse = new System.Windows.Forms.Timer { Interval = 1000 };
    readonly System.Diagnostics.Stopwatch uptime = System.Diagnostics.Stopwatch.StartNew();
    byte[] activePage;
    bool onLoader, loadingLocal, retryable, foreground = true;
    int checkId;
    CancellationTokenSource transfer;

    void HandleStartupNavigation(string uri)
    {
        if (onLoader && uri == Origin + "retry-update" && retryable)
        {
            retryable = false;
            BeginInvoke(new Action(CheckUpdate));
        }
    }

    async Task<string> NotifyGame(string state, string version)
    {
        if (onLoader || closing || !ready || IsDisposed) return "";
        try
        {
            // State names are constants and versions are validated numeric triples.
            string call = string.Format(CultureInfo.InvariantCulture,
                "typeof window.ydNativeUpdate==='function' && window.ydNativeUpdate('{0}','{1}')", state, version);
            var js = web.ExecuteScriptAsync(call);
            if (await Task.WhenAny(js, Task.Delay(2500)) != js) return "";
            switch (await js)
            {
                case "\"apply\"": return "apply";
                case "\"title\"": return "title";
                case "\"away\"": return "away";
                default: return "";
            }
        }
        catch (Exception) { return ""; } // A new document will get its own callback.
    }

    async Task<GameUpdate.Game> CheckChannel(GameUpdate.Game local, Action<string,string,int,int> report)
    {
        if (closing || IsDisposed || transfer != null) return local.As("offline");
        var cancel = new CancellationTokenSource();
        transfer = cancel;
        var stop = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var token = cancel.Token;
        token.Register(() => stop.TrySetResult(true));
        // Include DNS and proxy discovery. Extend only while actually downloading.
        cancel.CancelAfter(12000);
        Action<string,string,int,int> progress = (state, version, count, size) =>
        {
            if (token.IsCancellationRequested || IsDisposed) return;
            if (state == "downloading" && count == 0) cancel.CancelAfter(100000);
            BeginInvoke(new Action(() => {
                if (transfer == cancel && !token.IsCancellationRequested && !closing && !IsDisposed)
                    report(state, version, count, size);
            }));
        };
        var job = Task.Run(() => updater.Check(local, progress, token));
        await Task.WhenAny(job, stop.Task);
        transfer = null;
        _ = job.ContinueWith(t => { if (t.IsFaulted) { var ignored = t.Exception; } cancel.Dispose(); }, TaskScheduler.Default);
        return job.Status == TaskStatus.RanToCompletion ? job.Result : local.As("timeout");
    }

    async Task ShowProgress(int id, string state, string version, int bytes = 0, int size = 0)
    {
        if (id != checkId || !onLoader || closing || IsDisposed) return;
        try
        {
            // state is a local constant and version is a validated numeric triple.
            string call = string.Format(CultureInfo.InvariantCulture,
                "window.showUpdate && window.showUpdate('{0}','{1}',{2},{3})", state, version, bytes, size);
            await web.ExecuteScriptAsync(call);
        }
        catch (Exception) { /* The user may already be navigating away. */ }
    }

    async void CheckUpdate()
    {
        if (IsDisposed || closing || !onLoader || loadingLocal) return;
        int id = ++checkId;
        try
        {
            if (localGame == null)
            {
                loadingLocal = true;
                localGame = await Task.Run(() => updater.Local());
                loadingLocal = false;
            }
            if (IsDisposed || closing || !onLoader || id != checkId) return;
            await ShowProgress(id, "checking", localGame.Name);
            if (IsDisposed || closing || !onLoader || id != checkId) return;
            var result = await CheckChannel(localGame, (state, version, count, size) => {
                _ = ShowProgress(id, state, version, count, size);
            });
            if (IsDisposed || closing || !onLoader || id != checkId) return;
            bool success = result.State == "current" || result.State == "updated";
            retryable = !success;
            await ShowProgress(id, result.State, result.Name);
            await Task.Delay(success ? (result.State == "updated" ? 1200 : 650) : 4000);
            if (id == checkId && onLoader && !closing && !IsDisposed) Play(result);
        }
        catch (Exception)
        {
            if (id == checkId && onLoader && !closing && !IsDisposed) Play(localGame);
        }
    }

    void Play(GameUpdate.Game selected)
    {
        if (!onLoader || closing || IsDisposed) return;
        ++checkId;
        onLoader = false;
        selected = selected ?? new GameUpdate.Game(EmbeddedGame.Version, null, "bundled");
        activePage = selected.Page;
        localGame = null;
        session = new SessionUpdates(selected, () => uptime.ElapsedMilliseconds,
            NotifyGame, CheckChannel, ApplyUpdate, foreground);
        pulse.Start();
        web.CoreWebView2.Navigate(Page);
    }

    void ApplyUpdate(GameUpdate.Game selected)
    {
        if (closing || IsDisposed || !ready || selected.Page == null) return;
        // The title script has acknowledged replacement. Never use a remote URL.
        ready = false;
        activePage = selected.Page;
        web.CoreWebView2.Reload();
    }
#endif

    async void Start(object sender, EventArgs e)
    {
        string content = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "content");
        if (!File.Exists(Path.Combine(content, "index.html")))
        {
            Error(L("Rozpakuj całe archiwum z grą. Brakuje pliku content\\index.html.",
                    "Extract the whole archive. The file content\\index.html is missing."));
            return;
        }
        try
        {
            string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                          "Akrobacjum", AppKey, "WebView2");
            Directory.CreateDirectory(profile);
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            if (IsDisposed) return;
            await web.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var core = web.CoreWebView2;
            web.AllowExternalDrop = false;
            var settings = core.Settings;
            settings.AreHostObjectsAllowed = false;
            settings.IsWebMessageEnabled = false;
            settings.AreBrowserAcceleratorKeysEnabled = false;
            settings.AreDefaultContextMenusEnabled = false;
            settings.AreDevToolsEnabled = false;
            settings.IsZoomControlEnabled = false;
            settings.IsPinchZoomEnabled = false;
            settings.IsStatusBarEnabled = false;
            settings.IsSwipeNavigationEnabled = false;
#if DESKTOP_REPORTS
            string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                       "Akrobacjum", AppKey, "Updates");
            updater = new GameUpdate(data, EmbeddedGame.Version, Path.Combine(content, "index.html"));
            onLoader = true;
            pulse.Tick += (s,a) => { if (ready && !closing) _ = session?.Tick(); };
            Activated += (s,a) => {
                foreground = true;
                if (!closing) _ = session?.Foreground(true);
            };
            Deactivate += (s,a) => {
                foreground = false;
                _ = session?.Foreground(false);
            };
            FormClosed += (s,a) => {
                ++checkId; onLoader = false;
                pulse.Stop(); pulse.Dispose();
                session?.Close(); transfer?.Cancel();
            };
#else
            core.SetVirtualHostNameToFolderMapping(Host, content, CoreWebView2HostResourceAccessKind.Deny);
#endif
            core.NewWindowRequested += (s, a) => a.Handled = true;
            core.PermissionRequested += (s, a) => a.State = CoreWebView2PermissionState.Deny;
            core.NavigationStarting += (s, a) =>
            {
#if DESKTOP_REPORTS
                if (onLoader)
                {
                    if (a.Uri == Loading) return;
                    a.Cancel = true;
                    if (a.IsUserInitiated) HandleStartupNavigation(a.Uri);
                    return;
                }
#endif
                a.Cancel = !a.Uri.Equals(Page, StringComparison.OrdinalIgnoreCase);
#if DESKTOP_REPORTS
                if (!a.Cancel) { ready = false; session?.Navigating(); }
#endif
            };
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All,
                                                CoreWebView2WebResourceRequestSourceKinds.All);
            core.WebResourceRequested += (s, a) =>
            {
                var url = a.Request.Uri;
#if DESKTOP_REPORTS
                // Return the chosen bytes directly instead of mapping a mutable
                // cache directory. A language change reloads this same selection.
                if (a.Request.Method == "GET" && url == (onLoader ? Loading : Page))
                {
                    try
                    {
                        byte[] bytes = !onLoader && activePage != null ? activePage :
                            File.ReadAllBytes(Path.Combine(content, onLoader ? "checking.html" : "index.html"));
                        a.Response = env.CreateWebResourceResponse(new MemoryStream(bytes, false), 200, "OK",
                            "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
                    }
                    catch (IOException) { a.Response = env.CreateWebResourceResponse(null, 404, "Missing", ""); }
                    return;
                }
#else
                if (url.StartsWith(Origin, StringComparison.OrdinalIgnoreCase)) return;
#endif
                if (url.StartsWith("data:", StringComparison.OrdinalIgnoreCase) ||
                    url.StartsWith("blob:" + Origin, StringComparison.OrdinalIgnoreCase)) return;
#if !DEMO
                if (GameRequests.Allows(a.ResourceContext, a.Request.Method, url)) return;
#endif
                a.Response = env.CreateWebResourceResponse(null, 403, "Forbidden", "");
            };
            web.KeyDown += Shortcut;
            web.KeyUp += (s, a) => { if (a.KeyCode == Keys.F11 || a.KeyCode == Keys.Enter) shortcutHeld = false; };
            core.ContainsFullScreenElementChanged += (s, a) => SetFull(core.ContainsFullScreenElement);
            core.NavigationCompleted += (s, a) =>
            {
                if (a.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
#if DESKTOP_REPORTS
                if (onLoader)
                {
                    if (!a.IsSuccess) { BeginInvoke(new Action(CheckUpdate)); return; }
                    web.Focus();
                    if (localGame == null && !loadingLocal) CheckUpdate();
                    return;
                }
#endif
                if (a.IsSuccess)
                {
                    ready = true; web.Focus(); TellFull();
#if DESKTOP_REPORTS
                    _ = session?.Loaded();
#endif
                }
                else if (a.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
                    BeginInvoke(new Action(() => Error(L("Błąd wczytywania gry. ", "Error loading game. ") + a.WebErrorStatus)));
            };
            string init = "window.YATD_DESKTOP=true;window.ydNativeFull=" + (full ? "true;" : "false;");
#if DESKTOP_REPORTS
            using (var stream = typeof(DungeonWindow).Assembly.GetManifestResourceStream("title-update.js"))
            using (var script = new StreamReader(stream))
            {
                // AddScript also runs for subframes. Keep it out of the loader and
                // isolated archived games, and grant no host objects or messages.
                init += "if(window===window.top && location.href==='" + Page + "'){\n" +
                    script.ReadToEnd() + "\n}";
            }
#endif
            await core.AddScriptToExecuteOnDocumentCreatedAsync(init);
            if (IsDisposed) return;
#if DESKTOP_REPORTS
            core.Navigate(Loading);
#else
            core.Navigate(Page);
#endif
        }
        catch (Exception ex)
        {
            if (!IsDisposed) Error(L("Nie udało się uruchomić gry. Sprawdź instalację Microsoft Edge WebView2 Runtime (x64).",
                                    "Could not launch the game. Check your Microsoft Edge WebView2 Runtime (x64) installation.") +
                                   "\n\n" + ex.Message);
        }
    }

    void Error(string text)
    {
        if (IsDisposed || closing) return;
        MessageBox.Show(this, text, GameTitle, MessageBoxButtons.OK, MessageBoxIcon.Error);
        Close();
    }

    void Shortcut(object sender, KeyEventArgs e)
    {
        if (e.KeyCode != Keys.F11 && !(e.Alt && e.KeyCode == Keys.Enter)) return;
        e.Handled = true;
        if (shortcutHeld) return;
        shortcutHeld = true;
        // Accelerator events block the renderer until the handler returns.
        BeginInvoke(new Action(async () =>
        {
            if (closing || IsDisposed) return;
            if (full && web.CoreWebView2.ContainsFullScreenElement)
            {
                try { await web.ExecuteScriptAsync("document.exitFullscreen()"); }
                catch (Exception) { if (!IsDisposed) SetFull(false); }
            }
            else SetFull(!full);
        }));
    }

    void SetFull(bool value)
    {
        if (full == value || closing) return;
        full = value;
        if (full)
        {
            var screen = Screen.FromControl(this);
            beforeState = WindowState;
            beforeFull = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = screen.Bounds;
        }
        else
        {
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = beforeFull;
            WindowState = beforeState;
        }
        web.Focus();
        TellFull();
    }

    // The page cannot see a borderless window, so its full screen button asks this flag.
    async void TellFull()
    {
        if (!ready || closing || IsDisposed) return;
        try
        {
            await web.ExecuteScriptAsync("window.ydNativeFull=" + (full ? "true" : "false") +
                ";document.dispatchEvent(new Event('fullscreenchange'))");
        }
        catch (Exception) { /* The page is being replaced and will be told again. */ }
    }

    async Task SuspendGame()
    {
        if (!ready || IsDisposed) return;
        try { await web.ExecuteScriptAsync("if(typeof window.yatdSuspend==='function')window.yatdSuspend();"); }
        catch (Exception) { /* Renderer already closed or unavailable. */ }
    }

    async void SaveBeforeClosing(object sender, FormClosingEventArgs e)
    {
        if (closing || !ready || e.CloseReason == CloseReason.WindowsShutDown) return;
        closing = true;
        e.Cancel = true;
        await Task.Yield();
        await Task.WhenAny(SuspendGame(), Task.Delay(1500));
        if (!IsDisposed) Close();
    }
}

package pl.akrobacjum.yatd.preview;

import android.app.Activity;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;

/** The WebView stays on a local game page. A separate worker fetches signed updates. */
@SuppressWarnings("deprecation")
public final class GameActivity extends Activity implements TitleUpdates.Host {
    // This is a stable, private Web Storage origin. No request goes to this host.
    private static final String ORIGIN = "https://appassets.androidplatform.net/index.html";
    // A replacement Activity reads the cache after any already-running writer.
    private static final ExecutorService WORK = Executors.newSingleThreadExecutor();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private boolean resumed;
    private MobileUpdate updater;
    private TitleUpdates updates;
    private volatile String controls;
    private WebView game;
    private volatile byte[] activePage;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff09090b);
        game = new WebView(this);
        game.setBackgroundColor(0xff09090b);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        root.addView(game, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets edges = insets.getInsets(
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime() |
                    WindowInsets.Type.captionBar() | WindowInsets.Type.mandatorySystemGestures());
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        immersive();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }

        WebSettings settings = game.getSettings();
        settings.setUserAgentString(settings.getUserAgentString() + " YATD-Android/1");
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        final boolean full = checkSelfPermission(android.Manifest.permission.INTERNET)
                == PackageManager.PERMISSION_GRANTED;
        CookieManager.getInstance().setAcceptCookie(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(game, false);
        settings.setBlockNetworkLoads(!full);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setDomStorageEnabled(true);
        settings.setSupportZoom(false);
        // This WebView only hosts the offline game. The in-game mixer remembers mute.
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);
        game.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView w, String url, android.graphics.Bitmap icon) {
                if (game == w && updates != null) updates.pageStarted();
            }

            @Override public void onPageFinished(WebView w, String url) {
                if (game == w && updates != null && ORIGIN.equals(url)) updates.pageReady();
            }

            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                return !ORIGIN.equals(request.getUrl().toString());
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith("data:") || url.startsWith("blob:")) return null;
                if (req.isForMainFrame() && ORIGIN.equals(url) && "GET".equals(req.getMethod())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                                Collections.singletonMap("Cache-Control", "no-store"), openPage());
                    } catch (IOException ignored) { /* Fail closed instead of contacting the virtual host. */ }
                }
                if (NetworkPolicy.allows(full, req.isForMainFrame(), req.isRedirect(), req.getMethod(), url)) {
                    return null;
                }
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }

            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                if (req.isForMainFrame() && ORIGIN.equals(req.getUrl().toString())) {
                    w.post(() -> { if (game == w) showFileError(); });
                }
            }
        });
        if (full) startFullGame();
        else loadGame();
    }

    private static MobileUpdate updater(Context context) {
        try {
            PackageManager manager = context.getPackageManager();
            String id = context.getPackageName();
            boolean current = Build.VERSION.SDK_INT >= 28;
            PackageInfo app = manager.getPackageInfo(id, current
                    ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES);
            if (app.versionName == null || !app.versionName.endsWith("-preview")) return null;
            Signature[] signatures = current ? app.signingInfo.getApkContentsSigners() : app.signatures;
            if (signatures == null || signatures.length != 1) return null;
            PublicKey key = CertificateFactory.getInstance("X.509")
                    .generateCertificate(new ByteArrayInputStream(signatures[0].toByteArray())).getPublicKey();
            String version = app.versionName.substring(0, app.versionName.length() - "-preview".length());
            return new MobileUpdate(context.getNoBackupFilesDir(), key, id, version,
                    () -> context.getAssets().open("index.html"));
        } catch (PackageManager.NameNotFoundException | GeneralSecurityException | IOException | RuntimeException ignored) {
            return null;
        }
    }

    private void startFullGame() {
        Context app = getApplicationContext();
        WORK.execute(() -> {
            MobileUpdate update = updater(app);
            byte[] selected = update == null ? null : update.openCached();
            final String script;
            try {
                script = readText(app.getAssets().open("title-update.js"));
            } catch (IOException e) {
                ui.post(this::showFileError);
                return;
            }
            ui.post(() -> {
                if (game == null || isFinishing() || isDestroyed()) return;
                activePage = selected;
                controls = script;
                updater = update;
                updates = new TitleUpdates(this, update == null ? "" : update.current());
                if (resumed) updates.resume();
                loadGame();
            });
        });
    }

    @Override public void evaluate(String state, String version, Consumer<String> result) {
        if (game == null) return;
        // Only internal state names and strictly validated X.Y.Z numbers enter this call.
        String js = "typeof window.ydNativeUpdate==='function' && window.ydNativeUpdate('"
                + state + "','" + version + "')";
        game.evaluateJavascript(js, answer -> {
            if ("\"apply\"".equals(answer)) result.accept("apply");
            else if ("\"title\"".equals(answer)) result.accept("title");
            else if ("\"away\"".equals(answer)) result.accept("away");
            else result.accept(null);
        });
    }

    @Override public void later(int ms, Runnable action) {
        ui.postDelayed(action, ms);
    }

    @Override public void fetch(Consumer<String> downloading, Consumer<MobileUpdate.Result> complete) {
        MobileUpdate update = updater;
        WORK.execute(() -> {
            MobileUpdate.Result result = update == null
                    ? new MobileUpdate.Result("invalid", "", null)
                    : update.checkForUpdate(next -> ui.post(() -> downloading.accept(next)));
            ui.post(() -> complete.accept(result));
        });
    }

    @Override public void activate(byte[] page) {
        if (game == null || isFinishing() || isDestroyed()) return;
        activePage = page;
        loadGame();
    }

    private InputStream openPage() throws IOException {
        byte[] page = activePage;
        InputStream content = page == null ? getAssets().open("index.html") : new ByteArrayInputStream(page);
        if (controls == null) return content;
        try {
            return TitlePage.insert(content, controls);
        } catch (IOException failure) {
            content.close();
            throw failure;
        }
    }

    private static String readText(InputStream stream) throws IOException {
        try (InputStreamReader reader = new InputStreamReader(stream, StandardCharsets.UTF_8)) {
            StringBuilder page = new StringBuilder(stream.available());
            char[] chars = new char[16384];
            for (int n; (n = reader.read(chars)) != -1;) page.append(chars, 0, n);
            return page.toString();
        }
    }

    private void loadGame() {
        if (controls != null) {
            // Serve the selected page from memory at the same origin as old APKs.
            // Avoid duplicating a multi-megabyte string in the UI thread.
            game.loadUrl(ORIGIN);
            return;
        }
        try {
            game.loadDataWithBaseURL(ORIGIN, readText(openPage()), "text/html", null, ORIGIN);
        } catch (IOException e) {
            showFileError();
        }
    }

    private void showFileError() {
        if (game == null || isFinishing() || isDestroyed()) return;
        TextView error = new TextView(this);
        error.setText("Missing game files. Reinstall the APK.\nBrak plików gry. Zainstaluj APK ponownie.");
        setContentView(error);
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }

    @Override public void onBackPressed() {
        back();
    }

    private void back() {
        if (game != null) game.evaluateJavascript(
            "typeof window.yatdBack === 'function' && window.yatdBack() !== false",
            handled -> { if (!"true".equals(handled)) moveTaskToBack(true); });
    }

    @Override protected void onPause() {
        resumed = false;
        if (updates != null) updates.pause();
        if (game != null) {
            game.evaluateJavascript("if (window.yatdSuspend) window.yatdSuspend()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        if (game != null) game.onResume();
        if (updates != null) updates.resume();
    }

    @Override protected void onDestroy() {
        if (updates != null) updates.stop();
        ui.removeCallbacksAndMessages(null);
        activePage = null;
        if (game != null) {
            if (game.getParent() instanceof FrameLayout) ((FrameLayout) game.getParent()).removeView(game);
            game.destroy();
            game = null;
        }
        super.onDestroy();
    }
}

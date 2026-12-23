using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading;
using Game = GameUpdate.Game;

// dotnet run --project desktop/tests -- /absolute/path/to/mobile [older-mobile]
// dotnet run --project desktop/tests -- --live
// Never use a player profile. Only --live contacts the fixed preview channel.
internal static class Program
{
    const string Bundled = "0.0.0";
    const string Cache = "beta.bin";
    const string HeaderUrl = GameUpdate.Site + "update.txt";
    const string PageUrl = GameUpdate.Site + "game.dat";
    static int passed;

    static void Expect(bool ok, string description)
    {
        if (!ok) throw new Exception("FAILED: " + description);
        passed++;
    }

    sealed class Fixture
    {
        internal readonly string Version;
        internal readonly byte[] Header, Page;
        internal Fixture(string folder)
        {
            Header = File.ReadAllBytes(Path.Combine(folder, "update.txt"));
            Page = File.ReadAllBytes(Path.Combine(folder, "game.dat"));
            Version = Encoding.ASCII.GetString(Header).Split('\n').Single(s => s.StartsWith("version="))[8..];
        }

        internal void CheckCache(string folder)
        {
            using var file = new BinaryReader(File.OpenRead(Path.Combine(folder, Cache)));
            Expect(file.ReadInt32() == Header.Length && Header.AsSpan().SequenceEqual(file.ReadBytes(Header.Length))
                && Page.AsSpan().SequenceEqual(file.ReadBytes(Page.Length)) && file.BaseStream.ReadByte() == -1,
                "cache contains original signed bytes");
            Expect(!Directory.EnumerateFiles(folder, "*.tmp").Any(), "no temporary files left behind");
        }
    }

    // Serve the genuine metadata and page by default. Faults only affect the
    // requested stage. Never write into the supplied release directories.
    static Game Run(string folder, Fixture release, Game local, string state,
        byte[] header = null, byte[] page = null, string fault = null)
    {
        using var cancel = new CancellationTokenSource();
        int calls = 0;
        var progress = new List<(string Stage, string Version, int Count, int Total)>();
        byte[] Read(string url, int size, Action<int> received, CancellationToken token)
        {
            calls++;
            Expect(token == cancel.Token, "transport receives cancellation token");
            if (calls == 1)
            {
                Expect(url == HeaderUrl && size == 0 && received == null, "metadata request");
                if (fault == "offline") throw new WebException();
                if (fault == "timeout") throw new WebException("Timeout", WebExceptionStatus.Timeout);
                return header ?? release.Header;
            }
            Expect(calls == 2 && url == PageUrl && size == release.Page.Length && received != null,
                "only request the declared payload");
            byte[] data = page ?? release.Page;
            received(data.Length / 2);
            if (fault == "disconnect") throw new IOException("Connection interrupted");
            if (fault == "cancel") cancel.Cancel();
            token.ThrowIfCancellationRequested();
            received(data.Length);
            return data;
        }

        if (fault == "skip") cancel.Cancel();
        var updater = new GameUpdate(folder, Bundled, Read);
        var result = updater.Check(local, (s,v,n,t) =>
        {
            progress.Add((s,v,n,t));
            if (s == "verifying" && fault == "late-cancel") cancel.Cancel();
        }, cancel.Token);
        Expect(result.State == state, $"expected {state}, got {result.State} ({fault})");
        int expectedCalls = fault == "skip" ? 0 :
            header != null || state == "current" || state == "older" || fault == "offline" || fault == "timeout" ? 1 : 2;
        Expect(calls == expectedCalls, $"request count ({state})");
        if (state == "updated")
        {
            int length = release.Page.Length;
            Expect(progress.SequenceEqual(new[] {
                ("downloading", release.Version, 0, length), ("downloading", release.Version, length/2, length),
                ("downloading", release.Version, length, length), ("verifying", release.Version, length, length)
            }), "download and verification progress");
            string expected = Encoding.UTF8.GetString(release.Page)
                .Replace("window.YD.androidReports=true;", "window.YD.desktopReports=true;");
            Expect(result.Name == release.Version && result.Page != null &&
                expected.Contains("window.YD.desktopReports=true;") && Encoding.UTF8.GetString(result.Page) == expected,
                "only the platform flag changes after verification");
            release.CheckCache(folder);
        }
        else
        {
            Expect(result.Name == local.Name && result.Page == local.Page, "preserve selected local game");
            if (calls < 2) Expect(progress.Count == 0, "no download progress before valid newer metadata");
        }
        return result;
    }

    static void Offline(string folder, Fixture release, Fixture previous)
    {
        string cache = Path.Combine(folder, Cache);
        // The 1.x series left a cache that must not win over 0.36.0.
        string legacy = Path.Combine(folder, "preview-1.bin");
        Directory.CreateDirectory(folder);
        File.WriteAllBytes(legacy, new byte[] {1});
        var updater = new GameUpdate(folder, Bundled);
        Expect(!File.Exists(legacy), "the old series leaves no cache behind");
        var bundled = updater.Local();
        Expect(bundled.State == "bundled" && bundled.Name == Bundled && bundled.Page == null, "cold launch");
        var current = new GameUpdate(folder, release.Version).Local();
        Run(folder, release, current, "current");
        Expect(!File.Exists(cache), "current packaged release needs no cache");
        if (previous?.Version == "1.36.0")
        {
            // The last release of the old numbering is no update for the new series.
            Run(folder, previous, bundled, "current");
            using (var file = new BinaryWriter(File.Create(cache)))
            {
                file.Write(previous.Header.Length); file.Write(previous.Header); file.Write(previous.Page);
            }
            Expect(updater.Local().State == "bundled", "ignore a cached release of the old numbering");
            File.Delete(cache);
            previous = null;
        }
        var local = bundled;
        if (previous != null)
        {
            Expect(new Version(previous.Version) < new Version(release.Version), "second fixture must be older");
            Run(folder, previous, bundled, "updated");
            local = updater.Local();
            Expect(local.State == "cached" && local.Name == previous.Version, "loaded previous signed release");
        }

        var signature = (byte[])release.Header.Clone();
        int index = Encoding.ASCII.GetString(signature).IndexOf("signature=", StringComparison.Ordinal) + 10;
        signature[index] = (byte)(signature[index] == 'A' ? 'B' : 'A');
        Run(folder, release, local, "invalid", header: signature);
        Run(folder, release, local, "invalid", header: release.Header[..^1]);
        Run(folder, release, local, "invalid", header: new byte[4097]);
        Run(folder, release, local, "invalid", header: Encoding.ASCII.GetBytes(
            Encoding.ASCII.GetString(release.Header).Replace("channel=preview-1", "channel=preview-2")));
        var corrupt = (byte[])release.Page.Clone();
        corrupt[corrupt.Length / 2] ^= 1;
        Run(folder, release, local, "invalid", page: corrupt);
        Run(folder, release, local, "invalid", page: release.Page[..^1]);
        Run(folder, release, local, "offline", fault: "offline");
        Run(folder, release, local, "offline", fault: "disconnect");
        Run(folder, release, local, "timeout", fault: "timeout");
        Run(folder, release, local, "timeout", fault: "skip");
        Run(folder, release, local, "timeout", fault: "cancel");
        Run(folder, release, local, "timeout", fault: "late-cancel");
        if (previous != null) previous.CheckCache(folder);
        else Expect(!File.Exists(cache), "failed updates leave no cache");

        // A directory in the final file's place fails the rename after the
        // download has been verified, including on privileged CI machines.
        string blocked = Path.Combine(folder, "blocked");
        Directory.CreateDirectory(Path.Combine(blocked, Cache));
        Run(blocked, release, local, "storage");
        Expect(Directory.EnumerateFiles(blocked).All(f => Path.GetFileName(f) == "last-error.txt"), "storage failure cleans up partial download");

        var updated = Run(folder, release, local, "updated");
        var cached = new GameUpdate(folder, Bundled).Local();
        Expect(cached.State == "cached" && cached.Name == updated.Name &&
            updated.Page.AsSpan().SequenceEqual(cached.Page), "offline relaunch from verified cache");
        Run(folder, release, cached, "current");
        Run(folder, release, cached, "offline", fault: "offline");
        if (previous != null) Run(folder, previous, cached, "older");
        string newer = new Version(new Version(release.Version).Major + 1, 0, 0).ToString();
        var newerGame = new GameUpdate(folder, newer).Local();
        Expect(newerGame.State == "bundled" && newerGame.Name == newer, "prefer newer bundled game");
        Run(folder, release, newerGame, "older");
        release.CheckCache(folder);

        // A test package with the number of the final release must still get
        // the final content, and must keep it offline. The same content must not
        // be downloaded again.
        string desk = Path.Combine(folder, "test package");
        Directory.CreateDirectory(desk);
        string packaged = Path.Combine(desk, "index.html"), store = Path.Combine(desk, "Updates");
        string final = Encoding.UTF8.GetString(release.Page)
            .Replace("window.YD.androidReports=true;", "window.YD.desktopReports=true;");
        int pages = 0;
        byte[] Serve(string url, int size, Action<int> received, CancellationToken token)
        {
            if (size != 0) pages++;
            return size == 0 ? release.Header : release.Page;
        }
        GameUpdate Package() => new GameUpdate(store, release.Version, Serve, packaged);
        Game Ask(Game game) => Package().Check(game, (s,v,n,t) => {}, CancellationToken.None);
        File.WriteAllText(packaged, final);
        Expect(Ask(Package().Local()).State == "current" && pages == 0, "the final package is current");
        File.WriteAllText(packaged, final + "<!-- earlier build -->");
        var early = Package().Local();
        Expect(early.State == "bundled", "an earlier package starts with its own game");
        var fresh = Ask(early);
        Expect(fresh.State == "updated" && fresh.Name == release.Version && pages == 1 &&
            Encoding.UTF8.GetString(fresh.Page) == final, "an earlier package with the same number gets the final game");
        Expect(Ask(fresh).State == "current" && pages == 1, "the final game is downloaded once");
        var again = Package().Local();
        Expect(again.State == "cached" && Encoding.UTF8.GetString(again.Page) == final, "the final game stays after a restart");
        Expect(Ask(again).State == "current" && pages == 1, "a restart needs no download");
        File.WriteAllText(packaged, final);
        Expect(Package().Local().State == "bundled", "the final installer uses its own game");

        using (var file = File.OpenWrite(cache)) file.Write(new byte[] { 0xff, 0xff, 0xff, 0xff });
        Expect(updater.Local().State == "bundled", "invalid cache length falls back to bundled");
        using (var file = new BinaryWriter(File.Create(cache)))
        {
            file.Write(signature.Length); file.Write(signature); file.Write(release.Page);
        }
        Expect(updater.Local().State == "bundled", "recheck cached signature");
        using (var file = new BinaryWriter(File.Create(cache)))
        {
            file.Write(release.Header.Length); file.Write(release.Header); file.Write(corrupt);
        }
        Expect(updater.Local().State == "bundled", "recheck cached payload");
        using (var file = File.OpenWrite(cache)) file.SetLength(file.Length - 1);
        Expect(updater.Local().State == "bundled", "partial cached page falls back to bundled");
        using (var file = File.OpenWrite(cache)) file.SetLength(10);
        Expect(updater.Local().State == "bundled", "interrupted cache write falls back to bundled");
        Run(folder, release, updater.Local(), "updated");
        Console.WriteLine($"Offline update checks passed for {release.Version}.");
    }

    static void Live(string folder)
    {
        using var cancel = new CancellationTokenSource(TimeSpan.FromSeconds(110));
        var updater = new GameUpdate(folder, Bundled);
        int last = -1;
        var game = updater.Check(updater.Local(), (state, version, n, length) =>
        {
            Expect(n >= last && n <= length && length > 0, "bounded monotone transfer progress");
            last = n;
            if (n == 0 || state == "verifying") Console.WriteLine($"{state} {version} {n}/{length}");
        }, cancel.Token);
        Expect(game.State == "updated" && game.Page != null, $"live channel returned {game.State}");
        var cached = updater.Local();
        Expect(cached.State == "cached" && cached.Name == game.Name &&
            game.Page.AsSpan().SequenceEqual(cached.Page), "live update usable offline");
        Console.WriteLine($"Live update verified for {game.Name}.");
    }

    static int Main(string[] args)
    {
        if (args.Length is < 1 or > 2 || (args[0] == "--live" && args.Length != 1))
        {
            Console.Error.WriteLine("Usage: UpdateTests <mobile-directory> [older-mobile-directory] | --live");
            return 2;
        }
        string folder = Directory.CreateTempSubdirectory("YATD update ").FullName;
        try
        {
            if (args[0] == "--live") Live(folder);
            else Offline(folder, new Fixture(args[0]), args.Length == 2 ? new Fixture(args[1]) : null);
            SessionTests.Run(Expect).GetAwaiter().GetResult();
            Console.WriteLine($"{passed} checks passed.");
            return 0;
        }
        catch (Exception e)
        {
            Console.Error.WriteLine(e);
            return 1;
        }
        finally { Directory.Delete(folder, true); }
    }
}

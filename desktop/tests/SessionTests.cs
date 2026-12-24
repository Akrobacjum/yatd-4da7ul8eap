using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Game = GameUpdate.Game;

// Feed the real scheduler a manual clock and a simulated WebView. No player
// storage or network is involved. A separate suite verifies the signed bytes.
internal static class SessionTests
{
    internal static async Task Run(Action<bool,string> expect)
    {
        long now = 0;
        bool title = true, accepted = false, jsReady = false;
        int reads = 0, swaps = 0;
        var state = new List<string>();
        var loaded = new Game("1.35.9", null, "bundled");
        var update = new Game("1.35.10", new byte[] {1}, "updated");
        var result = loaded.As("current");
        TaskCompletionSource<Game> transfer = null;
        TaskCompletionSource<string> reply = null;
        Task<string> Notify(string action, string version)
        {
            state.Add(action);
            if (!jsReady) return Task.FromResult("");
            if (reply != null && action == "updated") return reply.Task;
            if (action == "updated" && (title || accepted)) return Task.FromResult("apply");
            return Task.FromResult(title ? "title" : "away");
        }
        Task<Game> Read(Game game, Action<string,string,int,int> progress)
        {
            reads++;
            if (result == update) progress("downloading",update.Name,0,1);
            return transfer?.Task ?? Task.FromResult(result);
        }
        var app = new SessionUpdates(loaded, () => now, Notify, Read, g => {
            swaps++; expect(g == update, "install the verified selection");
        }, true);

        await app.Loaded();
        jsReady = true;
        await app.Tick();
        expect(reads == 0 && state.Count == 2 && state[1] == "current", "retry document unlock without another download");
        app.Navigating();
        await app.Loaded();
        expect(reads == 0 && state[2] == "current", "language reload unlocks immediately");
        now = 59999;
        await app.Tick();
        expect(reads == 0, "title interval has not elapsed");
        now++;
        state.Clear();
        await app.Tick();
        expect(reads == 1 && string.Join(",",state) == "probe,checking,current", "check after sixty seconds on title");
        await app.Tick();
        expect(reads == 1, "idle title uses one check per interval");

        title = false;
        now += 60000;
        await app.Tick();
        expect(reads == 1 && state[state.Count - 1] == "probe", "no periodic network checks in a run");
        int callbacks = state.Count;
        now += 59000;
        await app.Tick();
        expect(state.Count == callbacks, "no every-second probes during play");
        await app.Foreground(false);
        now += 60000;
        await app.Tick();
        expect(reads == 1, "background timer remains quiet");
        result = loaded.As("timeout");
        await app.Foreground(true);
        await app.Foreground(true);
        expect(reads == 2 && state[state.Count - 1] == "offline", "one resume check, bounded timeout, offline fallback");
        foreach (var error in new[] { "invalid", "storage", "offline" })
        {
            result = loaded.As(error);
            await app.Foreground(false);
            await app.Foreground(true);
            expect(state[state.Count - 1] == error, "unlock after " + error);
        }

        result = update;
        state.Clear();
        await app.Foreground(false);
        transfer = new TaskCompletionSource<Game>();
        var checking = app.Foreground(true);
        await app.Tick();
        await app.Tick();
        expect(reads == 6 && string.Join(",",state) == "checking,downloading", "single active transfer");
        app.Navigating();
        await app.Loaded();
        transfer.SetResult(update);
        await checking;
        transfer = null;
        expect(swaps == 0 && state[state.Count - 1] == "updated", "new page sees pending status without interrupting play");
        now += 60000;
        await app.Tick();
        await app.Foreground(false);
        await app.Foreground(true);
        expect(reads == 6 && swaps == 0, "pending patch uses only the bridge");
        accepted = true;
        reply = new TaskCompletionSource<string>();
        var stale = app.Tick();
        app.Navigating();
        reply.SetResult("apply");
        await stale;
        reply = null;
        expect(swaps == 0, "old document cannot approve a replacement");
        await app.Loaded();
        await app.Tick();
        expect(swaps == 1 && reads == 6, "office acceptance applies once");
        await app.Loaded();
        expect(state[state.Count - 1] == "current" && reads == 6, "updated Start unlocked");

        title = true; accepted = false;
        app = new SessionUpdates(loaded, () => now, Notify, Read, g => swaps++, true);
        await app.Loaded();
        now += 60000;
        await app.Tick();
        expect(reads == 7 && swaps == 2, "title update installs automatically");
        // The final release over a test package that carries the same number.
        app = new SessionUpdates(new Game("1.35.10", null, "bundled"), () => now, Notify, Read, g => swaps++, true);
        await app.Loaded();
        now += 60000;
        await app.Tick();
        expect(reads == 8 && swaps == 3, "same number, new content installs on the title");
        await app.Loaded();
        await app.Foreground(false);
        transfer = new TaskCompletionSource<Game>();
        var quitting = app.Foreground(true);
        app.Close();
        transfer.SetResult(update);
        await quitting;
        expect(reads == 9 && swaps == 3, "closed window ignores late result");
        // A delayed WebView reply can arrive after focus has been lost and regained.
        title = true; accepted = false; transfer = null; result = update;
        app = new SessionUpdates(loaded, () => now, Notify, Read, g => swaps++, true);
        await app.Loaded();
        reply = new TaskCompletionSource<string>();
        now += 60000;
        var old = app.Tick();
        await app.Foreground(false);
        title = false;
        await app.Foreground(true);
        reply.SetResult("apply");
        await old;
        reply = null;
        expect(swaps == 3, "background acknowledgement cannot activate on return in a run");
        await app.Tick();
        expect(swaps == 3 && reads == 10, "fresh reply keeps update pending during a run");
        title = true;
        await app.Tick();
        expect(swaps == 4 && reads == 10, "fresh reply accepts cached update on title without redownload");
        Console.WriteLine("OK in-session updates, resume, timeouts, retries, document replacement and deferred install");
    }
}

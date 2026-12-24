using System;
using System.Threading.Tasks;

// All state transitions run on the Windows UI thread. The transport runs on a
// worker and marshals progress to that same thread. A replacement document
// must acknowledge the selected game before its Start button becomes active.
internal sealed class SessionUpdates
{
    internal const int IntervalMs = 60000;
    readonly Func<long> clock;
    readonly Func<string, string, Task<string>> notify;
    readonly Func<GameUpdate.Game, Action<string, string, int, int>, Task<GameUpdate.Game>> check;
    readonly Action<GameUpdate.Game> apply;
    GameUpdate.Game current, pending;
    long next;
    int document;
    bool closed, ready, busy, resume, sync, visible;
    string status = "current";

    internal SessionUpdates(GameUpdate.Game game, Func<long> clock,
        Func<string, string, Task<string>> notify,
        Func<GameUpdate.Game, Action<string, string, int, int>, Task<GameUpdate.Game>> check,
        Action<GameUpdate.Game> apply, bool visible)
    {
        current = game;
        this.clock = clock;
        this.notify = notify;
        this.check = check;
        this.apply = apply;
        this.visible = visible;
        next = clock() + IntervalMs;
    }

    internal void Close() { closed = true; pending = null; }
    internal void Navigating() { ++document; ready = false; }
    internal Task Loaded()
    {
        ready = true;
        sync = true;
        status = "current";
        return Tick();
    }

    internal Task Foreground(bool active)
    {
        // A late reply from the previous foreground session cannot approve
        // navigation. Ask the visible page again, keeping any verified update.
        if (!active && visible) ++document;
        if (active && !visible) resume = true;
        visible = active;
        return Tick();
    }

    bool Live(int id) => !closed && ready && visible && id == document;

    async Task ApplyIfSafe(int id)
    {
        if (!Live(id) || pending == null) return;
        // Never navigate while the player is in a run. The signed release is
        // already cached, so an unanswered prompt does not trigger a download.
        var answer = await notify("updated", pending.Name);
        if (!Live(id) || answer != "apply") return;
        current = pending;
        pending = null;
        resume = false;
        next = clock() + IntervalMs;
        Navigating();
        apply(current);
    }

    async Task ReportStatus(int id)
    {
        if (!sync || !Live(id)) return;
        string answer = await notify(status, current.Name);
        if (Live(id) && !string.IsNullOrEmpty(answer)) sync = false;
    }

    internal async Task Tick()
    {
        if (closed || busy || !visible || !ready) return;
        busy = true;
        try
        {
            int id = document;
            if (pending != null) { await ApplyIfSafe(id); return; }
            if (!resume)
            {
                if (clock() < next) { await ReportStatus(id); return; }
                string place = await notify("probe", current.Name);
                if (!Live(id)) return;
                if (place != "title" && !resume)
                {
                    if (place == "away") next = clock() + IntervalMs;
                    await ReportStatus(id);
                    return;
                }
            }

            // Foreground checks also run in the office and in a raid. The
            // bridge disables Start only on the title screen.
            string view = await notify("checking", current.Name);
            if (!Live(id) || string.IsNullOrEmpty(view)) return;
            resume = false;
            sync = false;
            GameUpdate.Game result;
            try
            {
                result = await check(current, (state, version, received, size) => {
                    if (state == "downloading" && received == 0 && Live(id))
                        _ = notify("downloading", version);
                });
            }
            catch (Exception) { result = current.As("offline"); }

            if (closed) return;
            next = clock() + IntervalMs;
            // Equal numbers: the signed release replaces a test package of itself.
            if (result.State == "updated" && result.Page != null &&
                new Version(result.Name) >= new Version(current.Name))
            {
                pending = result;
                await ApplyIfSafe(document);
                return;
            }
            status = result.State == "current" || result.State == "older" ? "current" :
                     result.State == "invalid" || result.State == "storage" ? result.State : "offline";
            sync = true;
            await ReportStatus(document);
        }
        finally { busy = false; }
    }
}

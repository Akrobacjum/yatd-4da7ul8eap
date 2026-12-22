package pl.akrobacjum.yatd.preview;

import java.util.function.Consumer;

/** UI thread only. No page exposes a native bridge, account token or game state. */
final class TitleUpdates {
    interface Host {
        void evaluate(String state, String version, Consumer<String> result);
        void later(int ms, Runnable action);
        void fetch(Consumer<String> downloading, Consumer<MobileUpdate.Result> complete);
        void activate(byte[] page);
    }

    private final Host host;
    private String state = "current", version;
    private boolean ready, visible, checking, stopped, needsCheck = true;
    private int generation, deadline;
    private byte[] pending;

    TitleUpdates(Host host, String version) {
        this.host = host;
        this.version = version;
    }

    void pageStarted() { ready = false; generation++; }

    void pageReady() {
        if (stopped || ready) return;
        ready = true;
        // A language reload after a completed check does not need another fetch.
        if (!checking && pending == null && !needsCheck) state = "current";
        show();
    }

    void pause() { visible = false; generation++; }

    void resume() {
        if (visible || stopped) return;
        visible = true;
        needsCheck = !checking && pending == null;
        show();
    }

    void stop() {
        stopped = true;
        pending = null;
        generation++;
        deadline++;
    }

    private void show() {
        if (!visible || !ready || stopped) return;
        if (needsCheck && !checking && pending == null) {
            begin();
        } else {
            notifyPage(state);
        }
    }

    private void begin() {
        checking = true;
        needsCheck = false;
        state = "checking";
        notifyPage(state);
        // Keep Play usable even if Android's DNS resolver or storage stalls.
        timeout(12000);
        host.fetch(next -> {
            if (stopped) return;
            version = next;
            state = "downloading";
            timeout(48000);
            show();
        }, result -> {
            if (stopped) return;
            deadline++;
            checking = false;
            version = result.version;
            state = result.state;
            pending = result.page;
            show();
        });
    }

    private void timeout(int delay) {
        int token = ++deadline;
        host.later(delay, () -> {
            if (token != deadline || !checking || stopped) return;
            // Do not start a parallel transfer. If it eventually succeeds the
            // page still has to grant explicit permission before activation.
            state = "offline";
            show();
        });
    }

    private void notifyPage(String event) {
        int token = ++generation;
        host.evaluate(event, version, result -> {
            if (token != generation || stopped || !visible || !ready) return;
            if ("updated".equals(event)) {
                if ("apply".equals(result)) {
                    byte[] selected = pending;
                    pending = null;
                    state = "current";
                    pageStarted();
                    host.activate(selected);
                } else {
                    schedule(token, 1000, () -> notifyPage("updated"));
                }
            } else if ("probe".equals(event)) {
                if ("title".equals(result) && !checking && pending == null) {
                    begin();
                } else {
                    scheduleProbe(token);
                }
            } else if (result == null) {
                // Older WebViews can deliver onPageFinished before scripts are ready.
                schedule(token, 500, () -> notifyPage(event));
            } else if (!checking) {
                scheduleProbe(token);
            }
        });
    }

    private void scheduleProbe(int token) {
        schedule(token, 60000, () -> notifyPage("probe"));
    }

    private void schedule(int token, int ms, Runnable action) {
        host.later(ms, () -> {
            if (token == generation && !stopped && ready && visible) action.run();
        });
    }
}

package pl.akrobacjum.yatd.preview;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.PriorityQueue;
import java.util.function.Consumer;

/** Deterministic UI clock, no device or network required. */
public final class TitleUpdatesTest implements TitleUpdates.Host {
    private static final String HERE = "1.35.10", NEXT = "1.35.11";
    private static final byte[] PAGE = {12, 4};
    private final TitleUpdates updates = new TitleUpdates(this, HERE);
    private final ArrayList<String> events = new ArrayList<>();
    private final PriorityQueue<Task> timers = new PriorityQueue<>((a,b) -> Long.compare(a.at,b.at));
    private long clock;
    private int checks, launches;
    private String screen = "title";
    private boolean hold;
    private Consumer<String> progress, deferred;
    private Consumer<MobileUpdate.Result> resolve;

    private static final class Task {
        long at;
        Runnable action;
        Task(long at, Runnable action) {this.at = at; this.action = action;}
    }

    private static void require(boolean value) {
        if (!value) throw new AssertionError();
    }

    @Override public void later(int ms, Runnable action) {timers.add(new Task(clock+ms, action));}
    @Override public void evaluate(String event, String version, Consumer<String> callback) {
        events.add(event+":"+version);
        if (hold) {deferred=callback;return;}
        callback.accept(screen);
    }
    @Override public void fetch(Consumer<String> downloading, Consumer<MobileUpdate.Result> result) {
        require(resolve==null);
        checks++;
        progress=downloading;resolve=result;
    }
    @Override public void activate(byte[] page) {
        require(page==PAGE);
        launches++;
    }

    private void advance(long ms) {
        long end=clock+ms;
        while(!timers.isEmpty() && timers.peek().at<=end) {
            Task task=timers.remove();
            clock=task.at; task.action.run();
        }
        clock=end;
    }
    private void finish(String state) {
        Consumer<MobileUpdate.Result> done=resolve;
        resolve=null;
        boolean fresh=state.equals("updated");
        done.accept(new MobileUpdate.Result(state, fresh?NEXT:HERE, fresh?PAGE:null));
    }
    private void last(String state, String version) {
        String actual=events.get(events.size()-1);
        if (!actual.equals(state+":"+version)) throw new AssertionError(actual);
    }

    private void regular() {
        updates.resume();
        require(checks==0);
        updates.pageStarted();updates.pageReady();updates.pageReady();
        last("checking",HERE);
        require(checks==1);
        finish("current");
        last("current",HERE);
        advance(60000-1);require(checks==1);
        advance(1);last("checking",HERE);require(checks==2);
        finish("offline");last("offline",HERE);
        updates.pageStarted();updates.pageReady();last("current",HERE);
        screen="away";
        advance(180000);last("probe",HERE);require(checks==2);
        updates.pause();int before=events.size();
        advance(120000);require(events.size()==before);
        updates.resume();last("checking",HERE);require(checks==3);
        finish("invalid");last("invalid",HERE);
        updates.pause();updates.resume();require(checks==4);
        finish("storage");last("storage",HERE);
        screen="title";advance(60000);require(checks==5);
        // A slow call must not lock Play indefinitely, or launch concurrent fetches.
        advance(12000);last("offline",HERE);
        updates.pause();updates.resume();require(checks==5);
        progress.accept(NEXT);last("downloading",NEXT);
        advance(48000);last("offline",NEXT);
        screen="away";
        finish("updated");last("updated",NEXT);
        int start=events.size();
        advance(5500);
        require(checks==5&&launches==0&&events.size()==start+5);
        updates.pause();advance(8000);
        require(events.size()==start+5);
        updates.resume();last("updated",NEXT);
        screen="apply";
        advance(1000);
        require(launches==1&&checks==5);
        screen="title";
        updates.pageStarted();updates.pageReady();last("current",NEXT);
        // Language changes unblock without restarting the network check.
        updates.pageStarted();updates.pageReady();last("current",NEXT);
        advance(60000);last("checking",NEXT);require(checks==6);
        updates.stop();finish("updated");advance(90000);
        require(launches==1&&checks==6);
    }

    private void immediate() {
        updates.pageReady();require(checks==0);
        updates.resume();progress.accept(NEXT);
        last("downloading",NEXT);
        screen="apply";finish("updated");require(launches==1);
        screen="title";updates.pageReady();last("current",NEXT);
        advance(45000);
        require(checks==1);
    }

    private void race() {
        updates.resume();updates.pageReady();
        progress.accept(NEXT);
        hold=true;finish("updated");
        updates.pause();
        deferred.accept("apply");require(launches==0);
        updates.resume();
        updates.pageStarted();
        deferred.accept("apply");require(launches==0);
        hold=false;screen=null;
        updates.pageReady();advance(4000);
        require(checks==1&&launches==0);
        screen="apply";advance(1000);require(launches==1);
        updates.stop();
    }

    private static void streamTest() throws Exception {
        String csp="<!doctype html><html><head><meta http-equiv=\"Content-Security-Policy\" content=\"script-src 'unsafe-inline'\">";
        String script="window.ydNativeUpdate=()=> 'Żółć';";
        StringBuilder page=new StringBuilder(csp);
        for(int i=0;i<3000;i++)page.append("😼ł");
        page.append("</head><body></body></html>");
        String expected=page.toString().replace(csp,csp+"<script>\n"+script+"\n</script>");
        byte[] raw=page.toString().getBytes(StandardCharsets.UTF_8);
        ByteArrayOutputStream result=new ByteArrayOutputStream();
        try(InputStream in=TitlePage.insert(new ByteArrayInputStream(raw),script)){
            byte[] buf=new byte[813];
            for(int n;(n=in.read(buf))!=-1;) result.write(buf,0,n);
        }
        require(Arrays.equals(result.toByteArray(),expected.getBytes(StandardCharsets.UTF_8)));
        require(Arrays.equals(raw,page.toString().getBytes(StandardCharsets.UTF_8)));
    }
    public static void main(String[] args) throws Exception {
        new TitleUpdatesTest().regular();
        new TitleUpdatesTest().immediate();
        new TitleUpdatesTest().race();
        streamTest();
        System.out.println("PASS title, resume, language, offline, timeout, stale callbacks, auto/manual activation, injection");
    }
}

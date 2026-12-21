package pl.akrobacjum.yatd.preview;

/** Run on a JVM without the Android SDK or access to the actual endpoints. */
public final class NetworkPolicyTest {
    private static int cases;
    private static void verify(boolean allowed, boolean redirect, String method, String url) {
        for (boolean full : new boolean[]{true, false}) {
            for (boolean main : new boolean[]{true, false}) {
                if (NetworkPolicy.allows(full, main, redirect, method, url) != (full && !main && allowed)) {
                    throw new AssertionError(method + " " + url);
                }
                cases++;
            }
        }
    }

    public static void main(String[] args) {
        String config = "https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json";
        String sync = "https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1";
        String script = "https://script.google.com/macros/s/test_123-Ab/exec";
        String response = "https://script.googleusercontent.com/macros/echo?user_content_key=test";
        verify(true, false, "POST", sync);
        verify(true, false, "OPTIONS", sync);
        verify(true, false, "GET", config);
        verify(true, false, "POST", script);
        verify(true, true, "GET", response);
        verify(false, false, "GET", response);
        verify(false, true, "POST", response);
        verify(false, true, "GET", config);
        verify(false, true, "POST", script);
        verify(false, false, "GET", script);
        verify(false, false, "POST", config);
        verify(false, false, "GET", sync);
        verify(false, false, "GET", config + "?x=1");
        verify(false, false, "POST", sync + "/else");
        verify(false, false, "POST", script + "?extra");
        verify(false, false, "POST", script.replace("test_123-Ab", "../other"));
        verify(false, false, "POST", script.replace("https:", "http:"));
        verify(false, false, "POST", script.replace(".com", ".com@other.invalid"));
        verify(false, false, "POST", script.replace(".com", ".com.other.invalid"));
        verify(false, false, "POST", script.replace("exec", "dev"));
        verify(false, true, "GET", response.replace("echo", "other"));
        System.out.println("OK " + cases + " Android network policy checks");
    }
}

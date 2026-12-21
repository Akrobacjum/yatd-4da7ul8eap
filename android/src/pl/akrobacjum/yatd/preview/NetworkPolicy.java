package pl.akrobacjum.yatd.preview;

import java.util.regex.Pattern;

/** Only API requests from the bundled game may use the network. */
final class NetworkPolicy {
    private static final String SYNC = "https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1";
    private static final String CONFIG = "https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json";
    private static final Pattern REPORT = Pattern.compile("https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]+/exec");
    private static final String RESPONSE = "https://script.googleusercontent.com/macros/echo?";

    private NetworkPolicy() {}

    static boolean allows(boolean full, boolean mainFrame, boolean redirect, String method, String url) {
        if (!full || mainFrame) return false;
        // Some WebViews intercept only the initial request. The page CSP also
        // limits fetch destinations on redirects. A direct GET here is blocked.
        if (redirect) return "GET".equals(method) && url.startsWith(RESPONSE);
        if (SYNC.equals(url)) return "POST".equals(method) || "OPTIONS".equals(method);
        if (CONFIG.equals(url)) return "GET".equals(method);
        return "POST".equals(method) && REPORT.matcher(url).matches();
    }
}

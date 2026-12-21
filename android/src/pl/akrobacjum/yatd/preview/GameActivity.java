package pl.akrobacjum.yatd.preview;

import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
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
import java.util.Collections;

/** The game stays in the APK. Only an optional save request can leave the WebView. */
@SuppressWarnings("deprecation")
public final class GameActivity extends Activity {
    // This is a stable, private Web Storage origin. No request goes to this host.
    private static final String ORIGIN = "https://appassets.androidplatform.net/index.html";
    private static final String SYNC = "https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1";
    private WebView game;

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
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                return !ORIGIN.equals(request.getUrl().toString());
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith("data:") || url.startsWith("blob:")) return null;
                if (ORIGIN.equals(url) && "GET".equals(req.getMethod())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
                    } catch (IOException ignored) { /* Fail closed instead of contacting the virtual host. */ }
                }
                if (full && !req.isForMainFrame() && !req.isRedirect() && SYNC.equals(url)
                        && ("POST".equals(req.getMethod()) || "OPTIONS".equals(req.getMethod()))) {
                    return null;
                }
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }

            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                // Older WebViews can request the base URL instead of replaying the document
                // on a language change. Never fall through to a network load.
                if (req.isForMainFrame() && ORIGIN.equals(req.getUrl().toString())) {
                    w.post(() -> { if (game == w) loadGame(); });
                }
            }
        });
        loadGame();
    }

    private void loadGame() {
        try (InputStream stream = getAssets().open("index.html");
             InputStreamReader reader = new InputStreamReader(stream, StandardCharsets.UTF_8)) {
            StringBuilder page = new StringBuilder(stream.available());
            char[] chars = new char[16384];
            for (int n; (n = reader.read(chars)) != -1;) page.append(chars, 0, n);
            game.loadDataWithBaseURL(ORIGIN, page.toString(), "text/html", null, ORIGIN);
        } catch (IOException e) {
            TextView error = new TextView(this);
            error.setText("Missing game files. Reinstall the APK.\nBrak plików gry. Zainstaluj APK ponownie.");
            setContentView(error);
        }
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
        if (game != null) {
            game.evaluateJavascript("if (window.yatdSuspend) window.yatdSuspend()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }

    @Override protected void onDestroy() {
        if (game != null) {
            if (game.getParent() instanceof FrameLayout) ((FrameLayout) game.getParent()).removeView(game);
            game.destroy();
            game = null;
        }
        super.onDestroy();
    }
}

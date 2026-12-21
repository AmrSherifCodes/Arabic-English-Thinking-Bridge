package com.amrsherif.thinkingenglish;

import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private String pendingShortcutRoute = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(OfflineSTTPlugin.class);
        registerPlugin(OfflineSpeechPlugin.class);
        registerPlugin(LocalTranslatorPlugin.class);
        registerPlugin(QuranAudioPlugin.class);
        UpdaterPluginRegistrar.register(this);
        super.onCreate(savedInstanceState);

        // Hardware volume keys control app speech (TTS) & sound effects, not the ringer.
        setVolumeControlStream(AudioManager.STREAM_MUSIC);

        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        // Android 16 (API 36) true Edge-to-Edge rendering with synchronized dark/parchment system bars
        Window window = getWindow();
        if (window != null) {
            WindowCompat.setDecorFitsSystemWindows(window, false);
            WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(window, window.getDecorView());
            if (insetsController != null) {
                insetsController.setAppearanceLightStatusBars(false);
                insetsController.setAppearanceLightNavigationBars(false);
            }
        }

        View contentView = findViewById(android.R.id.content);
        if (contentView != null) {
            contentView.setBackgroundColor(Color.parseColor("#141210"));
            ViewCompat.setOnApplyWindowInsetsListener(contentView, (v, windowInsets) -> {
                Insets insets = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                        | WindowInsetsCompat.Type.displayCutout()
                        | WindowInsetsCompat.Type.ime()
                );
                v.setPadding(insets.left, insets.top, insets.right, insets.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebSettings settings = this.bridge.getWebView().getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setDomStorageEnabled(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setGeolocationEnabled(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            applySystemFontScale(getResources().getConfiguration());
        }

        captureShortcutIntent(getIntent());
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applySystemFontScale(newConfig);
    }

    private void applySystemFontScale(Configuration config) {
        if (config == null || this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }
        float scale = Math.max(0.85f, Math.min(1.5f, config.fontScale));
        int zoom = Math.round(scale * 100f);
        this.bridge.getWebView().getSettings().setTextZoom(zoom);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureShortcutIntent(intent);
        dispatchPendingShortcutRoute();
    }

    @Override
    public void onResume() {
        super.onResume();
        dispatchPendingShortcutRoute();
    }

    private void captureShortcutIntent(Intent intent) {
        if (intent == null) return;
        String extraRoute = intent.getStringExtra("tb_shortcut_route");
        if (extraRoute != null && !extraRoute.isEmpty()) {
            pendingShortcutRoute = extraRoute;
            return;
        }
        Uri data = intent.getData();
        if (data != null && "thinkingbridge".equalsIgnoreCase(data.getScheme())) {
            String host = data.getHost();
            String path = data.getPath();
            if ("quran".equalsIgnoreCase(host) || "/quran".equalsIgnoreCase(path)) {
                pendingShortcutRoute = "/quran";
            } else if ("dictionary".equalsIgnoreCase(host) || "/dictionary".equalsIgnoreCase(path)) {
                pendingShortcutRoute = "/dictionary";
            } else if ("continue".equalsIgnoreCase(host) || "languages".equalsIgnoreCase(host) || "/languages".equalsIgnoreCase(path)) {
                pendingShortcutRoute = "/languages";
            } else if (path != null && path.startsWith("/")) {
                pendingShortcutRoute = path;
            }
        }
    }

    private void dispatchPendingShortcutRoute() {
        if (pendingShortcutRoute == null || this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }
        final String route = pendingShortcutRoute;
        pendingShortcutRoute = null;
        final String safeRoute = route.replace("\\", "").replace("'", "");
        this.bridge.getWebView().post(() -> {
            if (this.bridge != null && this.bridge.getWebView() != null) {
                String js = "window.dispatchEvent(new CustomEvent('tb:shortcut-route', { detail: { path: '" + safeRoute + "' } }));";
                this.bridge.getWebView().evaluateJavascript(js, null);
            }
        });
    }
}

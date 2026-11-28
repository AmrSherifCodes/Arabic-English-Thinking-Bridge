package com.amrsherif.thinkingenglish;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Capacitor bridge to QuranAudioService (AndroidX Media3 ExoPlayer + MediaSessionService).
 */
@CapacitorPlugin(
    name = "QuranAudio",
    permissions = {
        @Permission(
            alias = "notifications",
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        )
    }
)
public class QuranAudioPlugin extends Plugin {

    @Override
    public void load() {
        super.load();
        QuranAudioService.setStateListener(snapshot -> {
            JSObject payload = snapshotToJS(snapshot);
            notifyListeners("stateChange", payload);
        });
    }

    @Override
    protected void handleOnDestroy() {
        QuranAudioService.setStateListener(null);
        super.handleOnDestroy();
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            call.resolve(ret);
            return;
        }
        Context ctx = getContext();
        if (ctx != null && ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            call.resolve(ret);
            return;
        }
        requestPermissionForAlias("notifications", call, "notificationsPermissionCallback");
    }

    @PermissionCallback
    private void notificationsPermissionCallback(PluginCall call) {
        boolean granted = getPermissionState("notifications") == PermissionState.GRANTED;
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        call.resolve(ret);
    }

    @PluginMethod
    public void play(PluginCall call) {
        int surahNumber = call.getInt("surahNumber", 1);
        int ayahNumber = call.getInt("ayahNumber", 1);
        String reciterId = call.getString("reciterId", "ar.husary");
        String reciterName = call.getString("reciterName", "محمود خليل الحصري");
        int bitrate = call.getInt("bitrate", 64);
        int repeatCount = call.getInt("repeatCount", 1);
        float playbackSpeed = call.getFloat("playbackSpeed", 1.0f);
        String sleepTimerMode = call.getString("sleepTimerMode", "off");
        long sleepTimerEndMs = call.getLong("sleepTimerEndMs", 0L);
        boolean continueSurahs = call.getBoolean("continueSurahs", true);

        Context ctx = getContext();
        if (ctx == null) {
            call.reject("Context unavailable");
            return;
        }

        QuranAudioService.dispatchToService(ctx, () -> {
            QuranAudioService svc = QuranAudioService.getInstance();
            if (svc != null) {
                svc.startPlayback(
                    surahNumber,
                    ayahNumber,
                    reciterId,
                    reciterName,
                    bitrate,
                    repeatCount,
                    playbackSpeed,
                    sleepTimerMode,
                    sleepTimerEndMs,
                    continueSurahs
                );
            }
        });

        JSObject ret = new JSObject();
        ret.put("started", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void pause(PluginCall call) {
        QuranAudioService svc = QuranAudioService.getInstance();
        if (svc != null) {
            Context ctx = getContext();
            if (ctx != null) {
                QuranAudioService.dispatchToService(ctx, svc::pausePlaybackInternal);
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void resume(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.resolve();
            return;
        }
        QuranAudioService.dispatchToService(ctx, () -> {
            QuranAudioService svc = QuranAudioService.getInstance();
            if (svc != null) {
                svc.resumePlaybackInternal();
            }
        });
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        QuranAudioService svc = QuranAudioService.getInstance();
        if (svc != null) {
            Context ctx = getContext();
            if (ctx != null) {
                QuranAudioService.dispatchToService(ctx, svc::stopPlaybackInternal);
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void next(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.resolve();
            return;
        }
        QuranAudioService.dispatchToService(ctx, () -> {
            QuranAudioService svc = QuranAudioService.getInstance();
            if (svc != null) {
                svc.skipNext();
            }
        });
        call.resolve();
    }

    @PluginMethod
    public void previous(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.resolve();
            return;
        }
        QuranAudioService.dispatchToService(ctx, () -> {
            QuranAudioService svc = QuranAudioService.getInstance();
            if (svc != null) {
                svc.skipPrevious();
            }
        });
        call.resolve();
    }

    @PluginMethod
    public void setOptions(PluginCall call) {
        Integer repeatCount = call.hasOption("repeatCount") ? call.getInt("repeatCount") : null;
        Float playbackSpeed = call.hasOption("playbackSpeed") ? call.getFloat("playbackSpeed") : null;
        String sleepTimerMode = call.hasOption("sleepTimerMode") ? call.getString("sleepTimerMode") : null;
        Long sleepTimerEndMs = call.hasOption("sleepTimerEndMs") ? call.getLong("sleepTimerEndMs") : null;
        Integer bitrate = call.hasOption("bitrate") ? call.getInt("bitrate") : null;

        QuranAudioService svc = QuranAudioService.getInstance();
        Context ctx = getContext();
        if (svc != null && ctx != null) {
            QuranAudioService.dispatchToService(ctx, () ->
                svc.updateOptions(repeatCount, playbackSpeed, sleepTimerMode, sleepTimerEndMs, bitrate)
            );
        }
        call.resolve();
    }

    @PluginMethod
    public void getState(PluginCall call) {
        QuranAudioService svc = QuranAudioService.getInstance();
        if (svc != null) {
            call.resolve(snapshotToJS(svc.getSnapshot()));
            return;
        }
        // Fallback to persisted position when service is not yet started
        JSObject ret = new JSObject();
        int surah = 1;
        int ayah = 1;
        String reciter = "ar.husary";
        int bitrate = 64;
        Context ctx = getContext();
        if (ctx != null) {
            SharedPreferences prefs = ctx.getSharedPreferences("tb_quran_audio_prefs", Context.MODE_PRIVATE);
            surah = prefs.getInt("surahNumber", 1);
            ayah = prefs.getInt("ayahNumber", 1);
            reciter = prefs.getString("reciterId", "ar.husary");
            bitrate = prefs.getInt("bitrate", 64);
        }
        ret.put("isPlaying", false);
        ret.put("isPaused", false);
        ret.put("isLoading", false);
        ret.put("isOfflineFile", false);
        ret.put("surahNumber", surah);
        ret.put("ayahNumber", ayah);
        ret.put("reciterId", reciter);
        ret.put("bitrate", bitrate);
        ret.put("repeatCount", 1);
        ret.put("currentRepeat", 1);
        ret.put("playbackSpeed", 1.0);
        ret.put("sleepTimerMode", "off");
        ret.put("sleepTimerEndMs", 0L);
        call.resolve(ret);
    }

    private static JSObject snapshotToJS(QuranAudioService.PlaybackSnapshot s) {
        JSObject obj = new JSObject();
        obj.put("isPlaying", s.isPlaying);
        obj.put("isPaused", s.isPaused);
        obj.put("isLoading", s.isLoading);
        obj.put("isOfflineFile", s.isOfflineFile);
        obj.put("surahNumber", s.surahNumber);
        obj.put("ayahNumber", s.ayahNumber);
        obj.put("reciterId", s.reciterId);
        obj.put("reciterName", s.reciterName);
        obj.put("bitrate", s.bitrate);
        obj.put("repeatCount", s.repeatCount);
        obj.put("currentRepeat", s.currentRepeat);
        obj.put("playbackSpeed", s.playbackSpeed);
        obj.put("sleepTimerMode", s.sleepTimerMode);
        obj.put("sleepTimerEndMs", s.sleepTimerEndMs);
        if (s.error != null) {
            obj.put("error", s.error);
        }
        return obj;
    }
}

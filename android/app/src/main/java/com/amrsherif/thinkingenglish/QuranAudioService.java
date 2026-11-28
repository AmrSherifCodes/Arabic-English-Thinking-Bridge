package com.amrsherif.thinkingenglish;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.OptIn;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.ForwardingPlayer;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.PlaybackParameters;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Background-capable Media3 MediaSessionService for Thinking Bridge /quran Sanctuary.
 *
 * - Plays offline-cached Ayah MP3s from Directory.Data (filesDir/quran/{sheikh}/{bitrate}/{surah}/{ayah}.mp3) first.
 * - Streams on-demand from cdn.islamic.network with everyayah.com fallback when not downloaded.
 * - Continues seamlessly across Surahs (N -> N+1 -> ... -> 114) while the screen is locked and JS is suspended.
 * - Renders native Android lock-screen & notification media controls: "Surah Name — Sheikh Name" with Prev / Play-Pause / Next.
 */
@OptIn(markerClass = UnstableApi.class)
public class QuranAudioService extends MediaSessionService {

    public interface StateListener {
        void onStateChanged(@NonNull PlaybackSnapshot snapshot);
    }

    public static final class PlaybackSnapshot {
        public final boolean isPlaying;
        public final boolean isPaused;
        public final boolean isLoading;
        public final boolean isOfflineFile;
        public final int surahNumber;
        public final int ayahNumber;
        public final String reciterId;
        public final String reciterName;
        public final int bitrate;
        public final int repeatCount; // 1, 3, 5, or -1 (infinite)
        public final int currentRepeat;
        public final float playbackSpeed;
        public final String sleepTimerMode; // "off" | "duration" | "end_of_surah"
        public final long sleepTimerEndMs;
        @Nullable
        public final String error;

        public PlaybackSnapshot(
            boolean isPlaying,
            boolean isPaused,
            boolean isLoading,
            boolean isOfflineFile,
            int surahNumber,
            int ayahNumber,
            String reciterId,
            String reciterName,
            int bitrate,
            int repeatCount,
            int currentRepeat,
            float playbackSpeed,
            String sleepTimerMode,
            long sleepTimerEndMs,
            @Nullable String error
        ) {
            this.isPlaying = isPlaying;
            this.isPaused = isPaused;
            this.isLoading = isLoading;
            this.isOfflineFile = isOfflineFile;
            this.surahNumber = surahNumber;
            this.ayahNumber = ayahNumber;
            this.reciterId = reciterId;
            this.reciterName = reciterName;
            this.bitrate = bitrate;
            this.repeatCount = repeatCount;
            this.currentRepeat = currentRepeat;
            this.playbackSpeed = playbackSpeed;
            this.sleepTimerMode = sleepTimerMode;
            this.sleepTimerEndMs = sleepTimerEndMs;
            this.error = error;
        }
    }

    private static final String PREFS_NAME = "tb_quran_audio_prefs";
    private static final int[] SURAH_AYAH_COUNTS = new int[] {
        7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
        123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
        112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
        34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
        54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
        60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
        14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
        28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
        29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
        15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
        11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
        5, 4, 5, 6
    };

    private static final String[] SURAH_NAMES_AR = new String[] {
        "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس",
        "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه",
        "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم",
        "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر",
        "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق",
        "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة",
        "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج",
        "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس",
        "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد",
        "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات",
        "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر",
        "المسد", "الإخلاص", "الفلق", "الناس"
    };

    private static final int[] SURAH_GLOBAL_OFFSETS = new int[114];
    static {
        int sum = 0;
        for (int i = 0; i < 114; i++) {
            SURAH_GLOBAL_OFFSETS[i] = sum;
            sum += SURAH_AYAH_COUNTS[i];
        }
    }

    private static volatile QuranAudioService activeInstance;
    private static volatile StateListener stateListener;
    private static volatile Runnable pendingStartAction;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private ExoPlayer exoPlayer;
    private MediaSession mediaSession;

    // Queue & state
    private int currentSurah = 1;
    private int currentAyah = 1;
    private String reciterId = "ar.husary";
    private String reciterName = "محمود خليل الحصري";
    private int bitrate = 64;
    private int repeatCount = 1; // 1, 3, 5, or -1 (infinite)
    private int currentRepeat = 1;
    private float playbackSpeed = 1.0f;
    private String sleepTimerMode = "off"; // "off" | "duration" | "end_of_surah"
    private long sleepTimerEndMs = 0L;
    private boolean continueSurahs = true;
    private boolean isPlaying = false;
    private boolean isPaused = false;
    private boolean isLoading = false;
    private boolean currentSourceIsOffline = false;
    @Nullable
    private String lastError = null;

    private List<String> currentFallbackUrls = new ArrayList<>();
    private int currentFallbackIdx = 0;

    private final Runnable sleepTimerRunnable = new Runnable() {
        @Override
        public void run() {
            if ("duration".equals(sleepTimerMode) && sleepTimerEndMs > 0L) {
                long remaining = sleepTimerEndMs - System.currentTimeMillis();
                if (remaining <= 0L) {
                    sleepTimerMode = "off";
                    sleepTimerEndMs = 0L;
                    pausePlaybackInternal();
                } else {
                    mainHandler.postDelayed(this, Math.min(remaining, 15_000L));
                }
            }
        }
    };

    public static void setStateListener(@Nullable StateListener listener) {
        stateListener = listener;
    }

    @Nullable
    public static QuranAudioService getInstance() {
        return activeInstance;
    }

    public static void dispatchToService(@NonNull Context context, @NonNull Runnable action) {
        QuranAudioService inst = activeInstance;
        if (inst != null) {
            inst.mainHandler.post(action);
            return;
        }
        pendingStartAction = action;
        Intent intent = new Intent(context.getApplicationContext(), QuranAudioService.class);
        context.getApplicationContext().startService(intent);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        activeInstance = this;
        restoreSavedPosition();

        AudioAttributes audioAttributes = new AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH)
            .build();

        exoPlayer = new ExoPlayer.Builder(this)
            .setAudioAttributes(audioAttributes, true)
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build();

        exoPlayer.addListener(new Player.Listener() {
            @Override
            public void onPlaybackStateChanged(int playbackState) {
                if (playbackState == Player.STATE_BUFFERING) {
                    isLoading = true;
                    emitState();
                } else if (playbackState == Player.STATE_READY) {
                    isLoading = false;
                    lastError = null;
                    isPlaying = exoPlayer.getPlayWhenReady();
                    isPaused = !isPlaying;
                    emitState();
                } else if (playbackState == Player.STATE_ENDED) {
                    isLoading = false;
                    handleAyahEnded();
                }
            }

            @Override
            public void onIsPlayingChanged(boolean playing) {
                if (playing) {
                    isPlaying = true;
                    isPaused = false;
                    isLoading = false;
                } else if (exoPlayer.getPlaybackState() == Player.STATE_READY) {
                    isPlaying = false;
                    isPaused = true;
                }
                emitState();
            }

            @Override
            public void onPlayerError(@NonNull PlaybackException error) {
                currentFallbackIdx++;
                if (currentFallbackIdx < currentFallbackUrls.size()) {
                    playSourceAtIndex(currentFallbackIdx);
                    return;
                }
                isLoading = false;
                isPlaying = false;
                isPaused = false;
                lastError = "تعذّر تشغيل التلاوة. تأكد من الاتصال بالإنترنت أو حمّل السورة للاستماع بدون نت.";
                emitState();
            }
        });

        ForwardingPlayer sessionPlayer = new ForwardingPlayer(exoPlayer) {
            @Override
            public Commands getAvailableCommands() {
                return super.getAvailableCommands().buildUpon()
                    .add(Player.COMMAND_SEEK_TO_NEXT)
                    .add(Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM)
                    .add(Player.COMMAND_SEEK_TO_PREVIOUS)
                    .add(Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM)
                    .add(Player.COMMAND_PLAY_PAUSE)
                    .add(Player.COMMAND_STOP)
                    .build();
            }

            @Override
            public boolean isCommandAvailable(int command) {
                if (command == Player.COMMAND_SEEK_TO_NEXT
                    || command == Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM
                    || command == Player.COMMAND_SEEK_TO_PREVIOUS
                    || command == Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM) {
                    return true;
                }
                return super.isCommandAvailable(command);
            }

            @Override
            public void seekToNext() {
                skipNext();
            }

            @Override
            public void seekToNextMediaItem() {
                skipNext();
            }

            @Override
            public void seekToPrevious() {
                skipPrevious();
            }

            @Override
            public void seekToPreviousMediaItem() {
                skipPrevious();
            }

            @Override
            public void pause() {
                pausePlaybackInternal();
            }

            @Override
            public void play() {
                resumePlaybackInternal();
            }
        };

        Intent activityIntent = new Intent(this, MainActivity.class);
        activityIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent sessionActivity = PendingIntent.getActivity(
            this,
            1001,
            activityIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        mediaSession = new MediaSession.Builder(this, sessionPlayer)
            .setId("tb_quran_sanctuary_session")
            .setSessionActivity(sessionActivity)
            .build();

        Runnable pending = pendingStartAction;
        pendingStartAction = null;
        if (pending != null) {
            mainHandler.post(pending);
        }
    }

    @Nullable
    @Override
    public MediaSession onGetSession(@NonNull MediaSession.ControllerInfo controllerInfo) {
        return mediaSession;
    }

    @Override
    public void onTaskRemoved(@Nullable Intent rootIntent) {
        // Keep playing in background if actively playing; stop cleanly if paused/idle
        if (exoPlayer == null || !exoPlayer.getPlayWhenReady()) {
            stopSelf();
        }
    }

    @Override
    public void onDestroy() {
        mainHandler.removeCallbacks(sleepTimerRunnable);
        if (mediaSession != null) {
            mediaSession.release();
            mediaSession = null;
        }
        if (exoPlayer != null) {
            exoPlayer.release();
            exoPlayer = null;
        }
        if (activeInstance == this) {
            activeInstance = null;
        }
        super.onDestroy();
    }

    public void startPlayback(
        int surahNumber,
        int ayahNumber,
        String reciterId,
        String reciterName,
        int bitrate,
        int repeatCount,
        float playbackSpeed,
        String sleepTimerMode,
        long sleepTimerEndMs,
        boolean continueSurahs
    ) {
        this.currentSurah = clampSurah(surahNumber);
        this.currentAyah = clampAyah(this.currentSurah, ayahNumber);
        this.reciterId = sanitizeReciterId(reciterId);
        this.reciterName = (reciterName != null && !reciterName.trim().isEmpty())
            ? reciterName.trim()
            : getDefaultReciterShortName(this.reciterId);
        this.bitrate = (bitrate == 128) ? 128 : 64;
        this.repeatCount = (repeatCount == 3 || repeatCount == 5 || repeatCount == -1) ? repeatCount : 1;
        this.currentRepeat = 1;
        this.playbackSpeed = clampSpeed(playbackSpeed);
        this.continueSurahs = continueSurahs;
        applySleepTimer(sleepTimerMode, sleepTimerEndMs);
        this.lastError = null;

        loadAndPlayCurrentAyah();
    }

    public void updateOptions(
        @Nullable Integer repeatCount,
        @Nullable Float playbackSpeed,
        @Nullable String sleepTimerMode,
        @Nullable Long sleepTimerEndMs,
        @Nullable Integer bitrate
    ) {
        if (repeatCount != null) {
            this.repeatCount = (repeatCount == 3 || repeatCount == 5 || repeatCount == -1) ? repeatCount : 1;
            if (this.repeatCount != -1 && this.currentRepeat > this.repeatCount) {
                this.currentRepeat = this.repeatCount;
            }
        }
        if (playbackSpeed != null) {
            this.playbackSpeed = clampSpeed(playbackSpeed);
            if (exoPlayer != null) {
                exoPlayer.setPlaybackParameters(new PlaybackParameters(this.playbackSpeed));
            }
        }
        if (sleepTimerMode != null) {
            applySleepTimer(sleepTimerMode, sleepTimerEndMs != null ? sleepTimerEndMs : 0L);
        }
        if (bitrate != null) {
            this.bitrate = (bitrate == 128) ? 128 : 64;
        }
        emitState();
    }

    public void pausePlaybackInternal() {
        if (exoPlayer != null) {
            exoPlayer.pause();
        }
        isPlaying = false;
        isPaused = true;
        isLoading = false;
        emitState();
    }

    public void resumePlaybackInternal() {
        if (exoPlayer == null) return;
        if (exoPlayer.getMediaItemCount() == 0) {
            loadAndPlayCurrentAyah();
            return;
        }
        exoPlayer.setPlaybackParameters(new PlaybackParameters(playbackSpeed));
        exoPlayer.play();
        isPlaying = true;
        isPaused = false;
        emitState();
    }

    public void stopPlaybackInternal() {
        mainHandler.removeCallbacks(sleepTimerRunnable);
        sleepTimerMode = "off";
        sleepTimerEndMs = 0L;
        if (exoPlayer != null) {
            exoPlayer.stop();
            exoPlayer.clearMediaItems();
        }
        isPlaying = false;
        isPaused = false;
        isLoading = false;
        currentRepeat = 1;
        emitState();
    }

    public void skipNext() {
        int maxAyah = SURAH_AYAH_COUNTS[currentSurah - 1];
        if (currentAyah < maxAyah) {
            currentAyah += 1;
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
        } else if (currentSurah < 114) {
            currentSurah += 1;
            currentAyah = 1;
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
        } else {
            stopPlaybackInternal();
        }
    }

    public void skipPrevious() {
        if (currentAyah > 1) {
            currentAyah -= 1;
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
        } else if (currentSurah > 1) {
            currentSurah -= 1;
            currentAyah = SURAH_AYAH_COUNTS[currentSurah - 1];
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
        } else {
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
        }
    }

    public PlaybackSnapshot getSnapshot() {
        return new PlaybackSnapshot(
            isPlaying,
            isPaused,
            isLoading,
            currentSourceIsOffline,
            currentSurah,
            currentAyah,
            reciterId,
            reciterName,
            bitrate,
            repeatCount,
            currentRepeat,
            playbackSpeed,
            sleepTimerMode,
            sleepTimerEndMs,
            lastError
        );
    }

    private void handleAyahEnded() {
        // 1. Check duration sleep timer
        if ("duration".equals(sleepTimerMode) && sleepTimerEndMs > 0L && System.currentTimeMillis() >= sleepTimerEndMs) {
            sleepTimerMode = "off";
            sleepTimerEndMs = 0L;
            pausePlaybackInternal();
            return;
        }

        // 2. Check Ayah repeat loop (1x, 3x, 5x, or -1 infinite)
        if (repeatCount == -1 || currentRepeat < repeatCount) {
            currentRepeat = (repeatCount == -1) ? currentRepeat + 1 : currentRepeat + 1;
            if (exoPlayer != null) {
                exoPlayer.seekTo(0);
                exoPlayer.setPlaybackParameters(new PlaybackParameters(playbackSpeed));
                exoPlayer.play();
                isPlaying = true;
                isPaused = false;
                emitState();
            }
            return;
        }

        // 3. Advance to next Ayah or next Surah
        int maxAyah = SURAH_AYAH_COUNTS[currentSurah - 1];
        if (currentAyah < maxAyah) {
            currentAyah += 1;
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
            return;
        }

        // End of Surah reached
        if ("end_of_surah".equals(sleepTimerMode)) {
            sleepTimerMode = "off";
            sleepTimerEndMs = 0L;
            pausePlaybackInternal();
            return;
        }

        if (continueSurahs && currentSurah < 114) {
            currentSurah += 1;
            currentAyah = 1;
            currentRepeat = 1;
            loadAndPlayCurrentAyah();
            return;
        }

        // Completed Surah 114 (An-Nas) cleanly
        stopPlaybackInternal();
    }

    private void loadAndPlayCurrentAyah() {
        if (exoPlayer == null) return;
        persistSavedPosition();

        currentFallbackUrls = buildCandidateSources(currentSurah, currentAyah, reciterId, bitrate);
        currentFallbackIdx = 0;
        isLoading = true;
        lastError = null;
        emitState();

        playSourceAtIndex(0);
    }

    private void playSourceAtIndex(int idx) {
        if (exoPlayer == null || idx >= currentFallbackUrls.size()) return;
        String source = currentFallbackUrls.get(idx);
        currentSourceIsOffline = source.startsWith("file://");

        String surahAr = SURAH_NAMES_AR[currentSurah - 1];
        int totalAyahs = SURAH_AYAH_COUNTS[currentSurah - 1];
        String notificationTitle = "سورة " + surahAr + " — " + reciterName;
        String notificationArtist = "آية " + currentAyah + " من " + totalAyahs;

        MediaMetadata metadata = new MediaMetadata.Builder()
            .setTitle(notificationTitle)
            .setDisplayTitle(notificationTitle)
            .setArtist(notificationArtist)
            .setSubtitle(reciterName)
            .setAlbumTitle("Thinking Bridge · المصحف")
            .build();

        MediaItem mediaItem = new MediaItem.Builder()
            .setMediaId(currentSurah + ":" + currentAyah)
            .setUri(Uri.parse(source))
            .setMediaMetadata(metadata)
            .build();

        exoPlayer.setMediaItem(mediaItem);
        exoPlayer.setPlaybackParameters(new PlaybackParameters(playbackSpeed));
        exoPlayer.prepare();
        exoPlayer.setPlayWhenReady(true);
    }

    private List<String> buildCandidateSources(int surah, int ayah, String sheikh, int preferredBitrate) {
        List<String> sources = new ArrayList<>();
        int altBitrate = (preferredBitrate == 64) ? 128 : 64;

        // 1. Check local Directory.Data (filesDir/quran/{sheikh}/{bitrate}/{surah}/{ayah}.mp3) first — 0 data!
        File preferredLocal = new File(
            getFilesDir(),
            "quran/" + sheikh + "/" + preferredBitrate + "/" + surah + "/" + ayah + ".mp3"
        );
        if (preferredLocal.exists() && preferredLocal.length() > 256) {
            sources.add(Uri.fromFile(preferredLocal).toString());
        }

        File altLocal = new File(
            getFilesDir(),
            "quran/" + sheikh + "/" + altBitrate + "/" + surah + "/" + ayah + ".mp3"
        );
        if (altLocal.exists() && altLocal.length() > 256) {
            sources.add(Uri.fromFile(altLocal).toString());
        }

        // 2. On-demand streaming from cdn.islamic.network (preferred bitrate)
        int globalAyah = SURAH_GLOBAL_OFFSETS[surah - 1] + ayah;
        sources.add("https://cdn.islamic.network/quran/audio/" + preferredBitrate + "/" + sheikh + "/" + globalAyah + ".mp3");

        // 3. EveryAyah fallback
        String everyAyahFolder = getEveryAyahFolder(sheikh);
        String sss = String.format(Locale.US, "%03d", surah);
        String aaa = String.format(Locale.US, "%03d", ayah);
        sources.add("https://everyayah.com/data/" + everyAyahFolder + "/" + sss + aaa + ".mp3");

        // 4. Alternate bitrate on cdn.islamic.network
        sources.add("https://cdn.islamic.network/quran/audio/" + altBitrate + "/" + sheikh + "/" + globalAyah + ".mp3");

        return sources;
    }

    private void applySleepTimer(@Nullable String mode, long endMs) {
        mainHandler.removeCallbacks(sleepTimerRunnable);
        if ("end_of_surah".equals(mode)) {
            this.sleepTimerMode = "end_of_surah";
            this.sleepTimerEndMs = 0L;
        } else if ("duration".equals(mode) && endMs > System.currentTimeMillis()) {
            this.sleepTimerMode = "duration";
            this.sleepTimerEndMs = endMs;
            long remaining = endMs - System.currentTimeMillis();
            mainHandler.postDelayed(sleepTimerRunnable, Math.min(remaining, 15_000L));
        } else {
            this.sleepTimerMode = "off";
            this.sleepTimerEndMs = 0L;
        }
    }

    private void persistSavedPosition() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            prefs.edit()
                .putInt("surahNumber", currentSurah)
                .putInt("ayahNumber", currentAyah)
                .putString("reciterId", reciterId)
                .putString("reciterName", reciterName)
                .putInt("bitrate", bitrate)
                .apply();
        } catch (Exception ignored) {
        }
    }

    private void restoreSavedPosition() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            currentSurah = clampSurah(prefs.getInt("surahNumber", 1));
            currentAyah = clampAyah(currentSurah, prefs.getInt("ayahNumber", 1));
            reciterId = sanitizeReciterId(prefs.getString("reciterId", "ar.husary"));
            reciterName = prefs.getString("reciterName", getDefaultReciterShortName(reciterId));
            int savedBitrate = prefs.getInt("bitrate", 64);
            bitrate = (savedBitrate == 128) ? 128 : 64;
        } catch (Exception ignored) {
        }
    }

    private void emitState() {
        StateListener listener = stateListener;
        if (listener != null) {
            listener.onStateChanged(getSnapshot());
        }
    }

    private static int clampSurah(int s) {
        return Math.max(1, Math.min(114, s));
    }

    private static int clampAyah(int surah, int ayah) {
        int max = SURAH_AYAH_COUNTS[clampSurah(surah) - 1];
        return Math.max(1, Math.min(max, ayah));
    }

    private static float clampSpeed(float speed) {
        if (speed <= 0.85f) return 0.75f;
        if (speed >= 1.15f) return 1.25f;
        return 1.0f;
    }

    private static String sanitizeReciterId(@Nullable String raw) {
        if ("ar.minshawi".equals(raw)) return "ar.minshawi";
        if ("ar.alafasy".equals(raw)) return "ar.alafasy";
        return "ar.husary";
    }

    private static String getEveryAyahFolder(String reciter) {
        if ("ar.minshawi".equals(reciter)) return "Minshawy_Murattal_128kbps";
        if ("ar.alafasy".equals(reciter)) return "Alafasy_128kbps";
        return "Husary_128kbps";
    }

    private static String getDefaultReciterShortName(String reciter) {
        if ("ar.minshawi".equals(reciter)) return "محمد صديق المنشاوي";
        if ("ar.alafasy".equals(reciter)) return "مشاري راشد العفاسي";
        return "محمود خليل الحصري";
    }
}

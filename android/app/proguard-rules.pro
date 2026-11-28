# Capacitor Core & Plugin Annotations
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep @com.getcapacitor.Plugin class * { *; }
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}

# Official & Community Capacitor Plugins (StatusBar, TextToSpeech, SpeechRecognition, etc.)
-keep class com.capacitorjs.plugins.** { *; }
-keep class com.getcapacitor.community.tts.** { *; }
-keep class com.getcapacitor.community.speechrecognition.** { *; }
-keep class com.chefmate.plugins.gemma3n.** { *; }

# App Native Classes & Local Plugins
-keep class com.amrsherif.thinkingenglish.** { *; }

# AndroidX Media3 (ExoPlayer & MediaSessionService)
-keep class androidx.media3.** { *; }
-dontwarn androidx.media3.**

# Google ML Kit On-Device Translation
-keep class com.google.mlkit.** { *; }
-dontwarn com.google.mlkit.**

-dontwarn java.awt.**
-dontwarn com.google.errorprone.annotations.**

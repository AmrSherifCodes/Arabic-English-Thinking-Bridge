package com.amrsherif.thinkingenglish;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;

@CapacitorPlugin(
    name = "OfflineSpeech",
    permissions = {
        @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO })
    }
)
public class OfflineSpeechPlugin extends Plugin {

    private SpeechRecognizer recognizer;
    private boolean isListening = false;

    @PluginMethod
    public void checkOfflineSupport(PluginCall call) {
        String locale = call.getString("locale", "en-US");
        Context ctx = getContext();
        boolean onDeviceSupported = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            onDeviceSupported = SpeechRecognizer.isOnDeviceRecognitionAvailable(ctx);
        }
        boolean standardSupported = SpeechRecognizer.isRecognitionAvailable(ctx);

        JSObject ret = new JSObject();
        ret.put("locale", locale);
        ret.put("onDeviceSupported", onDeviceSupported);
        ret.put("supported", onDeviceSupported || standardSupported);
        ret.put("canDownloadPack", Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && onDeviceSupported);
        call.resolve(ret);
    }

    @PluginMethod
    public void downloadOfflinePack(PluginCall call) {
        String locale = call.getString("locale", "en-US");
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            JSObject ret = new JSObject();
            ret.put("triggered", false);
            ret.put("locale", locale);
            ret.put("reason", "requires_api_33");
            call.resolve(ret);
            return;
        }

        getActivity().runOnUiThread(() -> {
            try {
                Context ctx = getContext();
                if (!SpeechRecognizer.isOnDeviceRecognitionAvailable(ctx)) {
                    JSObject ret = new JSObject();
                    ret.put("triggered", false);
                    ret.put("locale", locale);
                    ret.put("reason", "on_device_unavailable");
                    call.resolve(ret);
                    return;
                }
                SpeechRecognizer dlRecognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(ctx);
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, locale);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                dlRecognizer.triggerModelDownload(intent);
                dlRecognizer.destroy();

                JSObject ret = new JSObject();
                ret.put("triggered", true);
                ret.put("locale", locale);
                call.resolve(ret);
            } catch (Exception e) {
                JSObject ret = new JSObject();
                ret.put("triggered", false);
                ret.put("locale", locale);
                ret.put("reason", e.getMessage() != null ? e.getMessage() : "download_failed");
                call.resolve(ret);
            }
        });
    }

    @PluginMethod
    public void startListening(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "microphonePermsCallback");
            return;
        }
        startRecognitionInternal(call);
    }

    @PermissionCallback
    private void microphonePermsCallback(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) {
            startRecognitionInternal(call);
        } else {
            JSObject err = new JSObject();
            err.put("code", "PERMISSION_DENIED");
            err.put("message", "Microphone permission denied");
            notifyListeners("onError", err);
            call.reject("Microphone permission denied", "PERMISSION_DENIED");
        }
    }

    private void startRecognitionInternal(PluginCall call) {
        String locale = call.getString("locale", "en-US");
        getActivity().runOnUiThread(() -> {
            try {
                cleanupRecognizer();
                Context ctx = getContext();
                boolean useOnDevice = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                    && SpeechRecognizer.isOnDeviceRecognitionAvailable(ctx);

                if (useOnDevice) {
                    recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(ctx);
                } else if (SpeechRecognizer.isRecognitionAvailable(ctx)) {
                    recognizer = SpeechRecognizer.createSpeechRecognizer(ctx);
                } else {
                    JSObject err = new JSObject();
                    err.put("code", "UNAVAILABLE");
                    err.put("message", "Speech recognition unavailable on this device");
                    notifyListeners("onError", err);
                    call.reject("Speech recognition unavailable on this device", "UNAVAILABLE");
                    return;
                }

                recognizer.setRecognitionListener(new RecognitionListener() {
                    @Override
                    public void onReadyForSpeech(Bundle params) {
                        isListening = true;
                        JSObject state = new JSObject();
                        state.put("state", "listening");
                        notifyListeners("onStateChange", state);
                    }

                    @Override
                    public void onBeginningOfSpeech() {}

                    @Override
                    public void onRmsChanged(float rmsdB) {}

                    @Override
                    public void onBufferReceived(byte[] buffer) {}

                    @Override
                    public void onEndOfSpeech() {
                        isListening = false;
                        JSObject state = new JSObject();
                        state.put("state", "idle");
                        notifyListeners("onStateChange", state);
                    }

                    @Override
                    public void onError(int error) {
                        isListening = false;
                        String errorCode = "UNAVAILABLE";
                        if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                            errorCode = "PERMISSION_DENIED";
                        } else if (error == SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED
                            || error == SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE
                            || error == SpeechRecognizer.ERROR_NETWORK
                            || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) {
                            errorCode = "OFFLINE_PACK_MISSING";
                        }
                        JSObject err = new JSObject();
                        err.put("code", errorCode);
                        err.put("nativeCode", error);
                        err.put("message", "Speech recognition error: " + errorCode);
                        notifyListeners("onError", err);

                        JSObject state = new JSObject();
                        state.put("state", "idle");
                        notifyListeners("onStateChange", state);
                    }

                    @Override
                    public void onResults(Bundle results) {
                        isListening = false;
                        ArrayList<String> matches = results != null
                            ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            : null;
                        String text = (matches != null && !matches.isEmpty()) ? matches.get(0) : "";
                        JSObject res = new JSObject();
                        res.put("text", text);
                        notifyListeners("onFinalResult", res);

                        JSObject state = new JSObject();
                        state.put("state", "idle");
                        notifyListeners("onStateChange", state);
                    }

                    @Override
                    public void onPartialResults(Bundle partialResults) {
                        ArrayList<String> matches = partialResults != null
                            ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            : null;
                        if (matches != null && !matches.isEmpty()) {
                            String text = matches.get(0);
                            if (text != null && !text.isEmpty()) {
                                JSObject res = new JSObject();
                                res.put("text", text);
                                notifyListeners("onPartialResult", res);
                            }
                        }
                    }

                    @Override
                    public void onEvent(int eventType, Bundle params) {}
                });

                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, locale);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, locale);
                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);

                recognizer.startListening(intent);
                isListening = true;

                JSObject ret = new JSObject();
                ret.put("status", "listening");
                ret.put("onDevice", useOnDevice);
                ret.put("locale", locale);
                call.resolve(ret);
            } catch (Exception e) {
                isListening = false;
                call.reject("Failed to start speech recognizer: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void stopListening(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            cleanupRecognizer();
            JSObject state = new JSObject();
            state.put("state", "idle");
            notifyListeners("onStateChange", state);

            JSObject ret = new JSObject();
            ret.put("status", "stopped");
            call.resolve(ret);
        });
    }

    private void cleanupRecognizer() {
        isListening = false;
        if (recognizer != null) {
            try {
                recognizer.stopListening();
                recognizer.cancel();
                recognizer.destroy();
            } catch (Exception ignored) {
            }
            recognizer = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (getActivity() != null) {
            getActivity().runOnUiThread(this::cleanupRecognizer);
        }
        super.handleOnDestroy();
    }
}

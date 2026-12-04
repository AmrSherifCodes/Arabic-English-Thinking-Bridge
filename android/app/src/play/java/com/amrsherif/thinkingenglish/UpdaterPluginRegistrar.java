package com.amrsherif.thinkingenglish;

import com.getcapacitor.BridgeActivity;

public final class UpdaterPluginRegistrar {
    private UpdaterPluginRegistrar() {}

    public static void register(BridgeActivity activity) {
        // Google Play Store build relies on Play updates; no in-app APK updater plugin.
    }
}

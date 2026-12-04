package com.amrsherif.thinkingenglish;

import com.getcapacitor.BridgeActivity;

public final class UpdaterPluginRegistrar {
    private UpdaterPluginRegistrar() {}

    public static void register(BridgeActivity activity) {
        activity.registerPlugin(AppUpdaterPlugin.class);
    }
}

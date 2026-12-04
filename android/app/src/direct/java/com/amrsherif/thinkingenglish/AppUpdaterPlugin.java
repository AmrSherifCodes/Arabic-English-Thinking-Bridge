package com.amrsherif.thinkingenglish;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.util.Log;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * Native Android in-app APK updater using DownloadManager + SHA-256 verification + FileProvider.
 * Falls back cleanly to opening the direct HTTPS APK URL in the system browser if unknown-sources
 * install permission is not granted yet.
 */
@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {

    private static final String TAG = "AppUpdaterPlugin";
    private BroadcastReceiver activeReceiver = null;

    @PluginMethod
    public void isOnWifi(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.reject("Android context unavailable.");
            return;
        }
        
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) {
                JSObject result = new JSObject();
                result.put("isWifi", false);
                call.resolve(result);
                return;
            }
            android.net.Network network = cm.getActiveNetwork();
            if (network == null) {
                JSObject result = new JSObject();
                result.put("isWifi", false);
                call.resolve(result);
                return;
            }
            android.net.NetworkCapabilities capabilities = cm.getNetworkCapabilities(network);
            if (capabilities == null) {
                JSObject result = new JSObject();
                result.put("isWifi", false);
                call.resolve(result);
                return;
            }
            
            boolean isWifi = capabilities.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI) || 
                             capabilities.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
                             
            JSObject result = new JSObject();
            result.put("isWifi", isWifi);
            call.resolve(result);
        } catch (Exception ex) {
            JSObject result = new JSObject();
            result.put("isWifi", false);
            call.resolve(result);
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String apkUrl = call.getString("apkUrl", "").trim();
        String version = call.getString("version", "latest").replaceAll("[^0-9A-Za-z._-]", "");
        String expectedSha256 = call.getString("expectedSha256", "").trim().toUpperCase(Locale.US);

        if (!apkUrl.startsWith("https://")) {
            call.reject("Invalid APK URL: HTTPS required.");
            return;
        }

        Context ctx = getContext();
        if (ctx == null) {
            call.reject("Android context unavailable.");
            return;
        }

        // If install-packages permission isn't granted on Android 8+, fall back cleanly to system browser
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !ctx.getPackageManager().canRequestPackageInstalls()) {
            openInSystemBrowser(ctx, apkUrl);
            JSObject result = new JSObject();
            result.put("status", "opened_browser");
            result.put("needsInstallPermission", true);
            call.resolve(result);
            return;
        }

        DownloadManager dm = (DownloadManager) ctx.getSystemService(Context.DOWNLOAD_SERVICE);
        if (dm == null) {
            openInSystemBrowser(ctx, apkUrl);
            JSObject result = new JSObject();
            result.put("status", "opened_browser");
            call.resolve(result);
            return;
        }

        try {
            File downloadsDir = ctx.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (downloadsDir == null) {
                openInSystemBrowser(ctx, apkUrl);
                JSObject result = new JSObject();
                result.put("status", "opened_browser");
                call.resolve(result);
                return;
            }

            String fileName = "ThinkingBridge-v" + (version.isEmpty() ? "update" : version) + ".apk";
            File targetFile = new File(downloadsDir, fileName);
            if (targetFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                targetFile.delete();
            }

            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(apkUrl));
            request.setTitle("Thinking Bridge v" + version);
            request.setDescription("Downloading app update...");
            request.setMimeType("application/vnd.android.package-archive");
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalFilesDir(ctx, Environment.DIRECTORY_DOWNLOADS, fileName);

            final long downloadId = dm.enqueue(request);

            unregisterActiveReceiver();
            activeReceiver = new BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    long completedId = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L);
                    if (completedId != downloadId) {
                        return;
                    }
                    unregisterActiveReceiver();
                    handleDownloadComplete(context, dm, downloadId, targetFile, expectedSha256, apkUrl);
                }
            };

            IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
            ContextCompat.registerReceiver(ctx, activeReceiver, filter, ContextCompat.RECEIVER_EXPORTED);

            JSObject result = new JSObject();
            result.put("status", "installing");
            result.put("downloadId", downloadId);
            call.resolve(result);
        } catch (Exception ex) {
            Log.w(TAG, "DownloadManager failed, falling back to browser", ex);
            openInSystemBrowser(ctx, apkUrl);
            JSObject result = new JSObject();
            result.put("status", "opened_browser");
            call.resolve(result);
        }
    }

    private void handleDownloadComplete(
        Context ctx,
        DownloadManager dm,
        long downloadId,
        File targetFile,
        String expectedSha256,
        String fallbackUrl
    ) {
        try {
            DownloadManager.Query query = new DownloadManager.Query().setFilterById(downloadId);
            boolean success = false;
            try (Cursor cursor = dm.query(query)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int statusIdx = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS);
                    if (statusIdx >= 0 && cursor.getInt(statusIdx) == DownloadManager.STATUS_SUCCESSFUL) {
                        success = true;
                    }
                }
            }

            if (!success || !targetFile.exists()) {
                openInSystemBrowser(ctx, fallbackUrl);
                return;
            }

            // Verify SHA-256 checksum when provided by version.json
            if (!expectedSha256.isEmpty()) {
                String actualSha256 = computeSha256(targetFile);
                if (actualSha256 == null || !expectedSha256.equalsIgnoreCase(actualSha256)) {
                    Log.e(TAG, "APK SHA-256 verification failed! Expected=" + expectedSha256 + " Actual=" + actualSha256);
                    //noinspection ResultOfMethodCallIgnored
                    targetFile.delete();
                    return;
                }
            }

            Uri apkUri = FileProvider.getUriForFile(
                ctx,
                ctx.getPackageName() + ".fileprovider",
                targetFile
            );
            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(installIntent);
        } catch (Exception ex) {
            Log.w(TAG, "Install intent failed, falling back to browser", ex);
            openInSystemBrowser(ctx, fallbackUrl);
        }
    }

    private void openInSystemBrowser(Context ctx, String url) {
        try {
            Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            browserIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(browserIntent);
        } catch (Exception ex) {
            Log.w(TAG, "Failed to open browser fallback", ex);
        }
    }

    private String computeSha256(File file) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[8192];
            try (FileInputStream fis = new FileInputStream(file)) {
                int read;
                while ((read = fis.read(buffer)) != -1) {
                    digest.update(buffer, 0, read);
                }
            }
            byte[] hash = digest.digest();
            StringBuilder hex = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                hex.append(String.format(Locale.US, "%02X", b));
            }
            return hex.toString();
        } catch (Exception ex) {
            Log.w(TAG, "Unable to compute SHA-256", ex);
            return null;
        }
    }

    private void unregisterActiveReceiver() {
        if (activeReceiver != null && getContext() != null) {
            try {
                getContext().unregisterReceiver(activeReceiver);
            } catch (Exception ignored) {
                // Already unregistered
            }
            activeReceiver = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        unregisterActiveReceiver();
        super.handleOnDestroy();
    }
}

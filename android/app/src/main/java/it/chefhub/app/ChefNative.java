package it.chefhub.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import androidx.core.content.IntentCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Le tre cose che il web non sa fare: ricevere condivisioni, installare aggiornamenti, leggere un prezzo da un sito. */
@CapacitorPlugin(name = "ChefNative")
public class ChefNative extends Plugin {

    private static final int MAX_SIDE = 1600;
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (Intent.ACTION_SEND.equals(intent.getAction())) notifyListeners("shared", new JSObject());
    }

    @Override
    protected void handleOnDestroy() {
        io.shutdown();
    }

    // ---------- Condividi → ChefHub ----------

    @PluginMethod
    public void getShared(PluginCall call) {
        Intent i = getActivity().getIntent();
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction()) || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) {
            call.resolve(new JSObject());
            return;
        }
        getActivity().setIntent(new Intent(getContext(), MainActivity.class));
        String text = i.getStringExtra(Intent.EXTRA_TEXT);
        String subject = i.getStringExtra(Intent.EXTRA_SUBJECT);
        Uri stream = IntentCompat.getParcelableExtra(i, Intent.EXTRA_STREAM, Uri.class);
        boolean image = i.getType() != null && i.getType().startsWith("image/") && stream != null;
        io.execute(() -> {
            JSObject r = new JSObject();
            try {
                if (image) r.put("image", dataUrl(stream));
                else if (text != null) r.put("text", subject != null && !text.contains(subject) ? subject + "\n" + text : text);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Non riesco a leggere ciò che hai condiviso", e);
            }
        });
    }

    private String dataUrl(Uri uri) throws IOException {
        // Solo contenuti concessi da altre app: mai file interni di ChefHub
        if (!"content".equals(uri.getScheme()) || (getContext().getPackageName() + ".fileprovider").equals(uri.getAuthority())) {
            throw new IOException("Origine non valida");
        }
        ContentResolver cr = getContext().getContentResolver();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (Build.VERSION.SDK_INT >= 28) {
            Bitmap b = ImageDecoder.decodeBitmap(ImageDecoder.createSource(cr, uri), (d, info, s) -> {
                int side = Math.max(info.getSize().getWidth(), info.getSize().getHeight());
                d.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                if (side > MAX_SIDE) {
                    d.setTargetSize(
                        Math.max(1, info.getSize().getWidth() * MAX_SIDE / side),
                        Math.max(1, info.getSize().getHeight() * MAX_SIDE / side)
                    );
                }
            });
            b.compress(Bitmap.CompressFormat.JPEG, 88, out);
        } else {
            try (InputStream in = cr.openInputStream(uri)) {
                if (in == null) throw new IOException("Immagine non disponibile");
                copy(in, out, 0, null, 25_000_000);
            }
        }
        return "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
    }

    // ---------- Aggiornamenti ----------

    @PluginMethod
    public void installUpdate(PluginCall call) {
        String url = call.getString("url", "");
        String sha = call.getString("sha256", "");
        if (!url.startsWith("https://github.com/Nannu01/ChefHub/") && !url.startsWith("https://raw.githubusercontent.com/Nannu01/ChefHub/")) {
            call.reject("Indirizzo dell'aggiornamento non valido");
            return;
        }
        if (!getContext().getPackageManager().canRequestPackageInstalls()) {
            getActivity().startActivity(
                new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()))
            );
            call.resolve(status("permesso"));
            return;
        }
        io.execute(() -> {
            File dir = new File(getContext().getCacheDir(), "aggiornamenti");
            File apk = new File(dir, "ChefHub.apk");
            try {
                if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("Spazio non disponibile");
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(apk)) {
                    if (c.getResponseCode() != 200) throw new IOException("Download non riuscito (" + c.getResponseCode() + ")");
                    copy(in, out, c.getContentLengthLong(), md, 500_000_000);
                } finally {
                    c.disconnect();
                }
                StringBuilder hex = new StringBuilder();
                for (byte b : md.digest()) hex.append(String.format("%02x", b));
                if (!sha.isEmpty() && !sha.equalsIgnoreCase(hex.toString())) {
                    throw new IOException("Il file scaricato non corrisponde a quello pubblicato: riprova");
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent i = new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().startActivity(i);
                call.resolve(status("ok"));
            } catch (Exception e) {
                //noinspection ResultOfMethodCallIgnored
                apk.delete();
                call.reject(e.getMessage() == null ? "Download non riuscito" : e.getMessage(), e);
            }
        });
    }

    private static JSObject status(String s) {
        JSObject r = new JSObject();
        r.put("status", s);
        return r;
    }

    private void copy(InputStream in, OutputStream out, long total, MessageDigest md, long limit) throws IOException {
        byte[] buf = new byte[65536];
        long done = 0;
        int last = -1;
        for (int n; (n = in.read(buf)) > 0; ) {
            out.write(buf, 0, n);
            if (md != null) md.update(buf, 0, n);
            done += n;
            if (done > limit) throw new IOException("File troppo grande");
            int pct = total > 0 ? (int) ((done * 100) / total) : -1;
            if (pct != last) {
                last = pct;
                JSObject p = new JSObject();
                p.put("pct", pct);
                notifyListeners("progress", p);
            }
        }
    }

    // ---------- Prezzo dal sito del supermercato ----------

    @PluginMethod
    public void pickPrice(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith("https://")) {
            call.reject("Indirizzo non valido");
            return;
        }
        Intent i = new Intent(getContext(), PriceActivity.class).putExtra("url", url).putExtra("title", call.getString("title", ""));
        startActivityForResult(call, i, "picked");
    }

    @ActivityCallback
    private void picked(PluginCall call, ActivityResult res) {
        if (call == null) return;
        JSObject r = new JSObject();
        if (res.getResultCode() == Activity.RESULT_OK && res.getData() != null) {
            r.put("price", res.getData().getDoubleExtra("price", 0));
            r.put("label", res.getData().getStringExtra("label"));
        }
        call.resolve(r);
    }
}

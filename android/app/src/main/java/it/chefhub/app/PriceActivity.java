package it.chefhub.app;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.ViewGroup;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import java.util.Locale;
import org.json.JSONObject;
import org.json.JSONTokener;

/**
 * Il sito del supermercato, dentro ChefHub. È l'utente a navigare e, se serve, ad accedere al proprio account:
 * ChefHub legge solo il testo del prezzo che viene toccato dopo aver premuto "Prendi un prezzo".
 */
public class PriceActivity extends AppCompatActivity {

    /** Dal punto toccato risale gli elementi finché trova un prezzo in euro che non sia "al kg". */
    static final String PICK =
        "(function(fx,fy){var v=window.visualViewport||{offsetLeft:0,offsetTop:0,width:innerWidth,height:innerHeight};" +
        "var x=v.offsetLeft+fx*v.width,y=v.offsetTop+fy*v.height,e=document.elementFromPoint(x,y);" +
        "while(e&&e.shadowRoot){var q=e.shadowRoot.elementFromPoint(x,y);if(!q||q===e)break;e=q}" +
        "var re=/(?:€\\s*(\\d{1,3})\\s*[,.]\\s*(\\d{2})(?!\\d)|(?:^|[^\\d.,])(\\d{1,3})\\s*[,.]\\s*(\\d{2})\\s*€)(?!\\s*(?:\\/|al\\s|per\\s))/;" +
        "for(var i=0;e&&i<7;i++){var t=(e.innerText||e.textContent||'').trim();" +
        "if(t.length<600){var m=t.match(re);if(m)return{p:+((m[1]||m[3])+'.'+(m[2]||m[4])),l:document.title.slice(0,120)}}" +
        "e=e.parentElement||(e.getRootNode&&e.getRootNode().host)}return null})";

    private WebView web;
    private Button pick;
    private TextView hint;
    private boolean picking;

    @SuppressLint({ "SetJavaScriptEnabled", "ClickableViewAccessibility" })
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        int green = Color.parseColor("#12372A"), cream = Color.parseColor("#FDF6E3"), lime = Color.parseColor("#C8E86B");
        int pad = Math.round(12 * getResources().getDisplayMetrics().density);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(green);

        LinearLayout top = new LinearLayout(this);
        top.setGravity(Gravity.CENTER_VERTICAL);
        top.setPadding(pad, pad / 2, pad / 2, pad / 2);
        TextView title = new TextView(this);
        title.setText(getIntent().getStringExtra("title"));
        title.setTextColor(cream);
        title.setTextSize(16);
        title.setMaxLines(2);
        top.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        Button close = new Button(this, null, android.R.attr.borderlessButtonStyle);
        close.setText("Chiudi");
        close.setAllCaps(false);
        close.setTextColor(lime);
        close.setOnClickListener((v) -> finish());
        top.addView(close);
        root.addView(top);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        web.setWebViewClient(
            new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                    String sc = r.getUrl().getScheme();
                    return !"https".equals(sc) && !"http".equals(sc); // niente salti verso altre app
                }
            }
        );
        web.setOnTouchListener((v, e) -> {
            if (!picking) return false;
            if (e.getActionMasked() == MotionEvent.ACTION_UP) read(e.getX() / v.getWidth(), e.getY() / v.getHeight());
            return true;
        });
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.VERTICAL);
        bar.setPadding(pad, pad / 2, pad, pad / 2);
        hint = new TextView(this);
        hint.setTextColor(cream);
        hint.setTextSize(13);
        hint.setGravity(Gravity.CENTER);
        bar.addView(hint);
        pick = new Button(this);
        pick.setAllCaps(false);
        pick.setTextColor(green);
        pick.setBackgroundTintList(ColorStateList.valueOf(lime));
        pick.setOnClickListener((v) -> setPicking(!picking));
        bar.addView(pick, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        root.addView(bar);
        setContentView(root);
        setPicking(false);

        ViewCompat.setOnApplyWindowInsetsListener(root, (v, w) -> {
            Insets b = w.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    if (picking) setPicking(false);
                    else if (web.canGoBack()) web.goBack();
                    else finish();
                }
            }
        );
        String url = getIntent().getStringExtra("url");
        if (url == null || !"https".equals(Uri.parse(url).getScheme())) finish();
        else web.loadUrl(url);
    }

    private void setPicking(boolean on) {
        picking = on;
        pick.setText(on ? "Annulla" : "Prendi un prezzo");
        hint.setText(on ? "Ora tocca il prezzo del prodotto" : "Cerca il prodotto (accedi se il sito lo chiede), poi premi qui sotto");
    }

    private void read(float fx, float fy) {
        web.evaluateJavascript(PICK + String.format(Locale.US, "(%f,%f)", fx, fy), (json) -> {
            double price = 0;
            String label = "";
            try {
                Object o = new JSONTokener(json).nextValue();
                if (o instanceof JSONObject) {
                    price = ((JSONObject) o).getDouble("p");
                    label = ((JSONObject) o).optString("l");
                }
            } catch (Exception ignored) {
                price = 0;
            }
            if (isFinishing()) return;
            if (price <= 0) {
                Toast.makeText(this, "Qui non trovo un prezzo: tocca proprio il numero", Toast.LENGTH_SHORT).show();
                return;
            }
            double p = price;
            String l = label;
            new AlertDialog.Builder(this)
                .setTitle(String.format(Locale.ITALY, "%.2f €", p))
                .setMessage("Uso questo prezzo?")
                .setPositiveButton("Sì, usalo", (d, w) -> {
                    setResult(RESULT_OK, new Intent().putExtra("price", p).putExtra("label", l));
                    finish();
                })
                .setNegativeButton("No, riprovo", null)
                .show();
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}

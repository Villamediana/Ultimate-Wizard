package com.miguel.wizard;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.util.Collections;

/** Casca do jogo: abre a página que vem dentro do próprio app, em tela cheia. Nada sai do aparelho. */
public class Jogo extends Activity {
    private static final String CASA = "https://jogo.local/";
    private WebView tela;
    private int recorte;

    /** O que o jogo pode pedir ao aparelho. */
    private final class Ponte {
        @JavascriptInterface public void vibra(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(200, ms)), ms > 30 ? 190 : 110));
        }
        /** Altura do recorte da câmera, em pixels da tela. */
        @JavascriptInterface public int recorte() { return recorte; }
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        tela = new WebView(this);
        tela.setBackgroundColor(Color.rgb(9, 6, 15));
        tela.setOverScrollMode(View.OVER_SCROLL_NEVER);
        tela.setVerticalScrollBarEnabled(false);
        tela.setHorizontalScrollBarEnabled(false);
        tela.setHapticFeedbackEnabled(false);
        tela.setLongClickable(false);
        tela.setOnLongClickListener(v -> true);
        WebSettings s = tela.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        tela.addJavascriptInterface(new Ponte(), "Ponte");
        tela.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (!u.startsWith(CASA)) return new WebResourceResponse("text/plain", "utf-8", 403, "Bloqueado", Collections.emptyMap(), null);
                String nome = r.getUrl().getPath();
                nome = nome == null || nome.length() < 2 ? "index.html" : nome.substring(1);
                try {
                    String tipo = nome.endsWith(".js") ? "text/javascript" : nome.endsWith(".json") ? "application/json" : "text/html";
                    return new WebResourceResponse(tipo, "utf-8", getAssets().open(nome));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Nao existe", Collections.emptyMap(), null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith(CASA); }
        });
        tela.setOnApplyWindowInsetsListener((v, i) -> {
            if (Build.VERSION.SDK_INT >= 28) { DisplayCutout c = i.getDisplayCutout(); recorte = c == null ? 0 : c.getSafeInsetTop(); }
            tela.evaluateJavascript("window.recorte&&recorte(" + recorte + ")", null);
            return i;
        });
        setContentView(tela);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::volta);
        tela.loadUrl(CASA);
    }

    /** O jogo decide o que o voltar faz; no título, sai. */
    private void volta() { tela.evaluateJavascript("window.voltar?voltar():false", r -> { if (!"true".equals(r)) finish(); }); }

    @SuppressWarnings("deprecation") @Override public void onBackPressed() { volta(); }

    @Override public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) telaCheia();
    }

    @SuppressWarnings("deprecation") private void telaCheia() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { super.onPause(); tela.onPause(); }
    @Override protected void onResume() { super.onResume(); tela.onResume(); }
    @Override protected void onDestroy() { tela.destroy(); super.onDestroy(); }
}

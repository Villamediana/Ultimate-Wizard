package com.miguel.wizard;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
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

import com.miguel.wizard.update.UpdateAndroid;
import com.miguel.wizard.update.UpdateJob;
import com.miguel.wizard.update.Updates;

import org.json.JSONObject;

import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;

/** Casca do jogo: abre a página que vem dentro do próprio app, em tela cheia. Da rede, a pergunta por versão nova e, no modo online, o servidor de partidas. */
public class Jogo extends Activity {
    private static final String CASA = "https://jogo.local/";
    private static final String ONDE = "https://raw.githubusercontent.com/Villamediana/Ultimate-Wizard/main/online.json";
    private WebView tela;
    private int recorte;
    private Updates novas;
    private volatile boolean naTela;
    private final Runnable avisa = this::avisaPagina;
    private final Runnable esconde = this::telaCheia;

    /** O que o jogo pode pedir ao aparelho. */
    private final class Ponte {
        @JavascriptInterface public void vibra(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(200, ms)), ms > 30 ? 190 : 110));
        }
        /** Na aventura, a beirada de baixo é dos controles: puxar o dedo dali não é o gesto de voltar. No resto da tela, e nos menus, é. */
        @JavascriptInterface public void controles(boolean sim) { runOnUiThread(() -> reserva(sim)); }
        /** O código de recuperação vai para a área de transferência. */
        @JavascriptInterface public void copia(String t) { runOnUiThread(() -> ((android.content.ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("Ultimate Wizard", t))); }
        /** Altura do recorte da câmera, em pixels da tela. */
        @JavascriptInterface public int recorte() { return recorte; }
        /** Em que pé está a versão nova (JSON). A página desenha; o módulo de atualização faz o resto. */
        /** Os avisos de evento: a lista vem pronta do jogo. */
        @JavascriptInterface public void agenda(String l) { Lembrete.agenda(Jogo.this, l); }
        @JavascriptInterface public void pedeAviso() { runOnUiThread(() -> Lembrete.pede(Jogo.this)); }
        @JavascriptInterface public String novidade() { return estado(); }
        @JavascriptInterface public void procura() { novas.checkNow(); }
        @JavascriptInterface public void atualiza() { runOnUiThread(() -> novas.update()); }
        /** A chave "instalar apps desconhecidos" deste jogo, nos ajustes do Android. */
        @JavascriptInterface public void permite() { runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); } catch (Exception e) { } }); }
        /** O "Atualizar?" do Android, quando a página está num lugar que pode ser interrompido (nunca no meio da aventura). */
        @JavascriptInterface public void instala() { runOnUiThread(Jogo.this::abreInstalador); }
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
        UpdateAndroid.ExitReport.catchCrashes(this);
        novas = UpdateAndroid.get(this);
        novas.listen(avisa);
        if (novas.enabled) UpdateJob.scheduleCheck(this);
        tela.addJavascriptInterface(new Ponte(), "Ponte");
        tela.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith(ONDE)) return null; // só o endereço do servidor online; a conversa com ele é por WebSocket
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
            // alguém puxou a barra do Android: ela some sozinha depois de um instante
            tela.removeCallbacks(esconde);
            if (Build.VERSION.SDK_INT >= 30 && (i.isVisible(WindowInsets.Type.statusBars()) || i.isVisible(WindowInsets.Type.navigationBars()))) tela.postDelayed(esconde, 2500);
            return i;
        });
        setContentView(tela);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::volta);
        tela.loadUrl(CASA);
    }

    private String estado() {
        JSONObject o = new JSONObject();
        try {
            Updates.State s = novas.state();
            o.put("on", novas.enabled).put("st", s.kind.name().toLowerCase(java.util.Locale.ROOT)).put("cur", novas.currentVersion()).put("frac", (double) s.fraction).put("confirma", novas.confirm() != null);
            if (s.release != null) o.put("v", s.release.version);
            if (s.reason != null) o.put("falha", s.reason.name().toLowerCase(java.util.Locale.ROOT));
        } catch (Exception e) { }
        return o.toString();
    }

    private void avisaPagina() { if (tela != null) tela.evaluateJavascript("window.novidade&&novidade(" + estado() + ")", null); }

    private void abreInstalador() {
        Intent c = novas.confirm();
        if (c == null || !naTela) return;
        novas.confirmShown();
        try { startActivity(c); } catch (Exception e) { novas.screenUnavailable(e.getClass().getSimpleName() + ": " + e.getMessage()); }
        avisaPagina();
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
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); 
                // com a barra escondida, o gesto de voltar tem de valer na primeira vez. no outro modo a primeira puxada só mostra a barra
                c.setSystemBarsBehavior(Build.VERSION.SDK_INT >= 31 ? WindowInsetsController.BEHAVIOR_DEFAULT : WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private void reserva(boolean sim) {
        if (Build.VERSION.SDK_INT < 29) return;
        int w = tela.getWidth(), h = tela.getHeight(); float dp = getResources().getDisplayMetrics().density; int alto = Math.round(200 * dp), lado = Math.round(60 * dp);
        tela.setSystemGestureExclusionRects(!sim || w == 0 ? Collections.<Rect>emptyList() : Arrays.asList(new Rect(0, h - alto, lado, h), new Rect(w - lado, h - alto, w, h)));
    }

    @Override protected void onPause() { super.onPause(); naTela = UpdateAndroid.onScreen = false; if (novas.autoReady() != null) UpdateJob.scheduleIdle(this); tela.onPause(); }
    @Override protected void onResume() { super.onResume(); tela.onResume(); naTela = UpdateAndroid.onScreen = true; UpdateAndroid.UpdateNotifier.clearUpdated(this); novas.checkIfDue(); novas.onResume(); }
    @Override protected void onDestroy() { novas.unlisten(avisa); tela.destroy(); super.onDestroy(); }
}

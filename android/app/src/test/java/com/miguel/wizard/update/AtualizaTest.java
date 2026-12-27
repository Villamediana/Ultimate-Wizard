package com.miguel.wizard.update;

import static org.junit.Assert.*;

import android.content.Intent;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowLooper;

import java.io.File;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/** A atualização do começo ao fim contra um GitHub de mentira: achar, baixar, conferir e entregar ao Android. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 35)
public class AtualizaTest {
    private Falso srv; private String base; private File dir; private Celular cel;
    private final byte[] apk = new byte[300_000];
    private volatile String versao = "0.9.5", sha; private volatile int http = 200; private volatile boolean estraga;
    private final AtomicInteger perguntas = new AtomicInteger(), iguais = new AtomicInteger(), baixas = new AtomicInteger();

    static final class Celular implements Updates.ApkInstaller {
        boolean pode = true, tela = true, quieto; long codigo = 15; final List<String> fez = Collections.synchronizedList(new ArrayList<>());
        public boolean canInstall() { return pode; }
        public Updates.ApkInfo inspect(File a) { return new Updates.ApkInfo("com.miguel.wizard", codigo); }
        public void install(File a, boolean ask) { fez.add("sessao" + (ask ? "?" : "")); }
        public void cancelPending() { }
        public boolean canInstallQuietly() { return quieto; }
        public boolean installWhenIdle(File a) { fez.add("depois"); return true; }
        public Intent installScreen(File a) { if (!tela) return null; fez.add("tela"); return new Intent("instalar"); }
    }

    @Before public void liga() throws Exception {
        for (int i = 0; i < apk.length; i++) apk[i] = (byte) (i * 31 + (i >> 8));
        java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256"); sha = UpdateNetwork.hex(md.digest(apk));
        dir = Files.createTempDirectory("wiz").toFile(); cel = new Celular();
        srv = new Falso((cam, cab) -> {
            if (cam.equals("/apk")) { baixas.incrementAndGet(); byte[] b = apk.clone(); if (estraga) b[1000] ^= 1; return new Falso.Resposta(200, b, null); }
            perguntas.incrementAndGet(); String tag = "\"" + versao + "\"";
            if (http != 200) return new Falso.Resposta(http, null, null);
            if (tag.equals(cab.get("if-none-match"))) { iguais.incrementAndGet(); return new Falso.Resposta(304, null, tag); }
            return new Falso.Resposta(200, ("{\"tag_name\":\"v" + versao + "\",\"draft\":false,\"prerelease\":false,\"body\":\"- oi\",\"assets\":[{\"name\":\"UltimateWizard-" + versao + ".apk\",\"size\":" + apk.length + ",\"digest\":\"sha256:" + sha + "\",\"browser_download_url\":\"" + base + "/apk\"}]}").getBytes("UTF-8"), tag);
        });
        base = srv.base;
    }
    @After public void desliga() { srv.desliga(); }

    private Updates novo(String atual, long codigo) {
        return new Updates(new UpdateNetwork.ReleaseSource("teste", base + "/latest"), new UpdateNetwork.ApkDownloader("teste"), cel, new File(dir, "update.json"), new File(dir, "update"),
            new Updates.ApkInfo("com.miguel.wizard", codigo), atual, true, new Updates.Hooks() { public void onFound(Releases.AppRelease r) { } public void onManual() { } public String exitReason(long s) { return null; } public void keepAlive(boolean on) { } });
    }
    private Updates novo() { return novo("0.9.4", 14); }
    interface Cond { boolean ok(); }
    private void ate(String oque, Cond c) throws Exception { for (int i = 0; i < 400; i++) { ShadowLooper.idleMainLooper(); if (c.ok()) return; Thread.sleep(10); } fail("não chegou em: " + oque); }
    private void ate(Updates u, Updates.Kind k) throws Exception { ate(k + " (está " + u.state().kind + ")", () -> u.state().kind == k); }

    @Test public void achaBaixaEntregaAoAndroid() throws Exception {
        Updates u = novo(); u.checkIfDue(); ate(u, Updates.Kind.AVAILABLE); assertEquals("0.9.5", u.state().release.version);
        u.update(); ate("tela do Android", () -> u.confirm() != null);
        assertEquals(Updates.Kind.INSTALLING, u.state().kind); assertEquals("[tela]", cel.fez.toString());
        assertArrayEquals(apk, Files.readAllBytes(new File(dir, "update/UltimateWizard-0.9.5.apk").toPath()));
        // desistiu na tela do Android: o botão volta, e o segundo toque não baixa de novo
        u.confirmShown(); u.onResume(); ate(u, Updates.Kind.AVAILABLE); u.update(); ate("tela de novo", () -> u.confirm() != null); assertEquals(1, baixas.get());
        // o Android trocou: a versão nova se reconhece e limpa o arquivo
        Updates.Updated n = novo("0.9.5", 15).afterUpdate(); assertNotNull(n); assertEquals("0.9.5", n.version); assertEquals(0, new File(dir, "update").list().length);
    }
    @Test public void oProgressoSobeAteOFim() throws Exception {
        Releases.AppRelease r = Releases.ReleaseFeed.parse(new UpdateNetwork.ReleaseSource("teste", base + "/latest").latest(null).body); List<Float> p = new ArrayList<>();
        new UpdateNetwork.ApkDownloader("teste").download(r, new File(dir, "x.apk"), p::add); for (int i = 1; i < p.size(); i++) assertTrue(p.get(i) >= p.get(i - 1)); assertEquals(1f, p.get(p.size() - 1), 0f);
    }
    @Test public void semPermissaoEsperaEContinuaSozinha() throws Exception {
        cel.pode = false; Updates u = novo(); u.check(false); u.update(); ate(u, Updates.Kind.NEEDS_PERMISSION); assertEquals(0, baixas.get());
        cel.pode = true; u.onResume(); ate("tela do Android", () -> u.confirm() != null);
    }
    @Test public void permissaoReiniciaOJogoEEleContinua() throws Exception {
        cel.pode = false; Updates u = novo(); u.check(false); u.update(); ate(u, Updates.Kind.NEEDS_PERMISSION);
        cel.pode = true; Updates v = novo(); v.onResume(); ate("tela do Android", () -> v.confirm() != null);
    }
    @Test public void arquivoEstragadoNuncaEInstalado() throws Exception {
        estraga = true; Updates u = novo(); u.check(false); u.update(); ate(u, Updates.Kind.FAILED); assertEquals(UpdateNetwork.UpdateFailure.INTEGRITY, u.state().reason); assertTrue(cel.fez.isEmpty()); assertNull(u.confirm());
        estraga = false; u.update(); ate("tela do Android", () -> u.confirm() != null);
    }
    @Test public void versaoIgualOuVelhaNaoAparece() throws Exception {
        versao = "0.9.4"; Updates u = novo(); u.check(true); assertEquals(Updates.Kind.UP_TO_DATE, u.state().kind);
        versao = "0.9.3"; u.check(false); assertEquals(Updates.Kind.IDLE, u.state().kind);
        versao = "0.9.10"; u.check(false); assertEquals(Updates.Kind.AVAILABLE, u.state().kind);
    }
    @Test public void semReleaseOuSemInternetFicaQuieto() throws Exception {
        http = 404; Updates u = novo(); u.check(false); assertEquals(Updates.Kind.IDLE, u.state().kind); u.check(true); assertEquals(Updates.Kind.CHECK_FAILED, u.state().kind);
        srv.desliga(); u.check(false); assertNull(u.confirm());
    }
    @Test public void reabrirLogoNaoPerguntaDeNovo() throws Exception {
        Updates u = novo(); u.check(false); assertEquals(1, perguntas.get()); Updates v = novo(); v.checkIfDue(); ate(v, Updates.Kind.AVAILABLE); Thread.sleep(150); assertEquals(1, perguntas.get());
        v.check(false); assertEquals(1, iguais.get()); assertEquals("0.9.5", v.state().release.version);
    }
    @Test public void sozinhaSoQuandoOAndroidDeixa() throws Exception {
        Updates u = novo(); u.check(false); assertFalse(u.prepareAuto()); assertEquals(0, baixas.get());
        cel.quieto = true; assertTrue(u.prepareAuto()); assertEquals("[depois]", cel.fez.toString()); assertEquals("0.9.5", u.autoReady());
    }
    @Test public void semTelaDeInstaladorUsaASessao() throws Exception {
        cel.tela = false; Updates u = novo(); u.check(false); u.update(); ate("sessão", () -> cel.fez.contains("sessao?"));
        u.onInstallStatus(Updates.InstallResult.CANCELLED, null, null); assertEquals(Updates.Kind.AVAILABLE, u.state().kind);
    }
}

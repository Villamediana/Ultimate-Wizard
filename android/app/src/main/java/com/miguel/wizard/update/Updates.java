package com.miguel.wizard.update;

import android.content.Intent;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import com.miguel.wizard.update.Releases.AppRelease;
import com.miguel.wizard.update.Releases.ReleaseFeed;
import com.miguel.wizard.update.Releases.Versions;
import com.miguel.wizard.update.UpdateNetwork.UpdateException;
import com.miguel.wizard.update.UpdateNetwork.UpdateFailure;

/**
 * O app se atualizando fora de uma loja: pergunta ao GitHub pela última release e, com um toque,
 * baixa o APK (conferido contra o SHA-256 do GitHub) e entrega ao Android — que só aceita por cima do app instalado se
 * vier com a mesma assinatura. Busca quieta ao abrir (no máximo uma a cada 5 min) e uma vez por dia em segundo plano.
 */
public final class Updates {
    // ------------------------------------------------------------------ estados
    public enum Kind { IDLE, CHECKING, UP_TO_DATE, CHECK_FAILED, AVAILABLE, NEEDS_PERMISSION, DOWNLOADING, INSTALLING, FAILED }
    public enum InstallResult { NEEDS_CONFIRMATION, SUCCESS, CANCELLED, CONFLICT, STORAGE, FAILED }

    /** Onde a atualização está: a tela e a linha em Ajustes saem daqui. */
    public static final class State {
        public final Kind kind; public final AppRelease release; public final float fraction; public final UpdateFailure reason; public final String detail;
        State(Kind kind, AppRelease release, float fraction, UpdateFailure reason, String detail) { this.kind = kind; this.release = release; this.fraction = fraction; this.reason = reason; this.detail = detail; }
        static State of(Kind k) { return new State(k, null, 0f, null, null); }
        static State of(Kind k, AppRelease r) { return new State(k, r, 0f, null, null); }
    }

    public static final class ApkInfo { public final String packageName; public final long versionCode; public ApkInfo(String p, long v) { packageName = p; versionCode = v; } }

    /** O lado do celular numa instalação (o PackageInstaller do Android). */
    public interface ApkInstaller {
        boolean canInstall();
        ApkInfo inspect(File apk);
        /** Entrega o APK ao Android; a resposta chega depois por onInstallStatus. ask: o Android mostra o "Atualizar?". */
        void install(File apk, boolean ask) throws Exception;
        void cancelPending();
        /** O Android deixa o app se atualizar sem perguntar: Android 12+, permissão dada e a versão no celular instalada pelo próprio app. */
        boolean canInstallQuietly();
        /** Entrega o APK para o Android instalar sozinho quando o app não estiver em uso (Android 14+). */
        boolean installWhenIdle(File apk);
        /** A tela do instalador do próprio Android para o APK ("Atualizar", o progresso e "Abrir"); null onde não há. */
        Intent installScreen(File apk);
    }

    public interface Hooks {
        void onFound(AppRelease r);
        void onManual();
        String exitReason(long since);
        void keepAlive(boolean on);
    }

    /** A versão que o processo novo é, logo depois que o Android trocou o app, e como chegou lá. */
    public static final class Updated { public final String version; public final boolean automatic; Updated(String v, boolean a) { version = v; automatic = a; } }

    public static final long CHECK_EVERY_MS = 5L * 60_000;
    /** Aberturas em que a atualização continua sozinha depois de um toque (depois espera o botão). */
    public static final int MAX_RESUMES = 3;
    static final String MODE_NOW = "now", MODE_AUTO = "auto";

    // ------------------------------------------------------------------ memória (filesDir/update.json)
    static final class Memory {
        String etag, body, dismissed, notified, installing, wants, auto, mode; long checkedAt; int resumed; Long attemptAt;
        JSONObject json() { JSONObject o = new JSONObject(); try {
            o.putOpt("etag", etag); o.putOpt("body", body); o.put("checkedAt", checkedAt); o.putOpt("dismissed", dismissed); o.putOpt("notified", notified);
            o.putOpt("installing", installing); o.putOpt("wants", wants); o.put("resumed", resumed); o.putOpt("auto", auto); o.putOpt("mode", mode); if (attemptAt != null) o.put("attemptAt", (long) attemptAt);
        } catch (Exception e) { } return o; }
        static Memory from(JSONObject o) { Memory m = new Memory(); if (o == null) return m;
            m.etag = str(o, "etag"); m.body = str(o, "body"); m.checkedAt = o.optLong("checkedAt", 0); m.dismissed = str(o, "dismissed"); m.notified = str(o, "notified");
            m.installing = str(o, "installing"); m.wants = str(o, "wants"); m.resumed = o.optInt("resumed", 0); m.auto = str(o, "auto"); m.mode = str(o, "mode"); m.attemptAt = o.has("attemptAt") ? o.optLong("attemptAt") : null; return m; }
        static String str(JSONObject o, String k) { return o.isNull(k) ? null : o.optString(k, null); }
    }
    interface Change { void on(Memory m); }
    private final File memFile;
    private synchronized Memory read() { try { byte[] b = java.nio.file.Files.readAllBytes(memFile.toPath()); return Memory.from(new JSONObject(new String(b, StandardCharsets.UTF_8))); } catch (Exception e) { return new Memory(); } }
    private synchronized Memory change(Change c) { Memory m = read(); c.on(m);
        try { File dir = memFile.getParentFile(); if (dir != null) dir.mkdirs(); File tmp = new File(memFile.getPath() + ".tmp");
            try (FileOutputStream out = new FileOutputStream(tmp)) { out.write(m.json().toString().getBytes(StandardCharsets.UTF_8)); }
            if (!tmp.renameTo(memFile)) { memFile.delete(); tmp.renameTo(memFile); } } catch (Exception e) { }
        return m; }

    // ------------------------------------------------------------------ o módulo
    private final UpdateNetwork.ReleaseSource source;
    private final UpdateNetwork.ApkDownloader downloader;
    private final ApkInstaller installer;
    private final File apkDir;
    private final ApkInfo current;
    private final String currentVersion;
    public final boolean enabled;
    private final Hooks hooks;
    private final ExecutorService io = Executors.newSingleThreadExecutor(), job = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private final CopyOnWriteArrayList<Runnable> listeners = new CopyOnWriteArrayList<>();
    private final Object checking = new Object();
    private final Object restoreLock = new Object();
    private volatile boolean restoredDone = false;

    private volatile State state = State.of(Kind.IDLE);
    private volatile boolean sheet = false;
    private volatile String closedNote = null, autoReady = null;
    private volatile Intent confirm = null;
    private volatile boolean workActive = false, screenOpened = false, manual = false;

    Updates(UpdateNetwork.ReleaseSource source, UpdateNetwork.ApkDownloader downloader, ApkInstaller installer, File memFile, File apkDir, ApkInfo current, String currentVersion, boolean enabled, Hooks hooks) {
        this.source = source; this.downloader = downloader; this.installer = installer; this.memFile = memFile; this.apkDir = apkDir; this.current = current; this.currentVersion = currentVersion; this.enabled = enabled; this.hooks = hooks;
        if (enabled) io.execute(this::restore); else restoredDone = true;
    }

    public State state() { return state; }
    public boolean sheetOpen() { return sheet; }
    public String closedNote() { return closedNote; }
    public String autoReady() { return autoReady; }
    public Intent confirm() { return confirm; }
    public String currentVersion() { return currentVersion; }
    /** As atualizações se instalam sozinhas neste celular (Android 12+, o jogo instalado pelo próprio jogo). */
    public boolean installsBySelf() { try { return enabled && installer.canInstallQuietly(); } catch (Exception e) { return false; } }
    public void listen(Runnable r) { listeners.add(r); }
    public void unlisten(Runnable r) { listeners.remove(r); }
    private void changed() { main.post(() -> { for (Runnable r : listeners) try { r.run(); } catch (Exception e) { } }); }
    private void setState(State s) { state = s; changed(); }
    private void setSheet(boolean on) { sheet = on; changed(); }
    private void awaitRestore() { synchronized (restoreLock) { while (!restoredDone) { try { restoreLock.wait(2000); } catch (InterruptedException e) { return; } } } }

    /** O que a última resposta disse, sem rede: uma atualização achada antes continua lá. */
    private void restore() {
        try {
            Memory saved = read();
            AppRelease release = newer(saved.body);
            if (release == null) { clearApks(); return; }
            if (state.kind == Kind.IDLE) setState(State.of(Kind.AVAILABLE, release));
            if (release.version.equals(saved.auto) && ready(release) != null) { autoReady = release.version; changed(); }
            // A atualização do botão estava no meio e o app está abrindo de novo: ele fechou no caminho. Por quê?
            if (release.version.equals(saved.wants) && saved.attemptAt != null) { try { closedNote = hooks.exitReason(saved.attemptAt); } catch (Exception e) { closedNote = null; } changed(); }
        } finally { synchronized (restoreLock) { restoredDone = true; restoreLock.notifyAll(); } }
    }

    private AppRelease newer(String body) { AppRelease r = body == null ? null : ReleaseFeed.parse(body); return r != null && Versions.isNewer(r.version, currentVersion) ? r : null; }

    /** Busca quieta quando a última já passou de CHECK_EVERY_MS (app na tela). */
    public void checkIfDue() {
        if (!enabled) return;
        io.execute(() -> { Memory saved = read(); if (saved.body == null || System.currentTimeMillis() - saved.checkedAt >= CHECK_EVERY_MS) check(false); });
    }

    /** Pergunta ao GitHub agora. manual (Ajustes) mostra "Procurando…" e o resultado; achou: a tela abre se for manual ou se a versão não foi recusada. */
    public State check(boolean manualCheck) {
        if (!enabled) return state;
        synchronized (checking) {
            State before = state;
            // O download do botão (ou a entrega ao Android) acontecendo: fica quieto.
            if (workActive && (before.kind == Kind.DOWNLOADING || before.kind == Kind.INSTALLING)) return before;
            if (manualCheck) setState(State.of(Kind.CHECKING));
            Memory saved = read();
            UpdateNetwork.ReleaseSource.Answer answer;
            try { answer = source.latest(saved.body != null ? saved.etag : null); }
            catch (IOException e) {
                // Uma atualização já achada fica; só a busca pedida sem nada para mostrar diz que falhou.
                setState(manualCheck && before.release == null ? State.of(Kind.CHECK_FAILED) : before);
                return state;
            }
            final long now = System.currentTimeMillis();
            String body;
            if (!answer.unchanged) { final UpdateNetwork.ReleaseSource.Answer a = answer; change(m -> { m.etag = a.etag; m.body = a.body; m.checkedAt = now; }); body = answer.body; }
            else { change(m -> m.checkedAt = now); body = saved.body; }
            AppRelease release = newer(body);
            if (release == null) { clearApks(); setState(State.of(manualCheck ? Kind.UP_TO_DATE : Kind.IDLE)); return state; }
            // A mesma versão no meio (permissão, falha): fica lá, com os detalhes novos.
            boolean same = before.release != null && before.release.version.equals(release.version);
            if (same && before.kind == Kind.INSTALLING) setState(State.of(Kind.INSTALLING, release));
            else if (same && before.kind == Kind.NEEDS_PERMISSION) setState(State.of(Kind.NEEDS_PERMISSION, release));
            else if (same && before.kind == Kind.FAILED) setState(new State(Kind.FAILED, release, 0f, before.reason, before.detail));
            else setState(State.of(Kind.AVAILABLE, release));
            if (manualCheck || !release.version.equals(saved.dismissed)) setSheet(true);
            try { hooks.onFound(release); } catch (Exception e) { }
            return state;
        }
    }

    /** "Procurar atualização" em Ajustes. */
    public void checkNow() { if (enabled) io.execute(() -> check(true)); }

    /** A tela, vinda de Ajustes ou da notificação. */
    public void openSheet() { if (!enabled) return; io.execute(() -> { awaitRestore(); if (state.release != null) setSheet(true); }); }

    /** "Agora não": essa versão não abre mais sozinha. Download ou instalação em andamento continuam. */
    public void closeSheet() {
        setSheet(false);
        State s = state; final AppRelease release = s.release; if (release == null) return;
        if (s.kind == Kind.DOWNLOADING || s.kind == Kind.INSTALLING) return;
        io.execute(() -> change(m -> { m.dismissed = release.version; m.wants = null; }));
    }

    /** O botão: permissão (uma vez), download (ou o que já está aqui), instalação, de uma vez. fresh = toque (a contagem de retomadas recomeça). */
    public void update(final boolean fresh) {
        final AppRelease release = state.release; if (release == null) return;
        if (workActive && state.kind != Kind.FAILED) return;
        manual = true; workActive = true;
        job.execute(() -> {
            try {
                standDownAuto();
                final long startedAt = System.currentTimeMillis();
                change(m -> { m.wants = release.version; m.resumed = fresh ? 0 : m.resumed; m.attemptAt = startedAt; });
                closedNote = null; changed();
                if (!installer.canInstall()) { setState(State.of(Kind.NEEDS_PERMISSION, release)); return; }
                File apk;
                try { hooks.keepAlive(true); apk = ready(release); if (apk == null) apk = download(release, false); }
                catch (UpdateException e) { fail(release, e.reason, e.getMessage()); return; }
                finally { hooks.keepAlive(false); }
                ApkInfo info; try { info = installer.inspect(apk); } catch (Exception e) { info = null; }
                if (info == null || !info.packageName.equals(current.packageName) || info.versionCode <= current.versionCode) {
                    apk.delete(); fail(release, UpdateFailure.PACKAGE, info != null ? info.packageName + " " + info.versionCode : null); return;
                }
                setState(State.of(Kind.INSTALLING, release));
                change(m -> { m.installing = release.version; m.mode = MODE_NOW; });
                // O instalador do próprio Android: "Atualizar", depois "Abrir" quando termina — o app fecha atrás dele.
                Intent screen; try { screen = installer.installScreen(apk); } catch (Exception e) { screen = null; }
                if (screen != null) { screenOpened = true; confirm = screen; changed(); return; }
                askAndroid(release, apk);
            } finally { workActive = false; changed(); }
        });
    }
    public void update() { update(true); }

    /** A atualização do botão sem a tela do instalador: o "Atualizar?" do Android do mesmo jeito, nunca quieta. */
    private void askAndroid(AppRelease release, File apk) {
        try { installer.install(apk, true); }
        catch (Exception e) { fail(release, e instanceof IOException ? UpdateFailure.STORAGE : UpdateFailure.INSTALL, e.getMessage()); }
    }

    private void standDownAuto() {
        try { hooks.onManual(); } catch (Exception e) { }
        try { installer.cancelPending(); } catch (Exception e) { }
        change(m -> { if (MODE_AUTO.equals(m.mode)) { m.installing = null; m.mode = null; } m.auto = null; });
        autoReady = null;
    }

    /** A tela do instalador não abriu (nenhum instalador responde): o APK vai para o Android com o "Atualizar?". */
    public void screenUnavailable(final String message) {
        if (!screenOpened) { onInstallStatus(InstallResult.FAILED, message, null); return; }
        screenOpened = false;
        final AppRelease release = state.release; if (release == null) return;
        job.execute(() -> { File apk = ready(release); if (apk == null) fail(release, UpdateFailure.INSTALL, message); else askAndroid(release, apk); });
    }

    /**
     * A atualização automática, num job no Wi-Fi: a versão nova baixa quieta e vai para o Android instalar quando o app não
     * estiver em uso (Android 14+), ou fica guardada para onIdle (Android 12–13). Só onde o Android deixa o app se atualizar
     * sem perguntar. Bloqueia (roda na linha do job). True quando a versão está pronta.
     */
    public boolean prepareAuto() {
        if (!enabled || !installer.canInstallQuietly()) return false;
        awaitRestore();
        if (state.release == null) check(false);
        State s = state; final AppRelease release = s.release; if (release == null) return false;
        if (manual || s.kind == Kind.DOWNLOADING || s.kind == Kind.INSTALLING || workActive) return false;
        Memory saved = read();
        if (release.version.equals(saved.installing)) return true;      // já com o Android
        File apk;
        try { apk = ready(release); if (apk == null) apk = download(release, true); } catch (UpdateException e) { return false; }
        ApkInfo info; try { info = installer.inspect(apk); } catch (Exception e) { info = null; }
        if (info == null || !info.packageName.equals(current.packageName) || info.versionCode <= current.versionCode) { apk.delete(); return false; }
        if (manual || workActive) return false;      // o botão foi tocado durante o download: agora é do botão
        change(m -> m.auto = release.version); autoReady = release.version; changed();
        boolean handed; try { handed = installer.installWhenIdle(apk); } catch (Exception e) { handed = false; }
        if (handed) change(m -> { m.installing = release.version; m.mode = MODE_AUTO; });
        return true;
    }

    /** O app não está em uso (em segundo plano, sem som): a versão pronta entra agora — nos Androids que não esperam sozinhos (12–13). */
    public boolean onIdle() {
        if (!enabled || !installer.canInstallQuietly()) return false;
        awaitRestore();
        final AppRelease release = state.release; if (release == null) return false;
        if (manual || workActive) return false;
        Memory saved = read();
        if (!release.version.equals(saved.auto) || release.version.equals(saved.installing)) return false;
        File apk = ready(release); if (apk == null) return false;
        change(m -> { m.installing = release.version; m.mode = MODE_AUTO; });
        try { installer.install(apk, false); return true; }
        catch (Exception e) { change(m -> { m.installing = null; m.mode = null; }); return false; }
    }

    /** Uma falha que a tela mostra; nada continua sozinho depois dela (o botão tenta de novo). */
    private void fail(AppRelease release, UpdateFailure reason, String detail) {
        change(m -> { m.installing = null; m.wants = null; });
        setState(new State(Kind.FAILED, release, 0f, reason, detail));
    }

    /**
     * O app na tela. Voltando das configurações com a permissão dada, a atualização continua; e quando o Android fechou o app
     * no meio (ele reinicia o app ao dar a permissão, ou fechou durante o download ou o "Instalar?"), a mesma atualização
     * continua sozinha, poucas vezes no máximo.
     */
    public void onResume() {
        if (!enabled) return;
        io.execute(() -> {
            awaitRestore();
            State s = state; final AppRelease release = s.release; if (release == null || workActive) return;
            if (s.kind == Kind.INSTALLING) {
                // De volta na tela, ainda a versão velha, o instalador do Android saiu: a pessoa desistiu ("Cancelar", voltar).
                if (screenOpened && confirm == null) { screenOpened = false; change(m -> { m.installing = null; m.wants = null; m.mode = null; }); setState(State.of(Kind.AVAILABLE, release)); }
            } else if (s.kind == Kind.NEEDS_PERMISSION) {
                if (installer.canInstall()) main.post(() -> update(true));
            } else if (s.kind == Kind.AVAILABLE) {
                Memory saved = read();
                if (release.version.equals(saved.wants) && closedNote != null) setSheet(true);      // fechou no caminho: a tela diz por quê e espera o botão
                else if (release.version.equals(saved.wants) && saved.resumed < MAX_RESUMES) { change(m -> m.resumed = m.resumed + 1); setSheet(true); main.post(() -> update(false)); }
            }
        });
    }

    /** A resposta do Android à instalação. */
    public void onInstallStatus(InstallResult result, String message, Intent confirmation) {
        AppRelease release = state.release;
        // Uma instalação automática que não foi: volta quieta a esperar — sem "Instalar?" pulando, sem falha na tela.
        if (MODE_AUTO.equals(read().mode) && result != InstallResult.SUCCESS) { change(m -> { m.installing = null; m.mode = null; m.auto = null; }); autoReady = null; changed(); return; }
        switch (result) {
            case NEEDS_CONFIRMATION: confirm = confirmation; changed(); break;
            case SUCCESS: break;      // a versão nova troca este processo; nada mais a fazer aqui
            case CANCELLED: change(m -> { m.installing = null; m.wants = null; }); if (release != null) setState(State.of(Kind.AVAILABLE, release)); break;
            default: {
                change(m -> { m.installing = null; m.wants = null; });
                UpdateFailure reason = result == InstallResult.CONFLICT ? UpdateFailure.CONFLICT : result == InstallResult.STORAGE ? UpdateFailure.STORAGE : UpdateFailure.INSTALL;
                if (release != null) setState(new State(Kind.FAILED, release, 0f, reason, message));
            }
        }
    }

    /** A tela de confirmação foi aberta (ou não dá): não abre duas vezes. */
    public void confirmShown() { confirm = null; }

    /** Chamado pela versão nova logo depois que o Android trocou o app: a versão que ela é agora e se veio sozinha ou do botão. Limpa o APK. */
    public Updated afterUpdate() {
        Memory saved = read();
        boolean mine = saved.installing != null && Versions.compare(saved.installing, currentVersion) == 0;
        if (saved.installing != null || saved.wants != null || saved.auto != null) change(m -> { m.installing = null; m.wants = null; m.resumed = 0; m.auto = null; m.mode = null; });
        autoReady = null; clearApks();
        return mine ? new Updated(currentVersion, MODE_AUTO.equals(saved.mode)) : null;
    }

    /** A atualização para anunciar numa notificação (busca em segundo plano): uma vez por versão, e nunca uma que a pessoa recusou na tela. */
    public AppRelease toAnnounce() {
        State s = state; if (s.kind != Kind.AVAILABLE || s.release == null) return null;
        final AppRelease release = s.release; Memory saved = read();
        if (release.version.equals(saved.notified) || release.version.equals(saved.dismissed)) return null;
        change(m -> m.notified = release.version);
        return release;
    }

    // ------------------------------------------------------------------ arquivos
    private File apkFile(AppRelease r) { return new File(apkDir, "UltimateWizard-" + r.version + ".apk"); }

    /** O APK da versão já baixado e inteiro (segundo toque, ou depois de uma instalação cancelada). */
    File ready(AppRelease r) {
        File f = apkFile(r); if (!f.isFile()) return null;
        boolean intact;
        try { intact = r.sha256 != null ? UpdateNetwork.sha256(f).equals(r.sha256) : r.sizeBytes > 0 && f.length() == r.sizeBytes; } catch (IOException e) { intact = false; }
        if (!intact) f.delete();
        return intact ? f : null;
    }

    /** quiet: o download da atualização automática, que não aparece na tela. */
    private File download(final AppRelease r, final boolean quiet) throws UpdateException {
        apkDir.mkdirs(); File[] old = apkDir.listFiles(); if (old != null) for (File f : old) f.delete();
        File target = apkFile(r); final int[] shown = {-1};
        downloader.download(r, target, fr -> { int pct = (int) (fr * 100); if (!quiet && pct != shown[0]) { shown[0] = pct; setState(new State(Kind.DOWNLOADING, r, fr, null, null)); } });
        return target;
    }

    private void clearApks() { File[] fs = apkDir.listFiles(); if (fs != null) for (File f : fs) f.delete(); }
}

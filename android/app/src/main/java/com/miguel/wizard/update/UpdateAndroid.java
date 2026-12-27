package com.miguel.wizard.update;

import android.Manifest;
import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.IntentSender;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.List;

/** O Updates do app, ligado ao Android (PackageInstaller, arquivos, a identidade do APK instalado). */
public final class UpdateAndroid {
    private UpdateAndroid() {}
    /** Só o jogo se atualiza por aqui. */
    public static final String PKG = "com.miguel.wizard";
    private static volatile Updates instance;
    /** O app está na tela (a Activity avisa). */
    public static volatile boolean onScreen = false;

    public static Updates get(Context context) {
        Updates u = instance; if (u != null) return u;
        synchronized (UpdateAndroid.class) {
            if (instance != null) return instance;
            final Context app = context.getApplicationContext();
            String vName = "0"; long vCode = 0; boolean debug = false;
            try { PackageInfo pi = app.getPackageManager().getPackageInfo(app.getPackageName(), 0); vName = pi.versionName; vCode = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode; debug = (pi.applicationInfo.flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0; } catch (Exception e) { }
            String agent = "UltimateWizard/" + vName + " (Android " + Build.VERSION.RELEASE + ")";
            boolean enabled = PKG.equals(app.getPackageName()) && !debug;
            instance = new Updates(new UpdateNetwork.ReleaseSource(agent), new UpdateNetwork.ApkDownloader(agent), new SessionInstaller(app),
                new File(app.getFilesDir(), "update.json"), new File(app.getCacheDir(), "update"), new Updates.ApkInfo(app.getPackageName(), vCode), vName, enabled,
                new Updates.Hooks() {
                    public void onFound(Releases.AppRelease r) { UpdateJob.scheduleAuto(app); }
                    public void onManual() { UpdateJob.cancelAuto(app); }
                    public String exitReason(long since) { return ExitReport.describe(app, since); }
                    public void keepAlive(boolean on) { UpdateService.hold(app, on); }
                });
            return instance;
        }
    }

    /** Por que o app fechou, para a tela de atualização: o registro do próprio Android (11+) e o último erro pego aqui. */
    public static final class ExitReport {
        private static final String CRASH_FILE = "last-crash.txt";

        /** Guarda as primeiras linhas do próximo erro no disco (e deixa o Android tratar como sempre). */
        public static void catchCrashes(Context context) {
            final File dir = context.getApplicationContext().getFilesDir();
            final Thread.UncaughtExceptionHandler previous = Thread.getDefaultUncaughtExceptionHandler();
            Thread.setDefaultUncaughtExceptionHandler((thread, error) -> {
                try {
                    StringBuilder s = new StringBuilder(error.toString());
                    StackTraceElement[] st = error.getStackTrace(); for (int i = 0; i < Math.min(8, st.length); i++) s.append("\n  at ").append(st[i]);
                    Throwable c = error.getCause(); if (c != null) { s.append("\ncaused by ").append(c); StackTraceElement[] cs = c.getStackTrace(); for (int i = 0; i < Math.min(4, cs.length); i++) s.append("\n  at ").append(cs[i]); }
                    try (FileOutputStream out = new FileOutputStream(new File(dir, CRASH_FILE))) { String t = s.toString(); out.write(t.substring(0, Math.min(4000, t.length())).getBytes("UTF-8")); }
                } catch (Exception e) { }
                if (previous != null) previous.uncaughtException(thread, error);
            });
        }

        public static String describe(Context context, long since) {
            StringBuilder parts = new StringBuilder();
            if (Build.VERSION.SDK_INT >= 30) {
                try {
                    ActivityManager am = context.getSystemService(ActivityManager.class);
                    List<ApplicationExitInfo> l = am == null ? null : am.getHistoricalProcessExitReasons(context.getPackageName(), 0, 5);
                    if (l != null) for (ApplicationExitInfo info : l) if (info.getTimestamp() >= since) { parts.append(reasonName(info.getReason())); String d = info.getDescription(); if (d != null && !d.trim().isEmpty()) parts.append(" — ").append(d); break; }
                } catch (Exception e) { }
            }
            File crash = new File(context.getFilesDir(), CRASH_FILE);
            if (crash.isFile() && crash.lastModified() >= since) {
                try { byte[] b = java.nio.file.Files.readAllBytes(crash.toPath()); String[] ls = new String(b, "UTF-8").split("\n"); StringBuilder t = new StringBuilder(); for (int i = 0; i < Math.min(3, ls.length); i++) t.append(i > 0 ? " " : "").append(ls[i].trim()); if (t.length() > 0) { if (parts.length() > 0) parts.append("\n"); parts.append(t); } } catch (Exception e) { }
            }
            return parts.length() == 0 ? null : parts.toString();
        }

        private static String reasonName(int r) {
            switch (r) {
                case 1: return "o app saiu sozinho"; case 2: return "encerrado pelo sistema"; case 3: return "pouca memória"; case 4: return "erro no app (crash)";
                case 5: return "erro nativo (crash)"; case 6: return "travou (ANR)"; case 7: return "falha ao iniciar"; case 8: return "uma permissão mudou";
                case 9: return "uso excessivo de recursos"; case 10: return "fechado (pedido do usuário ou do sistema)"; case 11: return "forçado a parar";
                case 12: return "um processo do qual dependia caiu"; case 13: return "outro motivo do sistema"; case 14: return "congelado pelo sistema";
                case 15: return "o pacote mudou de estado"; case 16: return "o app foi atualizado"; default: return "motivo desconhecido (" + r + ")";
            }
        }
    }

    /**
     * O PackageInstaller do Android: uma sessão com o APK, confirmada com um receptor de status. Do Android 12 em diante, depois
     * que o jogo se instalou a primeira vez, as próximas pulam o "Atualizar este app?" — e do 14 em diante o próprio
     * Android pode esperar o app sair de uso para instalar.
     */
    static final class SessionInstaller implements Updates.ApkInstaller {
        private static final long IDLE_WAIT_MS = 3L * 24 * 3_600_000L;
        static final String APK_TYPE = "application/vnd.android.package-archive";
        private final Context context;
        SessionInstaller(Context c) { context = c; }

        public boolean canInstall() { return context.getPackageManager().canRequestPackageInstalls(); }

        public boolean canInstallQuietly() {
            if (Build.VERSION.SDK_INT < 31 || !canInstall()) return false;
            try { return context.getPackageName().equals(context.getPackageManager().getInstallSourceInfo(context.getPackageName()).getInstallingPackageName()); } catch (Exception e) { return false; }
        }

        public boolean installWhenIdle(File apk) {
            if (Build.VERSION.SDK_INT < 34) return false;
            PackageInstaller pi = context.getPackageManager().getPackageInstaller();
            int id;
            try { id = write(apk, false); } catch (Exception e) { return false; }
            try {
                PackageInstaller.InstallConstraints c = new PackageInstaller.InstallConstraints.Builder().setAppNotForegroundRequired().setAppNotInteractingRequired().build();
                pi.commitSessionAfterInstallConstraintsAreMet(id, statusSender(id), c, IDLE_WAIT_MS);
                return true;
            } catch (Exception e) { try { pi.abandonSession(id); } catch (Exception x) { } return false; }
        }

        @SuppressWarnings("deprecation")
        public Updates.ApkInfo inspect(File apk) {
            PackageInfo info = context.getPackageManager().getPackageArchiveInfo(apk.getPath(), 0);
            if (info == null) return null;
            return new Updates.ApkInfo(info.packageName, Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode);
        }

        public void install(File apk, boolean ask) throws Exception {
            PackageInstaller pi = context.getPackageManager().getPackageInstaller();
            int id = write(apk, ask);
            try (PackageInstaller.Session s = pi.openSession(id)) { s.commit(statusSender(id)); }
            catch (Exception e) { try { pi.abandonSession(id); } catch (Exception x) { } throw e; }
        }

        public void cancelPending() {
            PackageInstaller pi = context.getPackageManager().getPackageInstaller();
            for (PackageInstaller.SessionInfo s : pi.getMySessions()) try { pi.abandonSession(s.getSessionId()); } catch (Exception e) { }
        }

        /** Uma sessão nova com o APK escrito (uma antiga nossa é abandonada antes: uma de cada vez). */
        private int write(File apk, boolean ask) throws Exception {
            PackageInstaller pi = context.getPackageManager().getPackageInstaller();
            cancelPending();
            PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            p.setAppPackageName(context.getPackageName()); p.setSize(apk.length()); p.setInstallReason(PackageManager.INSTALL_REASON_USER);
            if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(ask ? PackageInstaller.SessionParams.USER_ACTION_REQUIRED : PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
            int id = pi.createSession(p);
            try (PackageInstaller.Session s = pi.openSession(id); InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("base.apk", 0, apk.length())) {
                byte[] buf = new byte[64 * 1024]; int n; while ((n = in.read(buf)) > 0) out.write(buf, 0, n); s.fsync(out);
            } catch (Exception e) { try { pi.abandonSession(id); } catch (Exception x) { } throw e; }
            return id;
        }

        /** Aberto como está; quando nenhum instalador responde, a atualização vai para o Android com o "Atualizar?". */
        @SuppressWarnings("deprecation")
        public Intent installScreen(File apk) {
            Uri uri = ApkProvider.uriFor(context, apk); if (uri == null) return null;
            return new Intent(Intent.ACTION_INSTALL_PACKAGE).setDataAndType(uri, APK_TYPE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                .putExtra(Intent.EXTRA_INSTALLER_PACKAGE_NAME, context.getPackageName());      // o jogo continua sendo quem atualiza o jogo
        }

        private IntentSender statusSender(int id) {
            Intent status = new Intent(context, UpdateStatusReceiver.class).setAction(UpdateStatusReceiver.ACTION);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);      // mutável: o Android escreve o status nele
            return PendingIntent.getBroadcast(context, id, status, flags).getIntentSender();
        }
    }

    /** As notificações da atualização: saiu uma versão nova, e o app foi atualizado. */
    public static final class UpdateNotifier {
        public static final String CHANNEL = "atualizacoes";
        public static final String EXTRA_OPEN = "com.miguel.wizard.update.OPEN";
        static final int ID_AVAILABLE = 4201, ID_UPDATED = 4202, ID_DOWNLOAD = 4203;

        static void channel(Context c) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm != null && nm.getNotificationChannel(CHANNEL) == null) { NotificationChannel ch = new NotificationChannel(CHANNEL, "Atualizações", NotificationManager.IMPORTANCE_LOW); ch.setShowBadge(false); nm.createNotificationChannel(ch); }
        }
        static boolean allowed(Context c) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            return nm != null && nm.areNotificationsEnabled() && (Build.VERSION.SDK_INT < 33 || c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED);
        }
        public static void available(Context c, Releases.AppRelease r) { post(c, ID_AVAILABLE, "Nova versão do Ultimate Wizard", "A versão " + r.version + " está pronta para instalar.", true); }
        public static void updated(Context c, String version) { NotificationManager nm = c.getSystemService(NotificationManager.class); if (nm != null) nm.cancel(ID_AVAILABLE); post(c, ID_UPDATED, "Ultimate Wizard atualizado", "Versão " + version + ". Toque para abrir.", false); }
        /** O app na tela: "atualizado · toque para abrir" já fez o trabalho. */
        public static void clearUpdated(Context c) { NotificationManager nm = c.getSystemService(NotificationManager.class); if (nm != null) nm.cancel(ID_UPDATED); }

        private static void post(Context c, int id, String title, String text, boolean openSheet) {
            if (!allowed(c)) return; channel(c);
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName()); if (open == null) return;
            open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP); if (openSheet) open.putExtra(EXTRA_OPEN, true);
            PendingIntent tap = PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification n = new Notification.Builder(c, CHANNEL).setSmallIcon(openSheet ? android.R.drawable.stat_sys_download_done : android.R.drawable.stat_sys_download_done)
                .setColor(0xFFC496FF).setContentTitle(title).setContentText(text).setContentIntent(tap).setAutoCancel(true).setCategory(Notification.CATEGORY_STATUS).build();
            NotificationManager nm = c.getSystemService(NotificationManager.class); if (nm != null) nm.notify(id, n);
        }
    }
}

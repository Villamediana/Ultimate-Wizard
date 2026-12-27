package com.miguel.wizard.update;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

/**
 * Mantém o app rodando enquanto a versão nova baixa: minimizado, ou com a tela apagada, o Android congela o app logo
 * (o download morre no meio: "a conexão caiu"). Um serviço em primeiro plano, com o progresso numa notificação quieta,
 * não é congelado. Sai quando o download acaba (bem ou não); a instalação é a tela do Android, de volta no app.
 */
public class UpdateService extends Service {
    private static volatile boolean wanted = false;
    private static volatile UpdateService instance;
    private static final Handler main = new Handler(Looper.getMainLooper());
    private PowerManager.WakeLock wake;
    private Runnable watch;
    private int shownPct = -2;

    /** Ligado enquanto a versão nova baixa, desligado quando acaba (ou falha). */
    public static void hold(final Context context, final boolean on) {
        wanted = on;
        main.post(() -> {
            UpdateService s = instance;
            if (on && s == null) { try { context.startForegroundService(new Intent(context, UpdateService.class)); } catch (Exception e) { wanted = false; } }
            else if (!on && s != null) s.leave();
        });
    }

    @Override public IBinder onBind(Intent i) { return null; }
    @Override public void onCreate() { super.onCreate(); instance = this; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        show(-1f);      // a promessa de primeiro plano é cumprida mesmo se o download já acabou: aí sai na hora
        if (!wanted) { leave(); return START_NOT_STICKY; }
        holdWake();
        if (watch == null) {
            final Updates u = UpdateAndroid.get(this);
            watch = () -> { Updates.State s = u.state(); if (s.kind == Updates.Kind.DOWNLOADING) show(s.fraction); };
            u.listen(watch);
        }
        return START_NOT_STICKY;
    }

    private void show(float fraction) {
        int pct = fraction < 0 ? -1 : (int) (fraction * 100); if (pct == shownPct) return; shownPct = pct;
        UpdateAndroid.UpdateNotifier.channel(this);
        Intent launch = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent open = launch == null ? null : PendingIntent.getActivity(this, 0, launch.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = new Notification.Builder(this, UpdateAndroid.UpdateNotifier.CHANNEL).setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle("Baixando a versão nova").setOngoing(true).setOnlyAlertOnce(true).setProgress(100, Math.max(0, pct), pct < 0);
        if (open != null) b.setContentIntent(open);
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(UpdateAndroid.UpdateNotifier.ID_DOWNLOAD, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            else startForeground(UpdateAndroid.UpdateNotifier.ID_DOWNLOAD, b.build());
        } catch (Exception e) { }
    }

    /** A CPU acordada com a tela apagada enquanto baixa (20 minutos no máximo). */
    private void holdWake() {
        if (wake != null && wake.isHeld()) return;
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE); if (pm == null) return;
        wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "wizard:update"); wake.setReferenceCounted(false); wake.acquire(20 * 60 * 1000L);
    }

    void leave() {
        if (watch != null) { UpdateAndroid.get(this).unlisten(watch); watch = null; }
        if (wake != null && wake.isHeld()) wake.release(); wake = null;
        stopForeground(STOP_FOREGROUND_REMOVE); stopSelf();
    }

    /** O Android 15 limita esse tipo de trabalho: quando acaba o tempo, o serviço sai (o download ainda pode terminar na tela). */
    @Override public void onTimeout(int startId, int fgsType) { leave(); }

    @Override public void onDestroy() { if (instance == this) instance = null; if (wake != null && wake.isHeld()) wake.release(); super.onDestroy(); }
}

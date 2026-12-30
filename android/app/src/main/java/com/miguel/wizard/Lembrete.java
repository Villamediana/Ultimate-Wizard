package com.miguel.wizard;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.PersistableBundle;
import org.json.JSONArray;

/** Avisa quando um evento abre e quando está acabando. O jogo manda a lista; cada aviso é um trabalho que sobrevive a reiniciar o celular. */
public class Lembrete extends JobService {
    private static final int PRIMEIRO = 7100, MAX = 10;
    private static final String CANAL = "eventos";

    /** lista: [{q: quando, em milissegundos, x: o texto}] */
    static void agenda(Context c, String lista) {
        JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (s == null) return;
        for (int i = 0; i < MAX; i++) s.cancel(PRIMEIRO + i);
        try {
            JSONArray l = new JSONArray(lista);
            long agora = System.currentTimeMillis();
            for (int i = 0; i < Math.min(MAX, l.length()); i++) {
                long falta = l.getJSONObject(i).getLong("q") - agora;
                String x = l.getJSONObject(i).getString("x");
                if (falta < 60_000 || falta > 200L * 86_400_000 || x.length() > 80) continue;
                PersistableBundle b = new PersistableBundle();
                b.putString("x", x);
                s.schedule(new JobInfo.Builder(PRIMEIRO + i, new ComponentName(c, Lembrete.class)).setMinimumLatency(falta).setOverrideDeadline(falta + 3 * 3_600_000L).setPersisted(true).setExtras(b).build());
            }
        } catch (Exception e) { /* lista estragada: fica sem aviso */ }
    }

    /** No Android 13 em diante a pessoa decide se quer avisos. Só pergunta quando ela abre os eventos, e uma vez. */
    static void pede(Activity a) {
        if (Build.VERSION.SDK_INT < 33 || a.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        if (a.getPreferences(Context.MODE_PRIVATE).getBoolean("pediuAviso", false)) return;
        a.getPreferences(Context.MODE_PRIVATE).edit().putBoolean("pediuAviso", true).apply();
        a.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 71);
    }

    @Override public boolean onStartJob(JobParameters p) {
        mostra(this, p.getJobId(), p.getExtras().getString("x"));
        return false;
    }

    static void mostra(Context c, int id, String x) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (x == null || nm == null || !nm.areNotificationsEnabled()) return;
        nm.createNotificationChannel(new NotificationChannel(CANAL, "Eventos", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent abre = PendingIntent.getActivity(c, 71, new Intent(c, Jogo.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        nm.notify(id, new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.ic_evento).setContentTitle("Ultimate Wizard").setContentText(x).setContentIntent(abre).setAutoCancel(true).build());
    }

    @Override public boolean onStopJob(JobParameters p) { return false; }
}

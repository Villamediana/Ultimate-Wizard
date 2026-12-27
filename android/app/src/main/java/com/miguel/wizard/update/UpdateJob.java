package com.miguel.wizard.update;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.media.AudioManager;
import android.os.Build;

/**
 * As tarefas em segundo plano do atualizador (JobScheduler do próprio Android):
 *  - uma busca por dia; versão nova é anunciada uma vez, com o app fora da tela;
 *  - a atualização automática: no Wi-Fi e com bateria, baixa quieta e entrega ao Android para instalar quando o app não estiver em uso;
 *  - Android 12–13 (que não espera sozinho): a versão pronta entra uns minutos depois que o app sai da tela, sem som tocando.
 */
public class UpdateJob extends JobService {
    static final int CHECK = 4101, AUTO = 4102, IDLE = 4103;

    static JobScheduler js(Context c) { return c.getSystemService(JobScheduler.class); }

    public static void scheduleCheck(Context c) {
        JobScheduler s = js(c); if (s == null || s.getPendingJob(CHECK) != null) return;
        try { s.schedule(new JobInfo.Builder(CHECK, new ComponentName(c, UpdateJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(24L * 3_600_000).build()); } catch (Exception e) { }
    }
    public static void scheduleAuto(Context c) {
        JobScheduler s = js(c); if (s == null || s.getPendingJob(AUTO) != null) return;
        try { s.schedule(new JobInfo.Builder(AUTO, new ComponentName(c, UpdateJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED).setRequiresBatteryNotLow(true).setBackoffCriteria(15 * 60_000L, JobInfo.BACKOFF_POLICY_LINEAR).build()); } catch (Exception e) { }
    }
    public static void cancelAuto(Context c) { JobScheduler s = js(c); if (s != null) s.cancel(AUTO); }
    /** O app saiu da tela (Android 12–13): uma olhada daqui a uns minutos. */
    public static void scheduleIdle(Context c) {
        if (Build.VERSION.SDK_INT < 31 || Build.VERSION.SDK_INT > 33) return; JobScheduler s = js(c); if (s == null) return;
        try { s.schedule(new JobInfo.Builder(IDLE, new ComponentName(c, UpdateJob.class)).setMinimumLatency(2 * 60_000L).setBackoffCriteria(15 * 60_000L, JobInfo.BACKOFF_POLICY_LINEAR).build()); } catch (Exception e) { }
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        final Updates u = UpdateAndroid.get(this);
        if (!u.enabled) return false;
        new Thread(() -> {
            boolean retry = false;
            try {
                int id = params.getJobId();
                if (id == CHECK) {
                    u.check(false);
                    Releases.AppRelease r = u.toAnnounce();
                    // Instala sozinho quando o app não está em uso (aí o "atualizado" avisa): sem "nova versão".
                    if (r != null && !UpdateAndroid.onScreen && !u.installsBySelf()) UpdateAndroid.UpdateNotifier.available(this, r);
                } else if (id == AUTO) {
                    if (UpdateAndroid.onScreen) retry = true; else u.prepareAuto();      // com o app aberto, o caminho é o botão
                } else if (id == IDLE) {
                    if (u.autoReady() != null && !UpdateAndroid.onScreen) {
                        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                        if (am != null && am.isMusicActive()) retry = true; else u.onIdle();
                    }
                }
            } catch (Exception e) { }
            jobFinished(params, retry);
        }, "atualizacao").start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters params) { return true; }
}

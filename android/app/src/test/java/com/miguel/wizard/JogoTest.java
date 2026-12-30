package com.miguel.wizard;

import static org.junit.Assert.*;

import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Arrays;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {28, 35})
public class JogoTest {
    @Test public void abrePausaVoltaEFecha() {
        ActivityController<Jogo> c = Robolectric.buildActivity(Jogo.class).setup(); assertTrue(com.miguel.wizard.update.UpdateAndroid.onScreen);
        c.pause(); assertFalse(com.miguel.wizard.update.UpdateAndroid.onScreen); c.resume().pause().stop().destroy();
    }
    @Test public void manifestoTemOQueAAtualizacaoPrecisa() throws Exception {
        PackageManager pm = RuntimeEnvironment.getApplication().getPackageManager();
        PackageInfo p = pm.getPackageInfo("com.miguel.wizard", PackageManager.GET_PERMISSIONS | PackageManager.GET_SERVICES | PackageManager.GET_RECEIVERS | PackageManager.GET_PROVIDERS);
        for (String n : new String[]{"REQUEST_INSTALL_PACKAGES", "UPDATE_PACKAGES_WITHOUT_USER_ACTION", "ACCESS_NETWORK_STATE", "INTERNET"}) assertTrue(n, Arrays.asList(p.requestedPermissions).contains("android.permission." + n));
        assertEquals(3, p.services.length); for (android.content.pm.ServiceInfo s : p.services) assertFalse(s.name, s.exported); assertTrue(Arrays.asList(p.requestedPermissions).contains("android.permission.RECEIVE_BOOT_COMPLETED")); assertEquals(2, p.receivers.length); assertEquals("com.miguel.wizard.files", p.providers[0].authority); assertFalse(p.providers[0].exported);
    }
    @Test public void osAvisosDeEventoFicamMarcadosEAparecem() {
        android.content.Context a = RuntimeEnvironment.getApplication(); long t = System.currentTimeMillis(); android.app.job.JobScheduler s = (android.app.job.JobScheduler) a.getSystemService(android.content.Context.JOB_SCHEDULER_SERVICE);
        Lembrete.agenda(a, "[{\"q\":" + (t - 5000) + ",\"x\":\"passou\"},{\"q\":" + (t + 86_400_000L) + ",\"x\":\"O portal vermelho abriu\"},{\"q\":" + (t + 40 * 86_400_000L) + ",\"x\":\"Rei Bobo chegou\"}]");
        assertEquals("o que já passou não entra", 2, s.getAllPendingJobs().size()); for (android.app.job.JobInfo j : s.getAllPendingJobs()) assertTrue("sobrevive a reiniciar", j.isPersisted());
        Lembrete.agenda(a, "[{\"q\":" + (t + 86_400_000L) + ",\"x\":\"Rei Bobo chegou\"}]"); assertEquals("a lista nova troca a velha", 1, s.getAllPendingJobs().size()); Lembrete.agenda(a, "estragada"); assertEquals(0, s.getAllPendingJobs().size());
        Lembrete.mostra(a, 7100, "O portal vermelho abriu"); android.app.NotificationManager nm = (android.app.NotificationManager) a.getSystemService(android.content.Context.NOTIFICATION_SERVICE); assertEquals(1, nm.getActiveNotifications().length); assertEquals("O portal vermelho abriu", nm.getActiveNotifications()[0].getNotification().extras.getString("android.text"));
    }
    @Test public void oInstaladorSoLeOArquivoDaAtualizacao() throws Exception {
        android.content.Context a = RuntimeEnvironment.getApplication(); File d = new File(a.getCacheDir(), "update"); d.mkdirs(); File f = new File(d, "x.apk"); try (FileOutputStream o = new FileOutputStream(f)) { o.write(7); }
        a.getContentResolver().openFileDescriptor(Uri.parse("content://com.miguel.wizard.files/update/x.apk"), "r").close();
        for (String ruim : new String[]{"update/..%2F..%2Ffiles%2Fupdate.json", "files/update.json", "update/nada.apk"}) try { a.getContentResolver().openFileDescriptor(Uri.parse("content://com.miguel.wizard.files/" + ruim), "r"); fail(ruim); } catch (java.io.FileNotFoundException e) { }
    }
}

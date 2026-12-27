package com.miguel.wizard.update;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;

/** A resposta do PackageInstaller para a sessão confirmada pelo SessionInstaller. */
public class UpdateStatusReceiver extends BroadcastReceiver {
    public static final String ACTION = "com.miguel.wizard.update.STATUS";

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context context, Intent intent) {
        if (!ACTION.equals(intent.getAction())) return;
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        Updates.InstallResult r;
        switch (status) {
            case PackageInstaller.STATUS_PENDING_USER_ACTION: r = Updates.InstallResult.NEEDS_CONFIRMATION; break;
            case PackageInstaller.STATUS_SUCCESS: r = Updates.InstallResult.SUCCESS; break;
            case PackageInstaller.STATUS_FAILURE_ABORTED: r = Updates.InstallResult.CANCELLED; break;
            case PackageInstaller.STATUS_FAILURE_CONFLICT: case PackageInstaller.STATUS_FAILURE_INCOMPATIBLE: r = Updates.InstallResult.CONFLICT; break;
            case PackageInstaller.STATUS_FAILURE_STORAGE: r = Updates.InstallResult.STORAGE; break;
            default: r = Updates.InstallResult.FAILED;
        }
        Intent confirmation = null;
        if (r == Updates.InstallResult.NEEDS_CONFIRMATION) confirmation = Build.VERSION.SDK_INT >= 33 ? intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class) : (Intent) intent.getParcelableExtra(Intent.EXTRA_INTENT);
        UpdateAndroid.get(context).onInstallStatus(r, intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE), confirmation);
    }
}

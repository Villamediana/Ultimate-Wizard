package com.miguel.wizard.update;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** A versão nova, logo depois que o Android trocou o app: "Ultimate Wizard atualizado" (some quando o app abre). */
public class UpdatedReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (!Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) return;
        Updates.Updated u = UpdateAndroid.get(context).afterUpdate();
        if (u != null) UpdateAndroid.UpdateNotifier.updated(context, u.version);
    }
}

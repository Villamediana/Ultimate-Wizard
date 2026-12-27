package com.miguel.wizard.update;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Entrega o APK baixado ao instalador do Android (só leitura, só a pasta da atualização). */
public class ApkProvider extends ContentProvider {
    static Uri uriFor(Context c, File apk) {
        if (!apk.isFile() || !new File(c.getCacheDir(), "update").equals(apk.getParentFile())) return null;
        return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".files").appendPath("update").appendPath(apk.getName()).build();
    }
    private File fileOf(Uri uri) throws FileNotFoundException {
        java.util.List<String> seg = uri.getPathSegments();
        if (seg.size() != 2 || !"update".equals(seg.get(0)) || seg.get(1).contains("/") || seg.get(1).startsWith(".")) throw new FileNotFoundException(String.valueOf(uri));
        File f = new File(new File(getContext().getCacheDir(), "update"), seg.get(1)); if (!f.isFile()) throw new FileNotFoundException(f.getName()); return f;
    }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return UpdateAndroid.SessionInstaller.APK_TYPE; }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException { if (!"r".equals(mode)) throw new FileNotFoundException("só leitura"); return ParcelFileDescriptor.open(fileOf(uri), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public Cursor query(Uri uri, String[] proj, String sel, String[] args, String sort) {
        try { File f = fileOf(uri); MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}); c.addRow(new Object[]{f.getName(), f.length()}); return c; } catch (FileNotFoundException e) { return null; }
    }
    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int delete(Uri uri, String s, String[] a) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}

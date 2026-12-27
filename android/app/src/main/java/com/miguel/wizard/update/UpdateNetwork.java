package com.miguel.wizard.update;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** A rede do atualizador: a "latest release" do GitHub (com ETag: resposta igual não custa nada) e o download do APK conferido. */
public final class UpdateNetwork {
    private UpdateNetwork() {}

    public enum UpdateFailure { NETWORK, INTEGRITY, STORAGE, PACKAGE, CONFLICT, INSTALL }

    public static final class UpdateException extends IOException {
        public final UpdateFailure reason;
        public UpdateException(UpdateFailure reason, String message) { super(message); this.reason = reason; }
    }

    public interface Progress { void on(float fraction); }

    /** A "latest release" do GitHub, perguntada com o último ETag. */
    public static final class ReleaseSource {
        public static final class Answer {
            public final String body, etag; public final boolean unchanged;
            Answer(String body, String etag, boolean unchanged) { this.body = body; this.etag = etag; this.unchanged = unchanged; }
        }
        private final String userAgent, url;
        public ReleaseSource(String userAgent) { this(userAgent, Releases.ReleaseFeed.LATEST_URL); }
        public ReleaseSource(String userAgent, String url) { this.userAgent = userAgent; this.url = url; }

        public Answer latest(String etag) throws IOException {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            try {
                c.setConnectTimeout(15000); c.setReadTimeout(20000);
                c.setRequestProperty("Accept", "application/vnd.github+json");
                c.setRequestProperty("X-GitHub-Api-Version", "2022-11-28");
                c.setRequestProperty("User-Agent", userAgent);
                if (etag != null) c.setRequestProperty("If-None-Match", etag);
                int code = c.getResponseCode();
                if (code == 304) return new Answer(null, null, true);
                // 404: ainda sem release pública. Qualquer outra coisa é uma busca que falhou.
                if (code < 200 || code >= 300) throw new IOException("HTTP " + code);
                try (InputStream in = c.getInputStream()) {
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    byte[] buf = new byte[16 * 1024]; int n;
                    while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                    return new Answer(bo.toString("UTF-8"), c.getHeaderField("ETag"), false);
                }
            } finally { c.disconnect(); }
        }
    }

    /** Baixa o APK ao lado do nome final, confere tamanho e SHA-256 e só então põe no lugar. */
    public static final class ApkDownloader {
        private final String userAgent;
        public ApkDownloader(String userAgent) { this.userAgent = userAgent; }

        public void download(Releases.AppRelease release, File target, Progress onProgress) throws UpdateException {
            File part = new File(target.getPath() + ".part");
            MessageDigest md;
            try { md = MessageDigest.getInstance("SHA-256"); } catch (Exception e) { throw new UpdateException(UpdateFailure.INTEGRITY, "sha256"); }
            HttpURLConnection c;
            try {
                c = (HttpURLConnection) new URL(release.apkUrl).openConnection();
                c.setConnectTimeout(20000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(true);
                c.setRequestProperty("User-Agent", userAgent);
                int code = c.getResponseCode();
                if (code < 200 || code >= 300) { c.disconnect(); throw new UpdateException(UpdateFailure.NETWORK, "HTTP " + code); }
            } catch (UpdateException e) { throw e; } catch (IOException e) { throw new UpdateException(UpdateFailure.NETWORK, e.getMessage()); }
            long total = c.getContentLengthLong() > 0 ? c.getContentLengthLong() : release.sizeBytes, done = 0;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                byte[] buf = new byte[64 * 1024]; int n;
                while ((n = in.read(buf)) >= 0) {
                    if (n == 0) continue;
                    out.write(buf, 0, n); md.update(buf, 0, n); done += n;
                    if (total > 0 && onProgress != null) onProgress.on(Math.max(0f, Math.min(1f, (float) done / total)));
                }
            } catch (IOException e) {
                part.delete();
                File dir = target.getParentFile();
                boolean full = dir != null && dir.getUsableSpace() < 8L * 1024 * 1024;
                throw new UpdateException(full ? UpdateFailure.STORAGE : UpdateFailure.NETWORK, e.getMessage());
            } finally { c.disconnect(); }
            String sha = hex(md.digest());
            boolean wrongSize = release.sizeBytes > 0 && done != release.sizeBytes;
            boolean wrongSha = release.sha256 != null && !sha.equals(release.sha256);
            if (wrongSize || wrongSha) { part.delete(); throw new UpdateException(UpdateFailure.INTEGRITY, wrongSha ? "sha256 " + sha : done + "/" + release.sizeBytes + " bytes"); }
            if (!part.renameTo(target)) { part.delete(); throw new UpdateException(UpdateFailure.STORAGE, "rename"); }
        }
    }

    static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }

    static String sha256(File f) throws IOException {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try (InputStream in = new java.io.FileInputStream(f)) { byte[] buf = new byte[64 * 1024]; int n; while ((n = in.read(buf)) > 0) md.update(buf, 0, n); }
            return hex(md.digest());
        } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
    }
}

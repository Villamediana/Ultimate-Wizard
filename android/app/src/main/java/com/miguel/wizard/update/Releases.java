package com.miguel.wizard.update;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * O mesmo módulo de atualização do FreeSong, na versão em Java puro do Mar Aberto.
 * Aqui: a versão publicada no GitHub, a comparação de versões e o texto da release em linhas.
 */
public final class Releases {
    private Releases() {}

    /** Uma versão publicada do app: o que a tela de atualização mostra e onde está o APK. */
    public static final class AppRelease {
        /** "2.8.0" (a tag sem o "v"). */
        public final String version;
        /** O texto da release, como foi escrito no GitHub (Markdown leve). */
        public final String notes;
        public final String apkUrl, apkName;
        public final long sizeBytes;
        /** SHA-256 do APK em hexadecimal, quando o GitHub dá ("digest": "sha256:…"). */
        public final String sha256;

        AppRelease(String version, String notes, String apkUrl, String apkName, long sizeBytes, String sha256) {
            this.version = version; this.notes = notes; this.apkUrl = apkUrl; this.apkName = apkName; this.sizeBytes = sizeBytes; this.sha256 = sha256;
        }
    }

    /** A resposta "latest release" do GitHub → AppRelease. Rascunho, pré-lançamento e release sem APK dão null. */
    public static final class ReleaseFeed {
        /**
         * versao.json, que lanca.sh publica junto do APK no mesmo formato da API do GitHub. A API anônima aceita só 60 perguntas
         * por hora por endereço de internet (em rede de celular muita gente divide o mesmo); o arquivo da release não tem esse limite.
         */
        public static final String LATEST_URL = "https://github.com/Villamediana/Ultimate-Wizard/releases/latest/download/versao.json";

        public static AppRelease parse(String body) {
            if (body == null) return null;
            try {
                JSONObject root = new JSONObject(body);
                if (root.optBoolean("draft", false) || root.optBoolean("prerelease", false)) return null;
                String tag = root.optString("tag_name", "").trim();
                if (tag.startsWith("v") || tag.startsWith("V")) tag = tag.substring(1);
                if (Versions.parts(tag) == null) return null;
                JSONArray assets = root.optJSONArray("assets");
                if (assets == null) return null;
                JSONObject apk = null;
                for (int i = 0; i < assets.length(); i++) {
                    JSONObject a = assets.optJSONObject(i);
                    if (a == null) continue;
                    String n = a.optString("name", "");
                    if (n.toLowerCase().endsWith(".apk") && a.has("browser_download_url")) { apk = a; break; }
                }
                if (apk == null) return null;
                String sha = null, dg = apk.optString("digest", "");
                if (dg.startsWith("sha256:")) {
                    String h = dg.substring(7).toLowerCase();
                    if (h.length() == 64 && h.matches("[0-9a-f]+")) sha = h;
                }
                return new AppRelease(tag, root.optString("body", "").trim(), apk.getString("browser_download_url"), apk.getString("name"), apk.optLong("size", 0L), sha);
            } catch (Exception e) {
                return null;
            }
        }
    }

    /** "2.7.0" contra "2.8.0", número por número. */
    public static final class Versions {
        /** Os números de uma versão ("1.12.4" → [1, 12, 4]); o que vem depois de "-" ou "+" é ignorado. */
        public static int[] parts(String version) {
            if (version == null) return null;
            String core = version.trim();
            int a = core.indexOf('-'); if (a >= 0) core = core.substring(0, a);
            int b = core.indexOf('+'); if (b >= 0) core = core.substring(0, b);
            if (core.isEmpty()) return null;
            String[] ps = core.split("\\.", -1);
            int[] out = new int[ps.length];
            for (int i = 0; i < ps.length; i++) {
                try { out[i] = Integer.parseInt(ps[i]); } catch (NumberFormatException e) { return null; }
                if (out[i] < 0) return null;
            }
            return out;
        }

        public static int compare(String a, String b) {
            int[] pa = parts(a), pb = parts(b);
            if (pa == null || pb == null) return 0;
            for (int i = 0; i < Math.max(pa.length, pb.length); i++) {
                int x = i < pa.length ? pa[i] : 0, y = i < pb.length ? pb[i] : 0;
                if (x != y) return Integer.compare(x, y);
            }
            return 0;
        }

        public static boolean isNewer(String candidate, String current) {
            return parts(candidate) != null && parts(current) != null && compare(candidate, current) > 0;
        }
    }

    /** O texto da release em linhas simples para a tela: tópicos, títulos curtos, parágrafos. Marcas de Markdown saem. */
    public static final class ReleaseNotes {
        /** k: "h" título, "b" tópico, "p" parágrafo. */
        public static final class Line { public final String k, text; Line(String k, String text) { this.k = k; this.text = text; } }

        private static final Pattern BULLET = Pattern.compile("^([-*+•]|\\d+[.)])\\s+");
        private static final Pattern LINK = Pattern.compile("\\[([^\\]]*)\\]\\([^)]*\\)");
        private static final Pattern RULE = Pattern.compile("^([-*_]\\s*){3,}$");

        public static List<Line> lines(String notes) {
            List<Line> out = new ArrayList<>();
            if (notes == null) return out;
            for (String raw0 : notes.split("\\r?\\n")) {
                String raw = raw0.trim();
                if (raw.isEmpty() || RULE.matcher(raw).matches()) continue;
                if (raw.startsWith("#")) { String t = clean(raw.replaceFirst("^#+", "")); if (!t.isEmpty()) out.add(new Line("h", t)); continue; }
                Matcher m = BULLET.matcher(raw);
                if (m.find()) { String t = clean(m.replaceFirst("")); if (!t.isEmpty()) out.add(new Line("b", t)); continue; }
                String t = clean(raw); if (!t.isEmpty()) out.add(new Line("p", t));
            }
            return out;
        }

        /** Negrito/itálico/código fora, links viram só o texto. */
        private static String clean(String s) {
            return LINK.matcher(s).replaceAll("$1").replace("**", "").replace("__", "").replace("`", "").trim();
        }
    }
}

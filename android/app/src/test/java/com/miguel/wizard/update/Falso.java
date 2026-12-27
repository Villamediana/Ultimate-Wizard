package com.miguel.wizard.update;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.HashMap;
import java.util.Map;

/** Um servidor de uma página só, para os testes. */
final class Falso {
    static final class Resposta { final int codigo; final byte[] corpo; final String etag; Resposta(int c, byte[] b, String e) { codigo = c; corpo = b == null ? new byte[0] : b; etag = e; } }
    interface Trata { Resposta de(String caminho, Map<String, String> cab) throws Exception; }
    private final ServerSocket s; final String base;
    Falso(Trata t) throws Exception {
        s = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1")); base = "http://127.0.0.1:" + s.getLocalPort();
        Thread th = new Thread(() -> { while (!s.isClosed()) try (Socket c = s.accept()) {
            BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8")); String l = r.readLine(); if (l == null) continue; String cam = l.split(" ")[1]; Map<String, String> cab = new HashMap<>();
            while ((l = r.readLine()) != null && !l.isEmpty()) { int i = l.indexOf(':'); cab.put(l.substring(0, i).toLowerCase(), l.substring(i + 1).trim()); }
            Resposta q = t.de(cam, cab); OutputStream o = c.getOutputStream();
            o.write(("HTTP/1.1 " + q.codigo + " x\r\nConnection: close\r\n" + (q.etag != null ? "ETag: " + q.etag + "\r\n" : "") + (q.codigo == 304 ? "" : "Content-Length: " + q.corpo.length + "\r\n") + "\r\n").getBytes("UTF-8")); o.write(q.corpo); o.flush();
        } catch (Exception e) { } }, "falso"); th.setDaemon(true); th.start();
    }
    void desliga() { try { s.close(); } catch (Exception e) { } }
}

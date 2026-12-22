package pl.akrobacjum.yatd.preview;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.SequenceInputStream;
import java.nio.charset.StandardCharsets;

/** Add the bundled title controls after the game's CSP. Never rewrite the signed bytes. */
final class TitlePage {
    private TitlePage() {}

    static InputStream insert(InputStream page, String controls) throws IOException {
        byte[] head = new byte[4096];
        int n = 0;
        while (n < head.length) {
            int read = page.read(head, n, head.length - n);
            if (read < 0) break;
            n += read;
        }
        // Latin-1 is a reversible byte mapping, including split UTF-8 at the buffer edge.
        String first = new String(head, 0, n, StandardCharsets.ISO_8859_1);
        int start = first.indexOf("<meta http-equiv=\"Content-Security-Policy\"");
        int end = start < 0 ? -1 : first.indexOf('>', start);
        if (end < 0 || !first.startsWith("<!doctype html>") || !first.contains("<head>")) {
            throw new IOException("Missing game security policy");
        }
        byte[] extra = ("<script>\n" + controls + "\n</script>").getBytes(StandardCharsets.UTF_8);
        byte[] prefix = new byte[n + extra.length];
        System.arraycopy(head, 0, prefix, 0, end + 1);
        System.arraycopy(extra, 0, prefix, end + 1, extra.length);
        System.arraycopy(head, end + 1, prefix, end + 1 + extra.length, n - end - 1);
        return new SequenceInputStream(new ByteArrayInputStream(prefix), page);
    }
}

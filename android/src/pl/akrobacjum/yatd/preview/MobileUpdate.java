package pl.akrobacjum.yatd.preview;

import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.Arrays;
import java.util.Base64;
import java.util.Locale;
import java.util.function.Consumer;
import javax.net.ssl.HttpsURLConnection;

/** Signed, standalone game pages. No APK installation or WebView navigation. */
final class MobileUpdate {
    private static final String SITE = "https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/v2/";
    private static final int HEADER_LIMIT = 4096;
    private static final int PAGE_LIMIT = 80 * 1024 * 1024;
    // The patch is only transport. Verify the complete output with the
    // existing signed release before committing or exposing a single byte.
    interface PatchSource { InputStream open(String url) throws IOException; }
    private final PatchSource patches;
    private final Packaged bundled;
    private boolean fromCache;
    private static final int PATCH_LIMIT = 40 * 1024 * 1024;

    private static InputStream patchStream(String url) throws IOException {
        if (!url.startsWith(SITE) || !url.substring(SITE.length()).matches("delta/[0-9a-f]{64}/[0-9a-f]{64}\\.bin"))
            throw new IOException("Unexpected endpoint");
        HttpsURLConnection c = (HttpsURLConnection) URI.create(url).toURL().openConnection();
        try {
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(3500);
            c.setReadTimeout(6000);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (c.getResponseCode() != 200 || c.getContentLengthLong() > PATCH_LIMIT)
                throw new IOException("No suitable delta");
            return new java.io.FilterInputStream(c.getInputStream()) {
                public void close() throws IOException {
                    try { super.close(); } finally { c.disconnect(); }
                }
            };
        } catch (IOException | RuntimeException e) { c.disconnect(); throw e; }
    }

    private InputStream baseStream() throws IOException {
        if (!fromCache) return bundled.open();
        DataInputStream in = new DataInputStream(new FileInputStream(cache));
        try {
            int n = in.readInt();
            if (n < 1 || n > HEADER_LIMIT) throw new IOException("Bad cache");
            in.readFully(new byte[n]);
            return in;
        } catch (IOException e) { in.close(); throw e; }
    }

    private byte[] delta(Release target) {
        if (patches == null || digest == null || digest.equals(target.digest)) return null;
        final long until = System.nanoTime() + 32_000_000_000L;
        String url = SITE + "delta/" + target.digest + "/" + digest + ".bin";
        try (DataInputStream d = new DataInputStream(new java.io.BufferedInputStream(patches.open(url),65536));
             DataInputStream source = new DataInputStream(baseStream())) {
            if (d.readInt() != 0x47485531) return null;
            int old=d.readInt(), size=d.readInt(), count=d.readInt();
            if (old<=0 || old>PAGE_LIMIT || size!=target.size || count<=0 || count>65536) return null;
            byte[] id = new byte[32];
            d.readFully(id);
            if (!hex(id).equals(digest)) return null;
            d.readFully(id);
            if (!hex(id).equals(target.digest)) return null;
            byte[] out=new byte[size], scratch=new byte[49152], encoded=new byte[65536];
            int pos=0, cursor=0, spent=80;
            for (int i=0;i<count;i++) {
                if (System.nanoTime()-until >= 0) return null;
                int op=d.readInt();
                spent+=4;
                if (op>0) {
                    int at=d.readInt(); spent+=4;
                    if (at<cursor || at>old-op || op>size-pos) return null;
                    while (cursor<at) {
                        int n=Math.min(scratch.length,at-cursor);
                        source.readFully(scratch,0,n); cursor+=n;
                    }
                    source.readFully(out,pos,op); pos+=op; cursor+=op;
                } else {
                    int len=op==0?d.readInt():-op;
                    if (len<=0 || len>size-pos || (op==0 && (len<256 || len%4!=0))) return null;
                    spent+=op==0?4+len/4*3:len;
                    if (spent>PATCH_LIMIT) return null;
                    while (len>0) {
                        if (System.nanoTime()-until >= 0) return null;
                        int n=Math.min(len,65536);
                        if (op<0) d.readFully(out,pos,n);
                        else {
                            byte[] buf=n==65536?scratch:new byte[n/4*3];
                            d.readFully(buf);
                            if (Base64.getEncoder().encode(buf,encoded)!=n) return null;
                            System.arraycopy(encoded,0,out,pos,n);
                        }
                        pos+=n;len-=n;
                    }
                }
            }
            return spent<=PATCH_LIMIT && pos==size && d.read()==-1 && target.matches(out)?out:null;
        } catch (IOException | GeneralSecurityException | RuntimeException e) { return null; }
    }

    private final File cache;
    private final PublicKey signer;
    private final String packageId;
    private final Download download;
    private long active;
    private String current;
    private String digest; // of the active page; null if unknown
    String current() { return current; }

    static final class Result {
        final String state, version;
        final byte[] page;
        Result(String state, String version, byte[] page) {
            this.state = state;
            this.version = version;
            this.page = page;
        }
    }

    interface Packaged {
        InputStream open() throws IOException;
    }

    interface Download {
        byte[] get(String url, int size) throws IOException;
    }

    // The last release of the old numbering. It may still be on the channel (or
    // in a web cache) when a 0.36.0 app starts, and is no update for it.
    private static final String RETIRED = "1.36.0";

    MobileUpdate(File directory, PublicKey key, String packageId, String installedVersion,
                 Packaged page) throws IOException {
        this(directory, key, packageId, installedVersion, MobileUpdate::fetch, page, MobileUpdate::patchStream);
    }

    MobileUpdate(File directory, PublicKey key, String packageId, String installedVersion,
                 Download download, Packaged page) throws IOException {
        this(directory, key, packageId, installedVersion, download, page, null);
    }

    MobileUpdate(File directory, PublicKey key, String packageId, String installedVersion,
                 Download download, Packaged page, PatchSource patches) throws IOException {
        this.patches = patches;
        this.bundled = page;
        // Releases up to 1.36.0 used higher numbers than 0.36.0. A game they
        // downloaded would always win, so the new series keeps its own file.
        this.cache = new File(directory, "game-beta.bin");
        new File(directory, "game-preview-1.bin").delete();
        this.signer = key;
        this.packageId = packageId;
        this.download = download;
        this.active = version(installedVersion);
        this.current = installedVersion;
        this.digest = digest(page);
    }

    private static String hex(byte[] hash) {
        StringBuilder text = new StringBuilder(64);
        for (byte b : hash) text.append(String.format(Locale.ROOT, "%02x", b & 255));
        return text.toString();
    }

    private static String digest(Packaged page) {
        if (page == null) return null;
        try (InputStream in = page.open()) {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[65536];
            for (int n; (n = in.read(buffer)) > 0;) sha.update(buffer, 0, n);
            return hex(sha.digest());
        } catch (IOException | GeneralSecurityException | RuntimeException ignored) {
            return null;
        }
    }

    // Test packages carry the number of the release they lead to. With equal
    // numbers the signed release wins whenever its content is different.
    private boolean replaces(Release release) {
        return release.number > active
                || release.number == active && digest != null && !digest.equals(release.digest);
    }

    private static long version(String name) throws IOException {
        if (!name.matches("(?:0|[1-9][0-9]{0,2})(?:\\.(?:0|[1-9][0-9]{0,2})){2}")) {
            throw new IOException("Invalid game version");
        }
        long value = 0;
        for (String part : name.split("\\.")) value = 1000 * value + Integer.parseInt(part);
        return value;
    }

    private static final class Release {
        final long number;
        final int size;
        final String digest, name;

        Release(String name, long number, int size, String digest) {
            this.name = name;
            this.number = number;
            this.size = size;
            this.digest = digest;
        }

        boolean matches(byte[] page) throws GeneralSecurityException {
            if (page.length != size) return false;
            return digest.equals(hex(MessageDigest.getInstance("SHA-256").digest(page)));
        }
    }

    private Release verify(byte[] bytes) throws GeneralSecurityException, IOException {
        if (bytes.length == 0 || bytes.length > HEADER_LIMIT) return null;
        String text = new String(bytes, StandardCharsets.US_ASCII);
        String[] line = text.split("\n", -1);
        if (!Arrays.equals(bytes, text.getBytes(StandardCharsets.US_ASCII))
                || line.length != 8 || !line[7].isEmpty() || !"YATD-MOBILE-1".equals(line[0])
                || !("package=" + packageId).equals(line[1]) || !"channel=preview-1".equals(line[2])
                || !line[3].startsWith("version=") || !line[4].matches("size=[1-9][0-9]{0,7}")
                || !line[5].matches("sha256=[0-9a-f]{64}") || !line[6].startsWith("signature=")) {
            return null;
        }
        Signature verifier = Signature.getInstance("SHA256withRSA");
        verifier.initVerify(signer);
        verifier.update(bytes, 0, bytes.length - line[6].length() - 1);
        if (!verifier.verify(Base64.getDecoder().decode(line[6].substring(10)))) return null;
        String name = line[3].substring(8);
        long number = RETIRED.equals(name) ? 0 : version(name);
        int size = Integer.parseInt(line[4].substring(5));
        if (size > PAGE_LIMIT) return null;
        return new Release(name, number, size, line[5].substring(7));
    }

    // On a cold start, verify both the cache and its signed release metadata again.
    byte[] openCached() {
        if (!cache.isFile()) return null;
        try (DataInputStream in = new DataInputStream(new FileInputStream(cache))) {
            int length = in.readInt();
            if (length <= 0 || length > HEADER_LIMIT) return null;
            byte[] header = new byte[length];
            in.readFully(header);
            Release release = verify(header);
            if (release == null || !replaces(release)) return null;
            byte[] page = readPage(in, release.size);
            if (!release.matches(page)) return null;
            active = release.number;
            current = release.name;
            digest = release.digest; fromCache = true;
            return page;
        } catch (IOException | GeneralSecurityException | RuntimeException ignored) {
            return null;
        }
    }

    // A verified update is committed to disk before we offer it to the title
    // screen. The current WebView keeps its original bytes until it agrees.
    Result checkForUpdate() { return checkForUpdate(ignored -> {}); }

    Result checkForUpdate(Consumer<String> onDownload) {
        final byte[] header, page;
        final Release release;
        try {
            header = download.get(SITE + "update.txt", 0);
            release = verify(header);
            if (release == null) return new Result("invalid", current, null);
            if (!replaces(release)) return new Result("current", current, null);
            onDownload.accept(release.name);
            byte[] reconstructed = delta(release);
            page = reconstructed != null ? reconstructed : download.get(SITE + "game.dat", release.size);
            if (reconstructed == null && !release.matches(page)) return new Result("invalid", current, null);
        } catch (IOException e) {
            return new Result("offline", current, null);
        } catch (GeneralSecurityException | RuntimeException e) {
            return new Result("invalid", current, null);
        }
        try {
            File next = File.createTempFile("update-", ".tmp", cache.getParentFile());
            try {
                try (FileOutputStream stream = new FileOutputStream(next);
                     DataOutputStream out = new DataOutputStream(stream)) {
                    out.writeInt(header.length);
                    out.write(header);
                    out.write(page);
                    out.flush();
                    stream.getFD().sync();
                }
                Files.move(next.toPath(), cache.toPath(), StandardCopyOption.ATOMIC_MOVE,
                        StandardCopyOption.REPLACE_EXISTING);
                active = release.number;
                current = release.name;
                digest = release.digest; fromCache = true;
                return new Result("updated", current, page);
            } finally {
                next.delete();
            }
        } catch (IOException | RuntimeException e) {
            return new Result("storage", current, null);
        }
    }

    private static byte[] readPage(DataInputStream in, int size) throws IOException {
        byte[] page = new byte[size];
        in.readFully(page);
        if (in.read() != -1) throw new IOException("Unexpected trailing bytes");
        return page;
    }

    private static byte[] fetch(String address, int size) throws IOException {
        // Cap wall time as well as idle socket time, including slow trickles.
        long until = System.nanoTime() + (size == 0 ? 6L : 36L) * 1_000_000_000L;
        HttpsURLConnection connection = (HttpsURLConnection) URI.create(address).toURL().openConnection();
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(4000);
            connection.setReadTimeout(size == 0 ? 4000 : 8000);
            connection.setRequestProperty("Accept-Encoding", "identity");
            if (connection.getResponseCode() != 200) throw new IOException("Update unavailable");
            long length = connection.getContentLengthLong();
            if (length >= 0 && (size == 0 ? length > HEADER_LIMIT : length != size)) {
                throw new IOException("Unexpected update length");
            }
            try (DataInputStream in = new DataInputStream(connection.getInputStream())) {
                byte[] buffer = new byte[size == 0 ? HEADER_LIMIT + 1 : size];
                int offset = 0;
                while (offset < buffer.length) {
                    if (System.nanoTime() - until >= 0) throw new IOException("Update timed out");
                    int count = in.read(buffer, offset, Math.min(16384, buffer.length - offset));
                    if (count < 0) {
                        if (size == 0) return Arrays.copyOf(buffer, offset);
                        throw new IOException("Truncated update");
                    }
                    offset += count;
                }
                if (size > 0 && in.read() == -1) return buffer;
                throw new IOException("Update metadata too large");
            }
        } finally {
            connection.disconnect();
        }
    }
}

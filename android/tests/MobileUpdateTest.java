package pl.akrobacjum.yatd.preview;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.cert.CertificateFactory;
import java.util.Arrays;
import java.util.Base64;
import java.util.Locale;

public final class MobileUpdateTest {
    private static final String APP = "pl.akrobacjum.yatd.preview.qa1354";
    private static final String SITE = "https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/";
    private static final byte[] A = "A: an earlier page".getBytes(StandardCharsets.UTF_8);
    private static final byte[] B = "B: a different page".getBytes(StandardCharsets.UTF_8);
    private static final class Mock implements MobileUpdate.Download {
        byte[] manifest, body;
        int heads, downloads;
        public byte[] get(String url, int size) throws IOException {
            if (url.equals(SITE + "update.txt") && size == 0) {
                heads++;
                if (manifest == null) throw new IOException("offline");
                return manifest;
            }
            if (!url.equals(SITE + "game.dat") || size <= 0) throw new AssertionError(url);
            downloads++;
            if (body == null) throw new IOException("offline");
            return body;
        }
    }

    private static byte[] header(KeyPair key, String app, String channel, String version,
                                 int size, byte[] payload) throws Exception {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(payload);
        StringBuilder hex = new StringBuilder();
        for (byte b : hash) hex.append(String.format(Locale.ROOT, "%02x", b & 255));
        String text = "YATD-MOBILE-1\npackage=" + app + "\nchannel=" + channel
                + "\nversion=" + version + "\nsize=" + size + "\nsha256=" + hex + "\n";
        Signature sig = Signature.getInstance("SHA256withRSA");
        sig.initSign(key.getPrivate());
        sig.update(text.getBytes(StandardCharsets.US_ASCII));
        return (text + "signature=" + Base64.getEncoder().encodeToString(sig.sign()) + "\n")
                .getBytes(StandardCharsets.US_ASCII);
    }

    private static void require(boolean ok) {
        if (!ok) throw new AssertionError();
    }

    private static void external(File dir, String[] args) throws Exception {
        // Optional interoperability check using a public certificate, never a signing key.
        PublicKey publicKey;
        try (java.io.InputStream in = Files.newInputStream(Paths.get(args[0]))) {
            publicKey = CertificateFactory.getInstance("X.509").generateCertificate(in).getPublicKey();
        }
        // The 1.x series left a cache that must not win over 0.36.0.
        File legacy = new File(dir, "game-preview-1.bin");
        Files.write(legacy.toPath(), new byte[] {1});
        Mock mock = new Mock();
        mock.manifest = Files.readAllBytes(Paths.get(args[1], "update.txt"));
        mock.body = Files.readAllBytes(Paths.get(args[1], "game.dat"));
        MobileUpdate first = new MobileUpdate(dir, publicKey, APP, "0.35.7", mock, null);
        require(first.openCached() == null && !legacy.exists());
        String[] progress = {null};
        MobileUpdate.Result ready = first.checkForUpdate(version -> progress[0] = version);
        require("updated".equals(ready.state) && ready.version.equals(progress[0]));
        require(Arrays.equals(ready.page, mock.body));
        require(mock.heads == 1 && mock.downloads == 1);
        MobileUpdate next = new MobileUpdate(dir, publicKey, APP, "0.35.7", mock, null);
        require(Arrays.equals(next.openCached(), mock.body));
        require("current".equals(next.checkForUpdate().state));
        require(mock.heads == 2 && mock.downloads == 1);
        MobileUpdate installed = new MobileUpdate(dir, publicKey, APP, ready.version, mock, null);
        require(installed.openCached() == null);
        for (int i = 0; i < 3; i++) {
            MobileUpdate.Result same = installed.checkForUpdate();
            require("current".equals(same.state) && ready.version.equals(same.version) && same.page == null);
        }
        require(mock.heads == 5 && mock.downloads == 1);
        System.out.println("OK signed " + ready.version + ", offline cache, 5 checks, 1 download");
    }

    public static void main(String[] args) throws Exception {
        Path tmp = Files.createTempDirectory("game-update-test");
        File dir = tmp.toFile();
        try {
            if (args.length != 0) {
                external(dir, args);
                return;
            }
            KeyPairGenerator gen = KeyPairGenerator.getInstance("RSA");
            gen.initialize(2048);
            KeyPair key = gen.generateKeyPair();
            Mock net = new Mock();
            MobileUpdate first = new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, null);
            require(first.openCached() == null);
            first.checkForUpdate();
            require(net.downloads == 0);
            net.body = A;
            for (byte[] bad : new byte[][] {
                    new byte[0], new byte[4097], "invalid".getBytes(StandardCharsets.US_ASCII),
                    header(gen.generateKeyPair(), APP, "preview-1", "1.35.9", A.length, A),
                    header(key, APP + ".demo", "preview-1", "1.35.9", A.length, A),
                    header(key, APP, "other", "1.35.9", A.length, A),
                    header(key, APP, "preview-1", "1.35.09", A.length, A),
                    header(key, APP, "preview-1", "1.35.9", 33554433, A),
                    header(key, APP, "preview-1", "1.35.8", A.length, A),
                    header(key, APP, "preview-1", "1.35.7", A.length, A)}) {
                net.manifest = bad;
                first.checkForUpdate();
                require(net.downloads == 0 && dir.list().length == 0);
            }
            // The last release of the old numbering is no update for the new series.
            Mock old = new Mock();
            old.manifest = header(key, APP, "preview-1", "1.36.0", A.length, A);
            old.body = A;
            MobileUpdate fresh = new MobileUpdate(dir, key.getPublic(), APP, "0.36.0", old, null);
            require("current".equals(fresh.checkForUpdate().state));
            require(old.heads == 1 && old.downloads == 0 && dir.list().length == 0);
            old.manifest = header(key, APP, "preview-1", "0.36.1", A.length, A);
            require("updated".equals(fresh.checkForUpdate().state));
            require(old.downloads == 1 && new File(dir, "game-beta.bin").delete());
            // An installed 0.36.1 takes 0.37.0, and 0.37.0 does not go back.
            old.manifest = header(key, APP, "preview-1", "0.37.0", A.length, A);
            require("updated".equals(new MobileUpdate(dir, key.getPublic(), APP, "0.36.1", old, null).checkForUpdate().state));
            require(old.downloads == 2 && new File(dir, "game-beta.bin").delete());
            old.manifest = header(key, APP, "preview-1", "0.36.1", A.length, A);
            require("current".equals(new MobileUpdate(dir, key.getPublic(), APP, "0.37.0", old, null).checkForUpdate().state));
            require(old.downloads == 2 && dir.list().length == 0);
            net.manifest = header(key, APP, "preview-1", "1.35.9", A.length, A);
            first.checkForUpdate();
            require(net.downloads == 1 && dir.list().length == 1);
            MobileUpdate second = new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, null);
            byte[] selected = second.openCached();
            require(Arrays.equals(A, selected));
            second.checkForUpdate();
            require(net.downloads == 1);
            net.manifest = header(key, APP, "preview-1", "1.35.10", B.length, B);
            byte[] corrupt = B.clone();
            corrupt[0] ^= 1;
            for (byte[] bad : new byte[][]{null, A, corrupt, Arrays.copyOf(B, B.length + 1)}) {
                net.body = bad;
                second.checkForUpdate();
                require(Arrays.equals(A, new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, null).openCached()));
            }
            net.body = B;
            second.checkForUpdate();
            require(Arrays.equals(A, selected)); // Original session stays pinned.
            MobileUpdate third = new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, null);
            require(Arrays.equals(B, third.openCached()));
            int before = net.downloads;
            net.manifest = header(key, APP, "preview-1", "1.35.9", A.length, A);
            third.checkForUpdate();
            require(net.downloads == before);
            require(new MobileUpdate(dir, key.getPublic(), APP, "1.35.10", net, null).openCached() == null);
            Path cache = dir.listFiles()[0].toPath();
            byte[] complete = Files.readAllBytes(cache);
            for (int index : new int[]{0, 7, complete.length-1}) {
                byte[] broken = complete.clone();
                broken[index] ^= 1;
                Files.write(cache, broken);
                require(new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, null).openCached() == null);
            }
            Files.write(cache, Arrays.copyOf(complete, complete.length + 1));
            require(new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, null).openCached() == null);
            // A test package with the number of the final release still gets the
            // final content, once, and the final package needs no download.
            Files.delete(cache);
            net.manifest = header(key, APP, "preview-1", "1.35.8", A.length, A);
            net.body = A;
            before = net.downloads;
            MobileUpdate exact = new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net,
                    () -> new java.io.ByteArrayInputStream(A));
            require("current".equals(exact.checkForUpdate().state) && net.downloads == before);
            MobileUpdate.Packaged early = () -> new java.io.ByteArrayInputStream(B);
            MobileUpdate test = new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, early);
            require(test.openCached() == null);
            MobileUpdate.Result ready = test.checkForUpdate();
            require("updated".equals(ready.state) && Arrays.equals(A, ready.page));
            require("current".equals(test.checkForUpdate().state) && net.downloads == before + 1);
            test = new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net, early);
            require(Arrays.equals(A, test.openCached()));
            require("current".equals(test.checkForUpdate().state) && net.downloads == before + 1);
            require(new MobileUpdate(dir, key.getPublic(), APP, "1.35.8", net,
                    () -> new java.io.ByteArrayInputStream(A)).openCached() == null);
            System.out.println("OK Android signed updates, offline, rollback, corruption, atomic replacement and next launch");
        } finally {
            for (File file : dir.listFiles()) Files.delete(file.toPath());
            Files.delete(tmp);
        }
    }
}

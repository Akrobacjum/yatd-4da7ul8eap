package pl.akrobacjum.yatd.preview;

import java.io.*;
import java.util.*;
import java.util.regex.*;
import java.math.BigInteger;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.RSAPublicKeySpec;

// Run against the unmodified Android updater, supplying only an offline transport.
// The public verification key is pinned in the matching Windows distribution.
public final class Legacy {
    static final String SITE="https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/";
    static final String OLD="0.39.8", NEXT="0.39.9", INITIAL="0.36.0";
    static PublicKey key;
    static String installed;
    static Path folder;
    static byte[] header,page;
    static int gets;
    static void expect(boolean ok, String label) {
        if (!ok) throw new AssertionError(label);
    }
    static MobileUpdate open() throws Exception {
        MobileUpdate.Download transport=(url,size)->{
            if (size==0) {
                expect(url.equals(SITE+"update.txt"),"wrong manifest URL");
                return header;
            }
            expect(url.equals(SITE+"game.dat") && size>0 && size<=33554432,"wrong page request");
            gets++;
            return page;
        };
        return new MobileUpdate(folder.toFile(),key,"pl.akrobacjum.yatd.preview.qa1354",installed,transport /*PACKAGED*/);
    }
    static void exchange(MobileUpdate client,String state,String version,int downloads) {
        gets=0;
        MobileUpdate.Result r=client.checkForUpdate();
        expect(r.state.equals(state) && version.equals(r.version) && client.current().equals(version),
            "wanted "+state+" "+version+" but got "+r.state+" "+r.version);
        expect(gets==downloads,"unexpected page requests");
        expect(Arrays.equals(r.page,state.equals("updated")?page:null),"incorrect installed bytes");
    }
    static void cold(String version,byte[] content) throws Exception {
        MobileUpdate copy=open();
        expect(Arrays.equals(copy.openCached(),content) && copy.current().equals(version),"cold start "+version);
    }
    static byte[] flip(byte[] data,int at) {
        byte[] copy=data.clone();
        copy[at]^=1;
        return copy;
    }
    public static void main(String[] args) throws Exception {
        String source=Files.readString(Paths.get(args[0]));
        Matcher m=Pattern.compile("const string (Modulus|Exponent) = \"([^\"]+)\"").matcher(source);
        Map<String,BigInteger> numbers=new HashMap<>();
        while(m.find()) numbers.put(m.group(1),new BigInteger(1,Base64.getDecoder().decode(m.group(2))));
        key=KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(numbers.get("Modulus"),numbers.get("Exponent")));
        byte[] before=Files.readAllBytes(Paths.get("old/mobile/game.dat"));
        byte[] oldHeader=Files.readAllBytes(Paths.get("old/mobile/update.txt"));
        byte[] target=Files.readAllBytes(Paths.get("mobile/game.dat"));
        byte[] good=Files.readAllBytes(Paths.get("mobile/update.txt"));
        String prefix=new String(target,0,4096,StandardCharsets.ISO_8859_1);
        int policy=prefix.indexOf("<meta http-equiv=\"Content-Security-Policy\"");
        expect(prefix.startsWith("<!doctype html>") && prefix.contains("<head>") &&
            policy>=0 && prefix.indexOf('>',policy)>policy,"TitlePage insertion point");
        for (String scenario : new String[]{INITIAL,OLD,"cached"}) {
            boolean cached=scenario.equals("cached");
            installed=cached?INITIAL:scenario;
            folder=Files.createTempDirectory(Paths.get(args[1]),"android");
            if (cached) {
                page=before;header=oldHeader;
                exchange(open(),"updated",OLD,1);
            }
            MobileUpdate live=open();
            String from=cached?OLD:installed;
            expect(Arrays.equals(live.openCached(),cached?before:null) && live.current().equals(from),"prior version");
            if(cached){
                header=flip(good,good.length-30);page=target;
                exchange(live,"invalid",from,0);
                header=good;page=Arrays.copyOf(target,target.length-1);
                exchange(live,"invalid",from,1);
                page=flip(target,target.length/2);
                exchange(live,"invalid",from,1);
                cold(OLD,before);
            }
            page=target;header=good;
            exchange(live,"updated",NEXT,1);
            cold(NEXT,target);
            exchange(live,"current",NEXT,0);
            header=oldHeader;
            exchange(live,"current",NEXT,0);
            cold(NEXT,target);
            Path cache=folder.resolve("game-beta.bin");
            try(RandomAccessFile f=new RandomAccessFile(cache.toFile(),"rw")){
                f.setLength(f.length()-1);
            }
            cold(installed,null);
            System.out.println("PASS Android "+scenario+" -> "+NEXT+"; full signed update, offline reload, downgrade and damaged cache rejected"+(cached?", bad signature, truncation and altered bytes rejected":""));
        }
    }
}

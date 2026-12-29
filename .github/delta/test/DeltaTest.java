package pl.akrobacjum.yatd.preview;

import java.io.*;
import java.util.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.math.BigInteger;
import java.security.*;
import java.security.spec.RSAPublicKeySpec;

public class DeltaTest {
    static void ok(boolean b){if(!b)throw new AssertionError();}
    public static void main(String[] args) throws Exception {
        Path prev=Paths.get(args[0]), next=Paths.get(args[1]), file=Paths.get(args[2]);
        byte[] base=Files.readAllBytes(prev.resolve("game.dat")),head=Files.readAllBytes(next.resolve("update.txt")),
               target=Files.readAllBytes(next.resolve("game.dat")),patch=Files.readAllBytes(file);
        String url="https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/delta/"+file.getParent().getFileName()+"/"+file.getFileName();
        String app="pl.akrobacjum.yatd.preview.qa1354";
        String v=new String(Files.readAllBytes(prev.resolve("update.txt")),StandardCharsets.US_ASCII).split("version=")[1].split("\n")[0];
        PublicKey key=KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(
                    new BigInteger(1,Base64.getDecoder().decode(args[3])),BigInteger.valueOf(65537)));
        for(String mode:new String[]{"bundle","cache","wrongBase","badHeader","corrupt","truncated","trailing","offline","bounds","missing","wrongSource"}){
            Path dir=Files.createTempDirectory("gh-test");
            boolean cached=mode.equals("cache")||mode.equals("offline");
            Path cache=dir.resolve("game-beta.bin");
            if(cached)try(DataOutputStream out=new DataOutputStream(Files.newOutputStream(cache))){
                byte[] h=Files.readAllBytes(prev.resolve("update.txt"));out.writeInt(h.length);out.write(h);out.write(base);
            }
            int[] calls={0,0};
            MobileUpdate.Download net=(addr,n)->{
                if(n==0){byte[] h=head.clone();if(mode.equals("badHeader"))h[h.length-9]^=1;return h;}
                calls[1]++;ok(addr.endsWith("/mobile/game.dat")&&n==target.length);
                if(mode.equals("offline"))throw new IOException();
                return target;
            };
            MobileUpdate.PatchSource server=addr->{
                ok(addr.equals(url));calls[0]++;
                if(mode.equals("missing"))throw new IOException();
                if(mode.equals("truncated"))return new ByteArrayInputStream(patch,0,patch.length-1);
                if(mode.equals("trailing"))return new ByteArrayInputStream(Arrays.copyOf(patch,patch.length+1));
                if(mode.equals("wrongBase"))base[0]^=1;
                byte[] d=patch.clone();
                if(mode.equals("wrongSource"))d[16]^=1;
                if(mode.equals("corrupt")||mode.equals("offline"))d[d.length/2]^=1;
                if(mode.equals("bounds"))Arrays.fill(d,80,84,(byte)127);
                return new ByteArrayInputStream(d);
            };
            MobileUpdate.Packaged bundled=()->new ByteArrayInputStream(base);
            MobileUpdate updater=new MobileUpdate(dir.toFile(),key,app,cached?"0.0.0":v,net,bundled,server);
            if(cached)ok(Arrays.equals(base,updater.openCached()));
            MobileUpdate.Result result=updater.checkForUpdate();
            if(mode.equals("wrongBase"))base[0]^=1;
            MobileUpdate cold=new MobileUpdate(dir.toFile(),key,app,"0.0.0",net,null);
            if(mode.equals("badHeader"))ok(result.state.equals("invalid")&&calls[0]+calls[1]==0&&!Files.exists(cache));
            else if(mode.equals("offline"))ok(result.state.equals("offline")&&Arrays.equals(base,cold.openCached()));
            else {
                ok(result.state.equals("updated")&&Arrays.equals(target,result.page)&&Arrays.equals(target,cold.openCached()));
                ok(calls[0]==1 && calls[1]==((mode.equals("cache")||mode.equals("bundle"))?0:1));
            }
            Files.deleteIfExists(cache);Files.delete(dir);System.out.println("Android OK "+mode);
        }
    }
}

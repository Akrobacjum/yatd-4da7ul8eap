using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Security.Cryptography;

static class DeltaTests {
    static void OK(bool value){if(!value)throw new Exception("Test failed");}
    static byte[] Desk(byte[] bytes)=>Encoding.UTF8.GetBytes(Encoding.UTF8.GetString(bytes)
        .Replace("window.YD.androidReports=true;","window.YD.desktopReports=true;"));
    static void Main(string[] args) {
        byte[] Read(int i,string file)=>File.ReadAllBytes(Path.Combine(args[i],file));
        var old=Read(0,"game.dat");var next=Read(1,"game.dat");var header=Read(1,"update.txt");
        var oldHead=Read(0,"update.txt");var patch=File.ReadAllBytes(args[2]);
        var oldVersion=Encoding.ASCII.GetString(oldHead).Split("version=")[1].Split('\n')[0];
        string Hash(byte[] bytes)=>Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
        string url=GameUpdate.Site+"delta/"+Hash(next)+"/"+Hash(old)+".bin";
        byte[] expected=Desk(next);
        foreach (var mode in new[]{"bundle","cache","badHeader","wrongSource","corrupt","truncated","trailing","offline","bounds","missing","cancel"}) {
            string dir=Directory.CreateTempSubdirectory("gh-test").FullName;
            try {
                string bundled=Path.Combine(dir,"game.html"),cache=Path.Combine(dir,"beta.bin");
                bool cached=mode=="cache"||mode=="offline"||mode=="cancel";
                if(cached) {
                    using var writer=new BinaryWriter(File.Create(cache));
                    writer.Write(oldHead.Length);writer.Write(oldHead);writer.Write(old);
                } else File.WriteAllBytes(bundled,Desk(old));
                int full=0,partial=0;
                using var cancel=new CancellationTokenSource();
                byte[] Get(string address,int size,Action<int> progress,CancellationToken token){
                    if(size==0){
                        var h=header.ToArray();if(mode=="badHeader")h[^9]^=1;return h;
                    }
                    OK(size==next.Length && address==GameUpdate.Site+"game.dat");full++;
                    if(mode=="offline")throw new IOException();
                    return next;
                }
                byte[] Delta(string address,CancellationToken t,Func<Stream,byte[]> consume){
                    OK(url==address);partial++;
                    if(mode=="missing")throw new IOException();
                    var d=patch.ToArray();
                    if(mode=="wrongSource")d[16]^=1;
                    if(mode=="truncated")Array.Resize(ref d,d.Length-1);
                    if(mode=="trailing")Array.Resize(ref d,d.Length+1);
                    if(mode=="corrupt"||mode=="offline")d[d.Length/2]^=1;
                    if(mode=="bounds")Array.Fill(d,(byte)127,80,4);
                    if(mode=="cancel")cancel.Cancel();
                    return consume(new MemoryStream(d));
                }
                var client=new GameUpdate(dir,cached?"0.0.0":oldVersion,Get,cached?null:bundled,Delta);
                var local=client.Local();
                var result=client.Check(local,(s,v,i,n)=>{},cancel.Token);
                var cold=new GameUpdate(dir,"0.0.0").Local();
                if(mode=="badHeader")OK(result.State=="invalid"&&partial+full==0&&!File.Exists(cache));
                else if(mode=="offline"||mode=="cancel")OK(result.State==(mode=="cancel"?"timeout":"offline")&&
                    cold.Page.SequenceEqual(local.Page)&&full==(mode=="cancel"?0:1));
                else {
                    OK(result.State=="updated"&&result.Page.SequenceEqual(expected)&&cold.Page.SequenceEqual(expected));
                    OK(partial==1 && full==(mode=="cache"||mode=="bundle"?0:1));
                    using var reader=new BinaryReader(File.OpenRead(cache));
                    OK(reader.ReadBytes(reader.ReadInt32()).SequenceEqual(header)&&reader.ReadBytes(next.Length).SequenceEqual(next));
                }
                Console.WriteLine("Windows OK "+mode);
            } finally {Directory.Delete(dir,true);}
        }
    }
}

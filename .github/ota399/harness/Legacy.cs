using System;
using System.IO;
using System.Text;
using System.Threading;

static class Legacy {
    const string Site="https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/";
    const string Old="0.39.8", Next="0.39.9", Initial="0.36.0";
    static string folder, installed, packaged;
    static byte[] header,page;
    static int gets;
    static void Expect(bool ok,string label) { if (!ok) throw new Exception(label); }

    static GameUpdate Open() {
        GameUpdate.Transport transport=(url,size,progress,token)=>{
            if(size==0){
                Expect(url==Site+"update.txt","wrong manifest URL");
                return header;
            }
            Expect(url==Site+"game.dat" && size>0 && size<=33554432,"wrong page request");
            gets++;
            return page;
        };
        return new GameUpdate(folder,installed,transport /*PACKAGED*/);
    }
    static byte[] Desktop(byte[] data) {
        const string Android="window.YD.androidReports=true;", Windows="window.YD.desktopReports=true;";
        var output=(byte[])data.Clone();
        var search=Encoding.ASCII.GetBytes(Android);
        int start=output.AsSpan().IndexOf(search);
        Expect(start>=0 && output.AsSpan().LastIndexOf(search)==start,"expected one Android flag");
        Encoding.ASCII.GetBytes(Windows).CopyTo(output,start);
        return output;
    }
    static GameUpdate.Game Exchange(GameUpdate client,GameUpdate.Game local,string state,string name,int downloads) {
        gets=0;
        var result=client.Check(local,(s,v,i,n)=>{},CancellationToken.None);
        Expect(result.State==state && result.Name==name,
            "wanted "+state+" "+name+" but got "+result.State+" "+result.Name);
        Expect(gets==downloads,"unexpected page requests");
        if(state=="updated") Expect(result.Page.AsSpan().SequenceEqual(Desktop(page)),"Windows substitution");
        else Expect(result.Page==local.Page,"unverified page was used");
        return result;
    }
    static void Cold(string name,byte[] content) {
        var local=Open().Local();
        Expect(local.Name==name && local.State==(content==null?"bundled":"cached"),"cold start "+name);
        Expect(content==null?local.Page==null:local.Page.AsSpan().SequenceEqual(Desktop(content)),"offline bytes");
    }
    static byte[] Flip(byte[] data,int at) {
        var copy=(byte[])data.Clone();
        copy[at]^=1;
        return copy;
    }
    static void Main(string[] args) {
        byte[] before=File.ReadAllBytes("old/mobile/game.dat"), oldHeader=File.ReadAllBytes("old/mobile/update.txt");
        byte[] target=File.ReadAllBytes("mobile/game.dat"), good=File.ReadAllBytes("mobile/update.txt");
        var windows=Path.Combine(args[0],"windows.html");
        File.WriteAllBytes(windows,Desktop(before));
        foreach(string scenario in new[]{Initial,Old,"cached"}) {
            bool cached=scenario=="cached";
            installed=cached?Initial:scenario;
            packaged=installed==Old?windows:null;
            folder=Directory.CreateDirectory(Path.Combine(args[0],scenario)).FullName;
            if(cached){
                page=before;header=oldHeader;
                var seed=Open();
                Exchange(seed,seed.Local(),"updated",Old,1);
            }
            var live=Open();
            string from=cached?Old:installed;
            var local=live.Local();
            Expect(local.Name==from && local.State==(cached?"cached":"bundled"),"prior version");
            if(cached){
                header=Flip(good,good.Length-30);page=target;
                Exchange(live,local,"invalid",from,0);
                header=good;page=target[..^1];
                Exchange(live,local,"invalid",from,1);
                page=Flip(target,target.Length/2);
                Exchange(live,local,"invalid",from,1);
                Cold(Old,before);
            }
            page=target;header=good;
            local=Exchange(live,local,"updated",Next,1);
            Cold(Next,target);
            Exchange(live,local,"current",Next,0);
            header=oldHeader;
            Exchange(live,local,"older",Next,0);
            Cold(Next,target);
            using (var file=File.OpenWrite(Path.Combine(folder,"beta.bin"))) file.SetLength(file.Length-1);
            Cold(installed,null);
            Console.WriteLine("PASS Windows "+scenario+" -> "+Next+"; full signed update, byte-exact platform substitution, offline reload, downgrade and damaged cache rejected"+(cached?", bad signature, truncation and altered bytes rejected":""));
        }
    }
}

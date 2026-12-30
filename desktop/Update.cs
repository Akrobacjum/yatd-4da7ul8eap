using System;
using System.Globalization;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

// Transport and verification are entirely outside WebView2. Both launchers use
// the same signed preview release. A session pins one immutable game document.
internal sealed class GameUpdate
{
    internal const string Site = "https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/v2/";
    const int HeaderLimit = 4096, PageLimit = 80 * 1024 * 1024;
    const string Prefix = "YATD-MOBILE-1\npackage=pl.akrobacjum.yatd.preview.qa1354\nchannel=preview-1\n";
    const string Modulus = "rPBfCfrC8DPjJuOLCeX1sEyA4B3Il/pT7IW5mUK5ZEVJj4UI/1DaG0g1Jr2yjY1RAjFFrK4wS8fQyy+Xg/GDnxEVqFSRrbp+c7nAlSOc8pGpCH9VKMhBjcaQQep1baZx6rS5f9TTwB4vcN3/gaGhk80S8FQeWKUUqSr7iW7x6l9TkGDMxBOrQ4A8Jb8Idc3mLTIiThiDFmWmIPwkZaHSeXDUq3MYB8l8rifGMZiPvMZmg32h0PPKnLzUDDf3NI299eUEEf5WGqNu+usDJZ/CKV5qpqo5Ri7Wvlg9o2Y4YY+uvFswinBtM9xpUAtG1jqGjfx22LVXBwjM5rL5z33yFoJoPtTU6BMuUMGjs2ljiA2sLh19HwjX9Keu6KZjdJVdHmhNDDk8HdI1+/dFVMgS3LLSjek6qw3SCpn9hZNX5TYA7obiS5Y/y0C4RuWVPkdy+0g8RUzTwGLJEnZjNcikzSz4w1o7UJDEJ4Jg+jDpoyxWCHFSmhhKaYzhlrJmSyjf";
    const string Exponent = "AQAB";
    const string Part = @"(?:0|[1-9][0-9]{0,2})";
    const string Number = Part + @"\." + Part + @"\." + Part;
    const string Android = "window.YD.androidReports=true;";
    const string Windows = "window.YD.desktopReports=true;";
    static readonly Regex Fields = new Regex(@"\Aversion=(" + Number +
        @")\nsize=([1-9][0-9]{0,7})\nsha256=([a-f0-9]{64})\nsignature=([A-Za-z0-9+/]+={0,2})\n\z",
        RegexOptions.CultureInvariant);

    internal sealed class Game
    {
        internal readonly string Name, State;
        internal readonly byte[] Page; // null selects the packaged Windows file
        internal readonly string Digest; // of the signed page; null if unknown
        internal Game(string name, byte[] page, string state, string digest = null)
        { Name = name; Page = page; State = state; Digest = digest; }
        internal Game As(string state) => new Game(Name, Page, state, Digest);
    }

    // The last release of the old numbering. It may still be on the channel (or
    // in a web cache) when a 0.36.0 program starts, and is no update for it.
    const string Retired = "1.36.0";

    sealed class Release
    {
        internal Version Number => Name == Retired ? new Version(0, 0, 0) : new Version(Name);
        internal string Name, Digest;
        internal int Size;
    }

    const int PatchLimit = 40 * 1024 * 1024;
    internal delegate byte[] PatchSource(string url, CancellationToken token, Func<Stream,byte[]> consume);
    readonly PatchSource patches;
    readonly string packagedFile;

    static byte[] FetchPatch(string url, CancellationToken token, Func<Stream,byte[]> consume)
    {
        if (!url.StartsWith(Site,StringComparison.Ordinal) ||
            !Regex.IsMatch(url.Substring(Site.Length), @"\Adelta/[0-9a-f]{64}/[0-9a-f]{64}\.bin\z"))
            throw new InvalidDataException();
        var req=(HttpWebRequest)WebRequest.Create(url);
        req.AllowAutoRedirect=false;
        req.AutomaticDecompression=DecompressionMethods.None;
        req.Headers[HttpRequestHeader.AcceptEncoding]="identity";
        req.Headers[HttpRequestHeader.CacheControl]="no-cache";
        req.Timeout=req.ReadWriteTimeout=8000;
        using (token.Register(req.Abort))
        using (var response=(HttpWebResponse)req.GetResponse())
        using (var input=response.GetResponseStream())
        {
            if (response.StatusCode!=HttpStatusCode.OK || response.ContentLength>PatchLimit)
                throw new InvalidDataException();
            return consume(input);
        }
    }

    static int ReadInt(Stream s)
    {
        int a=s.ReadByte(), b=s.ReadByte(), c=s.ReadByte(), d=s.ReadByte();
        if ((a|b|c|d)<0) throw new EndOfStreamException();
        return unchecked(a<<24 | b<<16 | c<<8 | d);
    }

    static void Exact(Stream src, byte[] result, int p, int n, CancellationToken token)
    {
        while (n>0) {
            token.ThrowIfCancellationRequested();
            int got=src.Read(result,p,Math.Min(65536,n));
            if (got==0) throw new EndOfStreamException();
            n-=got; p+=got;
        }
    }

    static string ReadId(Stream input, CancellationToken token)
    {
        var id=new byte[32]; Exact(input,id,0,32,token);
        return BitConverter.ToString(id).Replace("-","").ToLowerInvariant();
    }

    // Only the in-memory copy of the bundled document is normalized. For
    // updates use the unmodified signed Android bytes in beta.bin.
    Stream BaseStream(Game local)
    {
        if (local.Page==null) return new MemoryStream(CanonicalPackage(packagedFile),false);
        var file=File.OpenRead(cache);
        try {
            int n;
            using (var reader=new BinaryReader(file,Encoding.ASCII,true)) n=reader.ReadInt32();
            if (n<1 || n>HeaderLimit) throw new InvalidDataException();
            file.Position+=n;
            return file;
        } catch {file.Dispose(); throw;}
    }

    byte[] TryPatch(Game local,Release release,CancellationToken token)
    {
        if (patches==null) return null;
        string from=local.Page==null?bundledDigest.Value:local.Digest;
        if (from==null || from==release.Digest) return null;
        try {
            return patches(Site+"delta/"+release.Digest+"/"+from+".bin",token,stream=>{
                using (var input=new BufferedStream(stream,65536))
                using (var source=BaseStream(local))
                {
                    if (ReadInt(input)!=0x47485531) return null;
                    int old=ReadInt(input),size=ReadInt(input),count=ReadInt(input);
                    if (old<1 || old>PageLimit || old!=source.Length-source.Position ||
                        size!=release.Size || count<=0 || count>65536 ||
                        ReadId(input,token)!=from || ReadId(input,token)!=release.Digest) return null;
                    byte[] output=new byte[size], scratch=new byte[49152];
                    var chars=new char[65536];
                    int p=0, cursor=0, spent=80;
                    for (int i=0;i<count;i++) {
                        token.ThrowIfCancellationRequested();
                        int op=ReadInt(input); spent+=4;
                        if (op>0) {
                            int at=ReadInt(input); spent+=4;
                            if (at<cursor || at>old-op || op>size-p) return null;
                            source.Position+=at-cursor;
                            Exact(source,output,p,op,token); cursor=at+op;p+=op;
                        } else {
                            if (op==int.MinValue) return null;
                            int len=op==0?ReadInt(input):-op;
                            if (len<=0 || len>size-p || (op==0 && (len<256 || len%4!=0))) return null;
                            spent+=op==0?4+len/4*3:len;
                            if (spent>PatchLimit) return null;
                            while (len>0) {
                                int n=Math.Min(len,65536);
                                if (op<0) Exact(input,output,p,n,token);
                                else {
                                    Exact(input,scratch,0,n/4*3,token);
                                    if (Convert.ToBase64CharArray(scratch,0,n/4*3,chars,0)!=n) return null;
                                    Encoding.ASCII.GetBytes(chars,0,n,output,p);
                                }
                                p+=n;len-=n;
                            }
                        }
                    }
                    return spent<=PatchLimit && p==size && input.ReadByte()==-1 &&
                           Hash(output)==release.Digest ? output : null;
                }
            });
        }
        catch (Exception e) when (Expected(e) || e is WebException) {
            token.ThrowIfCancellationRequested(); return null;
        }
    }

    readonly string folder, cache, bundled;
    internal delegate byte[] Transport(string url, int size, Action<int> progress, CancellationToken token);
    readonly Transport download;
    readonly Lazy<string> bundledDigest;

    internal GameUpdate(string directory, string bundledVersion, string packagedPage = null)
        : this(directory, bundledVersion, Fetch, packagedPage, FetchPatch) {}
    internal GameUpdate(string directory, string bundledVersion, Transport transport, string packagedPage = null, PatchSource patches = null)
    {
        this.patches=patches; packagedFile=packagedPage;
        bundledDigest = new Lazy<string>(() => PackagedDigest(packagedPage));
        folder = directory;
        // Releases up to 1.36.0 used higher numbers than 0.36.0. A game they
        // downloaded would always win, so the new series keeps its own file.
        cache = Path.Combine(folder, "beta.bin");
        try { File.Delete(Path.Combine(folder, "preview-1.bin")); } catch (Exception e) when (Expected(e)) { }
        bundled = bundledVersion;
        download = transport;
    }

    static Release Verify(byte[] header)
    {
        if (header.Length > HeaderLimit) throw new InvalidDataException();
        foreach (byte value in header) if (value > 127) throw new InvalidDataException();
        string text = Encoding.ASCII.GetString(header);
        if (!text.StartsWith(Prefix, StringComparison.Ordinal)) throw new InvalidDataException();
        Match m = Fields.Match(text.Substring(Prefix.Length));
        if (!m.Success) throw new InvalidDataException();
        int size = int.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture);
        if (size > PageLimit) throw new InvalidDataException();
        byte[] sig = Convert.FromBase64String(m.Groups[4].Value);
        using (var rsa = RSA.Create())
        {
            rsa.ImportParameters(new RSAParameters {
                Modulus = Convert.FromBase64String(Modulus), Exponent = Convert.FromBase64String(Exponent)
            });
            if (!rsa.VerifyData(header, 0, text.IndexOf("signature=", StringComparison.Ordinal), sig,
                HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1)) throw new InvalidDataException();
        }
        return new Release { Name=m.Groups[1].Value, Digest=m.Groups[3].Value, Size=size };
    }

    static string Hash(byte[] page)
    {
        using (var sha = SHA256.Create())
            return BitConverter.ToString(sha.ComputeHash(page)).Replace("-", "").ToLowerInvariant();
    }

    // The packaged page differs from the signed one only by the platform
    // switch, so undo it to compare the two. Null means "cannot tell".
    static byte[] CanonicalPackage(string file)
    {
        if (new FileInfo(file).Length>PageLimit) throw new InvalidDataException();
        byte[] data=File.ReadAllBytes(file), flag=Encoding.ASCII.GetBytes(Windows);
        // Keep strict UTF-8 validation without retaining a UTF-16 document.
        new UTF8Encoding(false,true).GetCharCount(data);
        int start=-1;
        for (int i=0;i<=data.Length-flag.Length;i++)
            if (data[i]==flag[0]) {
                int j=1; while (j<flag.Length && data[i+j]==flag[j]) j++;
                if (j==flag.Length) {
                    if (start>=0) throw new InvalidDataException();
                    start=i;
                }
            }
        if (start<0 || Android.Length!=flag.Length) throw new InvalidDataException();
        Encoding.ASCII.GetBytes(Android).CopyTo(data,start);
        return data;
    }

    static string PackagedDigest(string file)
    {
        if (file == null) return null;
        try { return Hash(CanonicalPackage(file)); }
        catch (Exception e) when (Expected(e)) { return null; }
    }

    // Test packages carry the number of the release they lead to. With equal
    // numbers the signed release wins whenever its content is different.
    static bool Replaces(Release release, string name, Func<string> digest)
    {
        int cmp = release.Number.CompareTo(new Version(name));
        if (cmp != 0) return cmp > 0;
        string known = digest();
        return known != null && known != release.Digest;
    }

    // Hash the original file before changing the one platform switch. Leave the
    // stored bytes untouched so every offline launch can verify the signature.
    static byte[] DesktopPage(Release release, byte[] page)
    {
        if (page.Length != release.Size) throw new InvalidDataException();
        if (Hash(page) != release.Digest) throw new InvalidDataException();
        var utf8 = new UTF8Encoding(false, true);
        string html = utf8.GetString(page);
        int start = html.IndexOf(Android, StringComparison.Ordinal);
        if (start < 0 || html.LastIndexOf(Android,StringComparison.Ordinal) != start || html.Contains(Windows)
            || !html.Contains("release:'" + release.Name + "'")
            || !html.Contains("PREVIEW   /   " + release.Name + "'")
            || !html.Contains("window.ydArchiveHTML = async function(version)"))
            throw new InvalidDataException();
        return utf8.GetBytes(html.Replace(Android, Windows));
    }

    internal Game Local()
    {
        try
        {
            using (var r = new BinaryReader(new FileStream(cache, FileMode.Open, FileAccess.Read, FileShare.Read)))
            {
                int n = r.ReadInt32();
                if (n <= 0 || n > HeaderLimit) throw new InvalidDataException();
                var release = Verify(r.ReadBytes(n));
                if (Replaces(release, bundled, () => bundledDigest.Value) &&
                    r.BaseStream.Length == 4L + n + release.Size)
                    return new Game(release.Name, DesktopPage(release, r.ReadBytes(release.Size)), "cached", release.Digest);
            }
        }
        catch (Exception e) when (Expected(e)) { }
        return new Game(bundled, null, "bundled");
    }

    static bool Expected(Exception e) => e is IOException || e is UnauthorizedAccessException ||
        e is InvalidDataException || e is FormatException || e is CryptographicException ||
        e is ArgumentException || e is System.Security.SecurityException || e is NotSupportedException;

    void Save(byte[] header, byte[] page, CancellationToken token)
    {
        Directory.CreateDirectory(folder);
        string temp = Path.Combine(folder, Guid.NewGuid().ToString("N") + ".tmp");
        try
        {
            using (var f = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            using (var writer = new BinaryWriter(f))
            {
                writer.Write(header.Length); writer.Write(header); writer.Write(page);
                writer.Flush(); f.Flush(true);
            }
            token.ThrowIfCancellationRequested();
            if (File.Exists(cache)) File.Replace(temp, cache, null);
            else File.Move(temp, cache);
        }
        finally { try { File.Delete(temp); } catch (Exception e) when (Expected(e)) { } }
    }

    internal Game Check(Game local, Action<string,string,int,int> progress, CancellationToken token)
    {
        string stage = "offline";
        try
        {
            token.ThrowIfCancellationRequested();
            byte[] header = download(Site + "update.txt", 0, null, token);
            stage = "invalid";
            var release = Verify(header);
            if (!Replaces(release, local.Name, () => local.Page == null ? bundledDigest.Value : local.Digest))
                return local.As(release.Number == new Version(local.Name) ? "current" : "older");
            token.ThrowIfCancellationRequested();
            progress("downloading", release.Name, 0, release.Size);
            stage = "offline";
            byte[] page = TryPatch(local,release,token);
            token.ThrowIfCancellationRequested();
            if (page == null) page = download(Site + "game.dat", release.Size,
                n => progress("downloading",release.Name,n,release.Size),token);
            token.ThrowIfCancellationRequested();
            progress("verifying",release.Name,release.Size,release.Size);
            stage = "invalid";
            byte[] windows = DesktopPage(release, page);
            token.ThrowIfCancellationRequested();
            stage = "storage";
            Save(header, page, token);
            return new Game(release.Name, windows, "updated", release.Digest);
        }
        catch (OperationCanceledException e) { Note("timeout", e); return local.As("timeout"); }
        catch (WebException e) { Note(e.Status.ToString(), e); return local.As(e.Status == WebExceptionStatus.Timeout || token.IsCancellationRequested ? "timeout" : "offline"); }
        catch (InvalidDataException e) { Note("invalid", e); return local.As("invalid"); }
        catch (Exception e) when (Expected(e)) { Note(stage, e); return local.As(stage); }
    }

    // Only on this computer: the reason of the last failed check, so that a
    // tester can send one small file instead of guessing.
    void Note(string kind, Exception error)
    {
        try
        {
            Directory.CreateDirectory(folder);
            var text = new StringBuilder();
            text.AppendLine(DateTime.UtcNow.ToString("u", CultureInfo.InvariantCulture)).AppendLine(kind);
            for (var e = error; e != null; e = e.InnerException)
                text.AppendLine(e.GetType().Name + ": " + e.Message);
            File.WriteAllText(Path.Combine(folder, "last-error.txt"), text.ToString());
        }
        catch (Exception e) when (Expected(e)) { }
    }

    // Fixed HTTPS endpoints, no cookies, credentials, redirects or URLs supplied
    // by the manifest. An outer deadline also bounds DNS/proxy discovery.
    internal static byte[] Fetch(string url, int size, Action<int> progress, CancellationToken token)
    {
        if (size < 0 || size > PageLimit || url != Site + (size == 0 ? "update.txt" : "game.dat"))
            throw new InvalidDataException();
        // Zero means that Windows picks the protocol. Any explicit list must hold TLS 1.2.
        if (ServicePointManager.SecurityProtocol != 0)
            ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
        var request = (HttpWebRequest)WebRequest.Create(url);
        request.UserAgent = "Gloomheart-Windows";
        request.AllowAutoRedirect = false;
        request.AutomaticDecompression = DecompressionMethods.None;
        request.Headers[HttpRequestHeader.AcceptEncoding] = "identity";
        request.Headers[HttpRequestHeader.CacheControl] = "no-cache";
        request.Timeout = size == 0 ? 10000 : 15000;
        request.ReadWriteTimeout = request.Timeout;
        using (token.Register(request.Abort))
        using (var response = (HttpWebResponse)request.GetResponse())
        {
            if (response.StatusCode != HttpStatusCode.OK) throw new IOException("Unexpected HTTP status");
            if (size == 0 ? response.ContentLength > HeaderLimit :
                (response.ContentLength >= 0 && response.ContentLength != size)) throw new InvalidDataException();
            using (var input = response.GetResponseStream())
            {
                var data = new byte[size == 0 ? HeaderLimit : size];
                int n = 0, percent = 0;
                while (n < data.Length)
                {
                    token.ThrowIfCancellationRequested();
                    int more = input.Read(data,n,Math.Min(65536,data.Length-n));
                    if (more == 0) break;
                    n += more;
                    if (size != 0 && n * 100L / size > percent)
                    { percent = (int)(n * 100L / size); progress(n); }
                }
                if ((size > 0 && n != size) || input.ReadByte() != -1) throw new InvalidDataException();
                if (n != data.Length) Array.Resize(ref data,n);
                return data;
            }
        }
    }
}

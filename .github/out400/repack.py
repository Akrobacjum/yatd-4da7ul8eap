"""Re-encode one gzip member. Explicit gzip decoding ensures unchanged content."""
import ctypes as c
import gzip
import sys
lib=c.CDLL('libdeflate.so.0')
v=c.c_void_p
n=c.c_size_t
def spec(name,result,*args):
    f=getattr(lib,'libdeflate_'+name)
    f.argtypes=args
    f.restype=result
    return f
alloc=spec('alloc_compressor',v,c.c_int)
release=spec('free_compressor',None,v)
bound=spec('gzip_compress_bound',n,v,n)
compress=spec('gzip_compress',n,v,v,n,v,n)
def gzip12(data):
    ctx=alloc(12)
    if not ctx:
        raise MemoryError('Unable to allocate gzip context')
    try:
        cap=bound(ctx,len(data))
        buf=c.create_string_buffer(cap)
        size=compress(ctx,data,len(data),buf,cap)
        if not size:
            raise RuntimeError('gzip compression failed')
        return buf[:size]
    finally:
        release(ctx)
if __name__=='__main__':
    source=sys.stdin.buffer.read()
    data=gzip.decompress(source)
    result=gzip12(data)
    if gzip.decompress(result)!=data:
        raise ValueError('recompression did not round-trip')
    sys.stdout.buffer.write(result if len(result)<len(source) else source)

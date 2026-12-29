"""Regression with two genuine signed mobile/ directories. No live checks."""
import tempfile,sys,subprocess,re,shutil
from pathlib import Path
here=Path(__file__).resolve().parent
root=here.parents[2]
old,new=[Path(x).resolve() for x in sys.argv[1:]]
def run(*a):subprocess.run(list(map(str,a)),check=True,cwd=root)
with tempfile.TemporaryDirectory() as work:
    tmp=Path(work)
    run('node',here.parent/'make.cjs','mobile',old/'game.dat',new/'game.dat',tmp/'delta')
    patch,=(tmp/'delta').glob('*/*.bin')
    src=root/'android/src/pl/akrobacjum/yatd/preview'
    compiler=['javac'] if shutil.which('javac') else ['java','-m','jdk.compiler/com.sun.tools.javac.Main']
    run(*compiler,'-source','8','-target','8','-d',tmp,
        *(src/(s+'.java') for s in ('MobileUpdate','TitleUpdates','TitlePage','NetworkPolicy')),
        *sorted((root/'android/tests').glob('*.java')),here/'DeltaTest.java')
    def test(name,*args):run('java','-Xmx768m','-cp',tmp,'pl.akrobacjum.yatd.preview.'+name,*args)
    for name in ('MobileUpdateTest','TitleUpdatesTest','NetworkPolicyTest'):test(name)
    pub=re.search('const string Modulus = "([^"]+)"',(root/'desktop/Update.cs').read_text()).group(1)
    test('DeltaTest',old,new,patch,pub)
    run('dotnet','run','--project',root/'desktop/tests','--',new,old)
    run('dotnet','run','--project',here/'Delta.csproj','--',old,new,patch)

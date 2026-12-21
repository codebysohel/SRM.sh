"""Static Pages build. Never write to the destination snapshot."""
from pathlib import Path
import re, shutil, tempfile
ROOT = Path(__file__).resolve().parent
out = ROOT / 'dist'
assert (ROOT/'game/ai/mini.onnx').stat().st_size == 22972370
assert (ROOT/'game/ai/ort-wasm-simd-threaded.wasm').read_bytes()[:4] == b'\0asm'
def build():
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        target = Path(tmp)/'www'
        shutil.copytree(ROOT/'game',target)
        public = target/'portfolio'
        shutil.copytree(ROOT/'destination',public)
        for f in public.rglob('*'):
            if f.is_symlink() or (f.is_file() and f.suffix.lower() not in ('.html','.svg','.png','.jpg','.webp','.pdf','.woff2','.js','.css')):
                raise ValueError(f'Unexpected public file {f}')
            if f.suffix != '.html': continue
            depth = len(f.relative_to(public).parts)-1
            prefix = '../'*depth or './'
            content = f.read_text(encoding='utf8')
            # Avoid adding a base tag, which would change fragment links.
            content = re.sub(r"""(\b(?:src|href)=["'])/(?!/)""",lambda m:m[1]+prefix,content)
            f.write_text(content,encoding='utf8')
        shutil.copyfile(ROOT/'website-license.md',target/'website-license.md')
        (target/'.nojekyll').touch()
        if out.is_symlink() or out.resolve().parent!=ROOT:raise ValueError('Unexpected output location')
        if out.exists():
            if not (out/'.nojekyll').exists():raise ValueError('Not a generated dist directory')
            shutil.rmtree(out)
        target.rename(out)
    print('Built SRM.sh and',len(list(public_path for public_path in (out/'portfolio').rglob('*.html'))),'HTML files including aliases.')
if __name__=='__main__':build()

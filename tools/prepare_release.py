"""Generate an indexable release in a separate folder; does not deploy.
Usage: python tools/prepare_release.py https://your-approved-domain.example ./release
"""
import sys, shutil, re
from pathlib import Path
from urllib.parse import urlsplit
from xml.sax.saxutils import escape
source=Path(__file__).resolve().parents[1]
if len(sys.argv)!=3: raise SystemExit(__doc__)
domain=sys.argv[1].rstrip('/')
u=urlsplit(domain)
if u.scheme!='https' or not u.netloc or u.path or u.query or u.fragment: raise SystemExit('Supply an HTTPS domain without path/query.')
dest=Path(sys.argv[2]).resolve()
if dest.exists(): raise SystemExit('Choose a nonexistent output folder.')
shutil.copytree(source,dest,ignore=shutil.ignore_patterns('.git','tools','README.md'))
urls=[]
for f in sorted(dest.rglob('index.html')):
 path=f.parent.relative_to(dest).as_posix()
 loc=domain+'/' + (path+'/' if path!='.' else '')
 urls.append(loc)
 h=f.read_text()
 h=h.replace('<meta name="robots" content="noindex,follow">','<meta name="robots" content="index,follow"><link rel="canonical" href="'+escape(loc)+'"><meta property="og:url" content="'+escape(loc)+'"><meta property="og:image" content="'+escape(domain+'/assets/conversacion-960.webp')+'">')
 f.write_text(h)
(dest/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+escape(v)+'</loc></url>\n' for v in urls)+'</urlset>\n')
(dest/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n')
print(f'Created {len(urls)} indexable pages in {dest}; no deployment performed.')

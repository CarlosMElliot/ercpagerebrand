#!/usr/bin/env python3
"""Prepare an isolated deployment copy; never writes to the preview source."""
import argparse, re, shutil
from pathlib import Path
from urllib.parse import urlparse
from xml.etree.ElementTree import Element, SubElement, ElementTree, register_namespace

parser=argparse.ArgumentParser()
parser.add_argument('--output', required=True, type=Path)
parser.add_argument('--domain', default='https://ercacademynic.com')
parser.add_argument('--legacy-origin', help='Verified HTTPS host serving original /articulos/ and /proyectos/ if not migrated.')
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
if (root/'sitemap.xml').exists():
    parser.error('Production metadata is already committed; deploy this branch directly.')
out=args.output.resolve()
domain=args.domain.rstrip('/')
def https_origin(url):
    u=urlparse(url);return u.scheme=='https' and bool(u.netloc) and u.path in ('','/') and not u.query and not u.fragment
if not https_origin(domain):parser.error('Use a verified HTTPS production origin.')
if out==root or root in out.parents or out in root.parents or out.exists():parser.error('Output must be a new directory outside the repository.')
legacy=[p for p in ('articulos','proyectos') if not (root/p/'index.html').exists()]
if legacy and (not args.legacy_origin or not https_origin(args.legacy_origin) or urlparse(args.legacy_origin).netloc==urlparse(domain).netloc):
    parser.error('Migrate the legacy resources or supply a verified separate HTTPS legacy origin before building production.')
if not (root/'assets').is_dir():parser.error('Run from a complete repository checkout including assets.')
out.mkdir(parents=True)
for p in root.iterdir():
    if p.name.startswith('.') or p.name in ('scripts','launch','README.md'):continue
    if p.is_dir():shutil.copytree(p,out/p.name)
    else:shutil.copy2(p,out/p.name)
ns='http://www.sitemaps.org/schemas/sitemap/0.9';register_namespace('',ns);urlset=Element('{'+ns+'}urlset')
for p in sorted(out.rglob('index.html')):
    route=p.parent.relative_to(out).as_posix()
    url=domain+('/' if route=='.' else '/'+route+'/')
    s=p.read_text()
    s=re.sub(r'<meta name="robots" content="noindex,follow">','<meta name="robots" content="index,follow">',s)
    s=s.replace('</head>',f'<link rel="canonical" href="{url}"><meta property="og:url" content="{url}"></head>',1)
    for route in ('articulos','proyectos'):
        destination=(args.legacy_origin.rstrip('/') if route in legacy else domain)+'/'+route+'/'
        s=s.replace('https://ercacademynic.com/'+route+'/',destination)
    p.write_text(s)
    node=SubElement(urlset,'{'+ns+'}url');SubElement(node,'{'+ns+'}loc').text=url
ElementTree(urlset).write(out/'sitemap.xml',encoding='utf-8',xml_declaration=True)
(out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n')
print('Prepared',out,'— deploy only after migration redirects, domain and indexing approval.')

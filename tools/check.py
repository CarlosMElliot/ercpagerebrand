from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import posixpath
root=Path(__file__).resolve().parents[1]
class Check(HTMLParser):
 def __init__(self):super().__init__();self.h1=0;self.ids=set();self.refs=[];self.noindex=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='h1':self.h1+=1
  if 'id' in a:
   assert a['id'] not in self.ids,a['id'];self.ids.add(a['id'])
  if tag=='meta' and a.get('name')=='robots': self.noindex=a.get('content')=='noindex,follow'
  for key in ('href','src'):
   if a.get(key):self.refs.append(a[key])
  if 'srcset' in a:
   self.refs.extend(x.strip().split()[0] for x in a['srcset'].split(','))
pages={}
for f in root.rglob('index.html'):
 p=Check();p.feed(f.read_text());assert p.h1==1,f;assert p.noindex,f;pages[f.resolve()]=p
for f,p in pages.items():
 for ref in p.refs:
  u=urlsplit(ref)
  if u.scheme or u.netloc:continue
  target=(f.parent/unquote(u.path)).resolve() if u.path else f
  if target.is_dir():target=target/'index.html'
  assert target.exists(),(f,ref,target)
  if u.fragment and target in pages:assert unquote(u.fragment) in pages[target].ids,(f,ref)
print(f'PASS: {len(pages)} pages, local links, image references, headings, fragments, preview noindex.')

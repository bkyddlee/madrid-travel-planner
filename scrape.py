import re,json,time,urllib.request as req,urllib.robotparser as robots
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlsplit
from html.parser import HTMLParser
class Text(HTMLParser):
 def __init__(self):
  super().__init__(); self.skip=False; self.parts=[]
 def handle_starttag(self,t,a):
  if t in ('script','style','noscript','svg'): self.skip=True
 def handle_endtag(self,t):
  if t in ('script','style','noscript','svg'): self.skip=False
 def handle_data(self,d):
  if not self.skip:self.parts.append(d)
def fare(html):
 parser=Text();parser.feed(html)
 s=' '.join(' '.join(parser.parts).split())
 m=re.search(r'\b(?:from|desde|a partir de)\s*(?:€\s*(\d{1,3}(?:[.,]\d{1,2})?)(?![\d.,]\d|\d)|(\d{1,3}(?:[.,]\d{1,2})?)\s*€)',s,re.I)
 if m:return float((m[1] or m[2]).replace(',','.'))
agent='MadridWeekendPlanner'
def get(url):
 with req.urlopen(req.Request(url,headers={'User-Agent':agent}),timeout=10) as r:
  return r.read(3000000).decode('utf8','replace')
def run():
 rows=[]
 for path in sorted(Path('examples').glob('*/output.md')):
  body=path.read_text()
  url=re.search(r'https://www\.(?:alsa|renfe|ouigo)\.[^\s)]+',body)[0]
  item=dict(url=url,notes=str(path),price=None,checked=None)
  rows.append(item)
  if 'planes-gratis' in url or url.endswith('/rutas'):continue
  try:
   time.sleep(2)
   rules=robots.RobotFileParser()
   rules.parse(get('https://'+urlsplit(url).netloc+'/robots.txt').splitlines())
   if not rules.can_fetch(agent,url):continue
   html=get(url)
   item.update(price=fare(html),checked=datetime.now(timezone.utc).isoformat())
  except (OSError,ValueError) as e:print(url,str(e))
 Path('routes.json').write_text(json.dumps(rows,indent=2))
if __name__=='__main__':run()

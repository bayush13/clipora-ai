"""Optional scheduled public metadata, no API keys in output."""
import os,json,urllib.request,urllib.parse,datetime
def get(url):
 with urllib.request.urlopen(url,timeout=20) as r:return json.load(r)
out={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'news':[],'videos':[]}
for app in (570,730):
 try:
  for x in get('https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=%s&count=3&feeds=steam_community_announcements'%app)['appnews']['newsitems']:
   out['news'].append([app,x['title'],str(x['gid'])])
 except Exception:pass
if os.getenv('YT_KEY'):
 try:
  query=urllib.parse.urlencode(dict(part='snippet,statistics',chart='mostPopular',regionCode='ID',videoCategoryId=20,maxResults=20,key=os.environ['YT_KEY']))
  for x in get('https://www.googleapis.com/youtube/v3/videos?'+query)['items']:
   out['videos'].append([x['id'],x['snippet']['title'],x['statistics'].get('viewCount',0)])
 except Exception:pass
if not (out['videos'] or out['news']):raise SystemExit('No data. Previous snapshot kept.')
with open('radar.json','w') as f:json.dump(out,f)

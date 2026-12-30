"""CLIPORA Radar 2.2. Keep the first three video fields compatible with 2.1."""
import os,json,urllib.request,urllib.parse,datetime,re,pathlib
path=pathlib.Path('radar.json')
def get(url):
 with urllib.request.urlopen(url,timeout=25) as r:return json.load(r)
def duration(text):
 m=re.fullmatch(r'P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?',text)
 return sum(int(x or 0)*k for x,k in zip(m.groups(),[86400,3600,60,1])) if m else None
def update(old,clock):
 stamp=clock.isoformat()
 out={'at':stamp,'news':[],'videos':[],'schema':2,'videoAt':old.get('videoAt',old.get('at')),'region':'ID','errors':[]}
 for app in (570,730):
  try:
   news=get('https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=%s&count=3&feeds=steam_community_announcements'%app)['appnews']['newsitems']
   out['news'].extend([app,x['title'],str(x['gid'])] for x in news)
  except Exception:out['errors'].append('steam-'+str(app))
 if not out['news']:out['news']=old.get('news',[])
 try:
  if not os.getenv('YT_KEY'):raise ValueError('no key')
  query=urllib.parse.urlencode(dict(part='snippet,statistics,contentDetails',chart='mostPopular',regionCode='ID',videoCategoryId=20,maxResults=50,key=os.environ['YT_KEY']))
  items=get('https://www.googleapis.com/youtube/v3/videos?'+query)['items']
  if not items:raise ValueError('empty chart')
  previous={x[0]:x for x in old.get('videos',[])}
  fresh=[]
  for x in items:
   s=x['snippet'];stats=x.get('statistics',{});key=x['id'];views=stats.get('viewCount')
   before=previous.get(key,[]);history=[]
   if len(before)>8:history=before[8][:]
   elif before and out['videoAt'] and before[2] is not None:history=[[out['videoAt'],int(before[2])]]
   if views is not None:
    if history and (clock-datetime.datetime.fromisoformat(history[-1][0])).total_seconds()<900:history.pop()
    history.append([stamp,int(views)])
   pic=s.get('thumbnails',{})
   thumb=next((pic[k]['url'] for k in ('medium','high','default') if k in pic),'')
   fresh.append([key,s['title'],views,s.get('channelTitle',''),stats.get('likeCount'),duration(x.get('contentDetails',{}).get('duration','')),s.get('publishedAt',''),thumb,history[-12:],s.get('liveBroadcastContent','none')])
  out['videos']=fresh;out['videoAt']=stamp
 except Exception:
  out['videos']=old.get('videos',[]);out['errors'].append('youtube')
  print('::warning::YouTube unavailable. Check YT_KEY, API restrictions and quota. Previous video snapshot retained.')
 if not (out['videos'] or out['news']):raise SystemExit('No data. Previous file retained.')
 return out
if __name__=='__main__':
 old=json.loads(path.read_text()) if path.exists() else {}
 out=update(old,datetime.datetime.now(datetime.timezone.utc))
 path.write_text(json.dumps(out,ensure_ascii=False,indent=1))
 print('Videos',len(out['videos']),'News',len(out['news']),'Status',out['errors'] or 'OK')

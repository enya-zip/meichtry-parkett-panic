from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pathlib import Path
import math,random,json
random.seed(42)
out=Path('app/public/assets');out.mkdir(parents=True,exist_ok=True)
W,H=1500,1000
im=Image.new('RGB',(W,H),'#e9e4d8');d=ImageDraw.Draw(im)
# A crafted apartment cutaway, matching the playable room.
def poly(p,c):d.polygon(p,fill=c)
def rr(b,r,c):d.rounded_rectangle(b,radius=r,fill=c)
poly([(0,0),(1500,0),(1300,420),(200,420)],'#f3efe5')
poly([(0,0),(200,420),(200,820),(0,1000)],'#d5cebc')
poly([(1500,0),(1300,420),(1300,820),(1500,1000)],'#e1daca')
rr((250,74,591,352),5,'#b7bcaa');rr((267,90,573,333),3,'#b5ccc7')
poly([(268,285),(355,146),(470,283),(526,195),(575,259),(575,334),(268,334)],'#829c8c')
poly([(322,198),(355,146),(388,202),(357,185)],'#eeeede')
poly([(267,306),(348,257),(411,308),(526,248),(573,282),(573,333),(267,333)],'#6c8a75')
d.line((420,90,420,332),fill='#eeebdf',width=13);d.line((267,215,574,215),fill='#eeebdf',width=13)
rr((237,347,606,365),3,'#a5a38c')
rr((828,125,1010,321),3,'#b1a18a');rr((842,139,996,307),0,'#f4eddb')
d.ellipse((880,166,942,228),fill='#d29a63');poly([(850,290),(906,207),(968,290)],'#7c8f76')
poly([(923,290),(971,233),(993,290)],'#b5bd9f')
d.line((202,415,1299,415),fill='#9e9f87',width=15)
# Many individual planks, satin highlights, knots and subtle grain.
palette=['#c9a36f','#d2b07c','#c39a65','#dfbd88','#d7b27b']
for i in range(11):
 y=420+i*37
 x=200
 while x<1300:
  width=random.choice([156,190,220,260]);end=min(x+width,1300)
  d.rectangle((x,y,end,y+36),fill=palette[(i+int(x/97))%len(palette)])
  d.line((x,y,end,y),fill='#ead1a6',width=2)
  d.line((end,y,end,y+36),fill='#a28254',width=2)
  for q in range(4):
   gy=y+7+q*7;d.line((x+8,gy,end-8,gy+random.choice([-1,0,1])),fill='#bb935e',width=1)
  if random.random()<.12:d.ellipse((x+45,y+9,x+82,y+25),outline='#b38a57',width=2)
  x=end+2
poly([(200,827),(1300,827),(1360,867),(140,867)],'#9d7548')
d.line((200,827,1300,827),fill='#e4c69a',width=6)
# Furniture shadows and rug.
shadow=Image.new('RGBA',(W,H));sd=ImageDraw.Draw(shadow)
sd.ellipse((428,479,1140,797),fill=(64,63,46,40));shadow=shadow.filter(ImageFilter.GaussianBlur(18));im=Image.alpha_composite(im.convert('RGBA'),shadow);d=ImageDraw.Draw(im)
rr((471,614,1110,793),48,'#eee4c7')
for x in range(490,1090,17):d.line((x,628,x,780),fill='#dfd3b0',width=2)
rr((509,472,1076,626),25,'#a66f4e')
rr((501,446,1082,512),23,'#d7a079')
rr((490,492,542,638),17,'#b67d57');rr((1051,492,1100,638),17,'#b67d57')
rr((550,512,785,620),18,'#dbae85');rr((795,512,1036,620),18,'#d3a17a')
rr((571,471,659,554),17,'#eddfbd');rr((940,475,1024,553),17,'#64795b')
d.line((554,626,554,646),fill='#6e5740',width=11);d.line((1035,626,1035,646),fill='#6e5740',width=11)
rr((654,694,963,789),45,'#745d43');rr((649,675,968,767),45,'#ae9167')
rr((704,697,763,738),3,'#f4edda');rr((764,697,824,738),3,'#a4b195')
d.line((763,697,763,738),fill='#798a6a',width=3)
d.ellipse((876,702,912,736),fill='#f3ecd7');d.ellipse((884,710,904,729),fill='#9c7150')
# Floor lamp and olive tree
d.line((1180,487,1180,701),fill='#6d725c',width=10);rr((1140,695,1220,710),8,'#6d725c')
poly([(1125,485),(1238,485),(1212,386),(1152,386)],'#e6c797')
rr((287,662,371,761),10,'#b77f57')
d.line((330,669,319,492),fill='#6e8158',width=9)
for i in range(13):
 y=493+i*13;x=319+(i%2*2-1)*random.randint(20,38)
 d.ellipse((x-35,y-12,x+35,y+12),fill=['#6f855d','#81966b','#9ba982'][i%3])
# A friendly ginger cat.
d.arc((1080,732,1227,820),200,520,fill='#b17d4c',width=26)
d.ellipse((1033,743,1153,815),fill='#d8a76d')
rr((1040,794,1083,820),15,'#e5bc85');rr((1102,794,1141,820),15,'#e5bc85')
poly([(1039,764),(1040,696),(1085,733)],'#c88e52');poly([(1090,729),(1133,698),(1136,763)],'#c88e52')
d.ellipse((1032,726,1143,801),fill='#e3b57d')
d.ellipse((1062,766,1112,797),fill='#efdcba')
d.line((1056,762,1074,759),fill='#47503c',width=5);d.line((1100,759,1118,762),fill='#47503c',width=5)
poly([(1080,772),(1093,772),(1086,781)],'#aa7559')
d.line((1020,774,1061,779),fill='#7c765b',width=2);d.line((1110,779,1154,774),fill='#7c765b',width=2)
# Flying planks at the near edge: same gesture as the timing mechanic.
for x,y,angle in [(319,841,-9),(493,887,5),(833,874,-5)]:
 plank=Image.new('RGBA',(420,70));pd=ImageDraw.Draw(plank);pd.rounded_rectangle((2,5,411,58),radius=4,fill='#c8a16d',outline='#ac8350',width=2)
 for q in range(7):pd.line((12,13+q*6,399,13+q*6),fill='#ac854c65',width=1)
 plank=plank.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
 im.alpha_composite(plank,(x,y))
im.convert('RGB').save(out/'hero.jpg',quality=91)
font='/usr/share/fonts/truetype/higgsfield/Metropolis-ExtraBold.ttf'
def cover(w,h,framed=False):
 art=im.convert('RGB').resize((w,h))
 if framed:
  frame=Image.new('RGB',(w,h),'#536954')
  inner=art.resize((w-100,h-100));mask=Image.new('L',inner.size);md=ImageDraw.Draw(mask);md.rounded_rectangle((0,0,inner.width-1,inner.height-1),radius=160,fill=255)
  frame.paste(inner,(50,50),mask);art=frame
 ov=Image.new('RGBA',art.size);od=ImageDraw.Draw(ov)
 for x in range(w):
  a=int(190*max(0,1-x/(w*.78)))
  od.line((x,0,x,h),fill=(28,39,30,a))
 art=Image.alpha_composite(art.convert('RGBA'),ov);ad=ImageDraw.Draw(art)
 brand=ImageFont.truetype(font,int(w*.021));big=ImageFont.truetype(font,int(w*.096));small=ImageFont.truetype(font,int(w*.018))
 lx=int(w*.075);ty=int(h*.25)
 ad.text((lx,ty),"MEICHTRY wohngefühl",font=brand,fill='white')
 ad.text((lx,ty+int(h*.08)),"PARKETT",font=big,fill='white',stroke_width=0)
 ad.text((lx,ty+int(h*.25)),"PANIC",font=big,fill='white')
 by=ty+int(h*.46);ad.rounded_rectangle((lx,by,lx+w*.31,by+h*.065),radius=22,outline='white',width=2)
 ad.text((lx+20,by+int(h*.019)),"JETZT SPIELEN",font=small,fill='white')
 if framed:
  for x,y in [(23,23),(w-23,23),(23,h-23),(w-23,h-23)]:ad.ellipse((x-4,y-4,x+4,y+4),fill='#eee8d8')
 return art.convert('RGB')
cover(1500,1000).save(out/'parkett-cover.jpg',quality=92)
cover(1500,1000,True).save(out/'parkett-og.jpg',quality=92)
cover(1528,800,True).save(out/'parkett-og-wide.jpg',quality=92)
meta={"og_title":"Parkett Panic","og_description":"Ein Tap. Ein Brett. Dein Wohngefühl. Das Mobilegame von Meichtry Wohngefühl.","favicon_url":"https://meichtry-parkett-panic.higgsfield.app/assets/favicon.svg","og_image_url":"https://meichtry-parkett-panic.higgsfield.app/assets/parkett-og.jpg","marketplace_cover_url":"https://meichtry-parkett-panic.higgsfield.app/assets/parkett-cover.jpg"}
Path('app/src/app-meta.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
print('Created hero, cover and sharing artwork.')


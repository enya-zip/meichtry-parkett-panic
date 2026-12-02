const C={ink:"#21362d",wood:"#c9985e",gold:"#eac583",cream:"#f5ebd5",paper:"#e2d8bd",sage:"#6d896b",red:"#b9634d"};
export const COLORS=["#a97760","#769b94","#c2ad66","#8d859c","#b0ba9b","#7f9ead"];
export const ITEMS=["Lampe","Pflanze","Sessel","Bild","Teppich","Tisch"];
export const SHAPES=[[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[0,1],[1,1]]];
export const GOALS=[[0,0],[2,0],[2,2],[0,3]];
export const BINS=[[45,380],[145,380],[245,380],[330,380]];
function box(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
function text(c,t,x,y,size=16,color=C.ink,align="center"){c.fillStyle=color;c.font="600 "+size+"px Arial";c.textAlign=align;c.fillText(t,x,y);}
function circle(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function line(c,x,y,x2,y2,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.stroke();}
function shadow(c,x,y,w,h){c.save();c.filter="blur(6px)";c.fillStyle="#14221824";c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill();c.restore();}
function plank(c,x,y,w,h,tone=C.wood){box(c,x,y+5,w,h,3,"#775632");box(c,x,y,w,h,3,tone,"#f7d799");for(let i=0;i<7;i++){c.beginPath();c.moveTo(x+5,y+7+i*(h-12)/7);c.bezierCurveTo(x+w*.35,y+i*7,x+w*.65,y+15+i*5,x+w-5,y+7+i*(h-12)/7);c.strokeStyle="#63491b25";c.lineWidth=1;c.stroke();}}
export function sofa(c,x,y,scale=1,color="#b77e56"){c.save();c.translate(x,y);c.scale(scale,scale);shadow(c,0,20,50,12);box(c,-47,-27,94,50,11,color);box(c,-40,-22,80,23,8,"#d5a17b");box(c,-39,5,37,20,5,"#dcae88");box(c,2,5,37,20,5,"#dcae88");box(c,-52,-5,15,37,6,color);box(c,37,-5,15,37,6,color);box(c,-38,31,6,7,1,"#594732");box(c,32,31,6,7,1,"#594732");c.restore();}
function pillow(c,x,y,size=22,tone="#75948b"){c.save();c.translate(x,y);c.rotate(.13);shadow(c,0,size,size,.2*size);box(c,-size,-size,size*2,size*2,7,tone,"#e0ddd277");line(c,-size+5,-size+5,size-5,-size+5,"#fff3",1);line(c,-size+5,size-5,size-5,size-5,"#0002",1);c.restore();}
function lamp(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,40,25,6);line(c,0,0,0,40,"#6b7055",4);box(c,-20,38,40,5,3,"#6b7055");c.fillStyle="#ebcf8b";c.beginPath();c.moveTo(-16,-25);c.lineTo(16,-25);c.lineTo(27,4);c.lineTo(-27,4);c.closePath();c.fill();c.restore();}
function plant(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);box(c,-15,0,30,29,4,"#c1906d");for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.4;line(c,0,5,Math.cos(a)*28,Math.sin(a)*39,"#4c6a4c",2);c.save();c.translate(Math.cos(a)*28,Math.sin(a)*39);c.rotate(a);c.fillStyle=i%2?"#729361":"#56794c";c.beginPath();c.ellipse(0,0,17,7,0,0,7);c.fill();c.restore();}c.restore();}
function swatch(c,x,y,w,h,id){const tones=["#c9a274","#897055","#c1b99b","#a68362"];box(c,x,y,w,h,7,tones[id%4],"#f5e4c4");c.save();c.beginPath();c.roundRect(x,y,w,h,7);c.clip();for(let j=0;j<10;j++){if(id===0){line(c,x+j*13,y,x+j*13,y+h,"#74512b44",1);line(c,x+j*13+3,y,x+j*13+7,y+h,"#fff3",1);}else if(id===1){line(c,x,y+j*13,x+w,y+j*13,"#3a301d66",2);line(c,x+j*20,y,x+j*20+30,y+h,"#ffffff20",1);}else if(id===2){line(c,x,y+j*10,x+w,y+j*10,"#716d5055",1);line(c,x+j*10,y,x+j*10,y+h,"#e9e2c766",2);}else{line(c,x+j*18,y,x+j*18-40,y+h,"#49352044",4);}}c.restore();}
function room(c){const g=c.createLinearGradient(0,0,0,460);g.addColorStop(0,"#dce0ce");g.addColorStop(.65,"#f0e6d0");g.addColorStop(.65,"#c4a078");g.addColorStop(1,"#b88e60");c.fillStyle=g;c.fillRect(0,0,400,460);for(let y=314;y<460;y+=25)line(c,0,y,400,y,"#8f6c4244",1);for(let x=0;x<400;x+=67)line(c,x,300,x,460,"#9e754b55",1);box(c,25,35,80,85,3,"#f7eed5");box(c,32,42,66,71,0,"#9bb8b0");line(c,65,42,65,113,"#efe8d2",4);line(c,32,77,98,77,"#efe8d2",4);}
function shape(c,id,x,y,size,filled=true){for(const [dx,dy] of SHAPES[id]){box(c,x+dx*size,y+dy*size,size-3,size-3,4,filled?COLORS[id]:COLORS[id]+"33",filled?"#fff6":COLORS[id]);if(filled)for(let j=7;j<size-4;j+=7)line(c,x+dx*size+5,y+dy*size+j,x+(dx+1)*size-8,y+dy*size+j,"#fff2",1);}}
function furniture(c,i,x,y,scale=1){
 if(i===0)lamp(c,x,y,scale);if(i===1)plant(c,x,y,scale);if(i===2)sofa(c,x,y,scale*.7);
 if(i===3){box(c,x-25*scale,y-25*scale,50*scale,55*scale,2,"#af895b");box(c,x-19*scale,y-19*scale,38*scale,43*scale,0,"#f4e3bd");circle(c,x,y-6*scale,10*scale,"#79987f");}
 if(i===4){box(c,x-35*scale,y-20*scale,70*scale,40*scale,5,"#8e9f8b","#e9dcbd");for(let j=-3;j<=3;j++)line(c,x+j*8*scale,y-15*scale,x+j*8*scale,y+15*scale,"#e6dfc6",1);}
 if(i===5){box(c,x-29*scale,y-10*scale,58*scale,18*scale,5,"#b48759");line(c,x-23*scale,y+6*scale,x-23*scale,y+29*scale,"#6f5738",5);line(c,x+23*scale,y+6*scale,x+23*scale,y+29*scale,"#6f5738",5);}
}
export function cardArt(canvas,id){const c=canvas.getContext("2d");canvas.width=320;canvas.height=180;c.scale(.8,.8);c.fillStyle=["#dfd2b5","#cdd7c9","#ddc5af"][id%3];c.fillRect(0,0,400,225);
 const x=200,y=105;
 if(id===0){plank(c,65,75,270,65);line(c,230,50,230,165,"#fff5cf",5);}
 else if(id===1||id===9)sofa(c,x,y,1.5,id===9?"#7b998a":"#b77e56");
 else if(id===2){for(let i=0;i<3;i++)box(c,100+i*65,55+i*12,80,110,9,COLORS[i],"#fff8");}
 else if(id===3){lamp(c,140,110,1.3);lamp(c,250,110,1.3);}
 else if(id===4){swatch(c,95,65,90,100,0);swatch(c,210,65,90,100,2);}
 else if(id===5)shape(c,2,135,60,48);
 else if(id===6){box(c,90,65,180,70,10,"#769b94");box(c,130,55,140,32,8,"#bdd6c8");line(c,260,70,285,70,C.ink,9);line(c,285,70,285,145,C.ink,9);}
 else if(id===7){circle(c,x,y,65,"#b2b3a2");circle(c,x,y,49,"#d6d9cb");line(c,170,75,230,135,"#727d70",9);line(c,170,135,230,75,"#727d70",9);}
 else if(id===8){box(c,60,80,280,60,10,"#a5b789");box(c,145,88,110,44,6,"#d7e8ad");circle(c,200,110,14,"#f4ffd5");}
 else if(id===10){box(c,120,55,155,120,5,"#b59165");box(c,185,55,24,120,0,"#dac29d");}
 else if(id===11){box(c,90,70,75,85,13,C.ink);box(c,160,93,150,35,2,"#edd393");for(let i=0;i<12;i++)line(c,170+i*11,94,170+i*11,105,"#5d543b",1);}
 else if(id===12){box(c,130,70,120,50,6,"#778c68");box(c,150,110,35,60,7,"#334f3c");line(c,250,95,310,95,"#7b7f70",9);}
 else if(id===13){for(let i=0;i<9;i++)box(c,88+i*26,40,25,140,6,i%2?"#829d8e":"#a3b3a0");}
 else{plant(c,130,130,1.3);lamp(c,240,125,1.3);}
}
export function draw(c,s,t,ui={}){
 const d=s.d,g=s.game;c.clearRect(0,0,400,460);
 c.fillStyle="#e5ddc6";c.fillRect(0,0,400,460);
 // A quiet workbench, with enough contrast for finger-sized targets.
 if(g===0){
  text(c,"BRETT "+(d.step+1)+" / 3",200,60,13);plank(c,30,170,340,105);const target=[.63,.43,.72][d.step]??.63,tol=Math.max(.032,.052-s.level*.003),v=((t-d.since)/1000*(.56+s.level*.055+d.step*.07))%2,pos=v<1?v:2-v;
  box(c,30+(target-tol)*340,155,tol*680,135,3,"#faf1c49c","#fbffe5");line(c,30+pos*340,140,30+pos*340,295,C.ink,4);circle(c,30+pos*340,137,7,C.gold);
  for(let i=0;i<3;i++){circle(c,174+i*26,350,6,i<d.step?C.sage:"#bdb496");}
  text(c,"DIE HELLE ZONE TREFFEN",200,394,11,"#66735d");
 }else if(g===1){
  for(let y=0;y<460;y+=30)plank(c,0,y,400,29,"#c8ab84");
  for(const w of [{x:0,y:270,w:280,h:18},{x:120,y:150,w:280,h:18}]){box(c,w.x,w.y+6,w.w,w.h,2,"#6c7563");box(c,w.x,w.y,w.w,w.h,2,"#aebba2");}
  box(c,304,36,73,78,13,"#c7d7a69c","#5b7852");text(c,"ZIEL",340,60,10,"#426045");sofa(c,d.x,d.y,.36);
  text(c,"DURCH DIE FREIEN DURCHGÄNGE",200,446,10,"#475d40");
 }else if(g===2){
  const target=(d.k+d.step*5)%6;box(c,95,38,210,128,14,COLORS[target],"#fff");text(c,"DIESEN FARBTON FINDEN",200,193,12);
  for(let i=0;i<6;i++){const x=35+(i%3)*115,y=230+Math.floor(i/3)*100;box(c,x,y+5,100,78,9,"#74785e33");box(c,x,y,100,78,9,COLORS[i],"#fff9");}
 }else if(g===3){
  text(c,"ALLE LICHTER AN",200,43,15);
  for(let i=0;i<9;i++){const x=90+i%3*110,y=110+Math.floor(i/3)*115,on=d.lights[i];box(c,x-46,y-45,92,95,15,on?"#e5cc89":"#a3afa0",on?"#f7e7b7":"#879982");if(on){c.save();c.shadowColor="#fff2a0";c.shadowBlur=22;circle(c,x,y-5,20,"#fff3c0");c.restore();}else circle(c,x,y-5,20,"#788a75");box(c,x-10,y+15,20,12,2,"#69745e");}
  text(c,"AUCH DIE NACHBARN WECHSELN",200,442,10,"#68775f");
 }else if(g===4){
  const preview=t<1500;text(c,preview?"PRÄGE DIR DIE MUSTER EIN":"FINDE DIE PAARE",200,35,13);
  for(let i=0;i<8;i++){const x=35+i%4*87,y=82+Math.floor(i/4)*147,show=preview||d.open.includes(i)||d.matched.includes(i);if(show)swatch(c,x,y,72,120,d.cards[i]);else{box(c,x,y,72,120,8,"#385442","#a8b89a");line(c,x+20,y+44,x+50,y+74,"#95ad8c",3);line(c,x+50,y+44,x+20,y+74,"#95ad8c",3);}if(d.matched.includes(i)){circle(c,x+57,y+13,7,"#d3e9b4");}}
  text(c,d.matched.length/2+" / 4 PAARE",200,415,13);
 }else if(g===5){
  box(c,44,54,304,304,12,"#c5bda3","#aba58a");
  for(let i=0;i<4;i++)shape(c,i,55+GOALS[i][0]*58,65+GOALS[i][1]*58,58,d.placed.includes(i));
  for(let i=0;i<4;i++)if(!d.placed.includes(i)&&ui.drag?.id!==i)shape(c,i,BINS[i][0],BINS[i][1],20);
  if(ui.drag)shape(c,ui.drag.id,ui.drag.x,ui.drag.y,58);
  text(c,"TEILE AUF IHRE UMRISSE ZIEHEN",200,440,10);
 }else if(g===6){
  box(c,21,48,358,324,9,"#cbc7b3");
  for(let r=0;r<10;r++)for(let col=0;col<12;col++){const painted=d.paint.includes(r*12+col);c.fillStyle=painted?"#789d91":"#e0dfcc";c.fillRect(32+col*28,60+r*30,28.5,30.5);}
  box(c,143,118,114,122,1,"#c4b391");box(c,150,125,100,108,0,"#9ec0b7");line(c,200,125,200,233,"#f4edd7",6);line(c,150,178,250,178,"#f4edd7",6);
  text(c,Math.min(100,Math.round(d.paint.length/104*100))+" % GESTRICHEN",200,413,15);text(c,"FENSTER FREILASSEN",200,440,10,"#6e7c64");
 }else if(g===7){
  plank(c,30,60,340,330,"#bc9b73");const turn=d.spin;
  c.save();c.translate(200,220);c.rotate(turn);shadow(c,0,8,63,63);circle(c,0,0,60,"#8b9486");circle(c,0,-3,52,"#d1d5c6");line(c,-25,-28,25,22,"#727b6e",10);line(c,25,-28,-25,22,"#727b6e",10);c.restore();
  c.beginPath();c.arc(200,220,104,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,turn/(Math.PI*5)));c.strokeStyle=C.sage;c.lineWidth=8;c.stroke();
  text(c,(Math.max(0,turn)/Math.PI/2).toFixed(1)+" / 2.5 UMDREHUNGEN",200,420,14);
 }else if(g===8){
  room(c);box(c,30,164,340,86,12,"#879d6d","#bccba0");box(c,105,180,190,54,8,"#d3e2ad","#5f7650");
  line(c,182,181,182,232,"#648057",2);line(c,218,181,218,232,"#648057",2);
  const bubble=200+(d.bias+Math.sin(t/850)*.32+Math.sin(t/430)*.13)*120;circle(c,bubble,207,14,"#f7ffe0");circle(c,bubble-4,203,4,"#fff");
  line(c,50,375,350,375,"#9c967e",5);circle(c,200+d.bias*125,375,19,C.ink);text(c,"REGLER ZIEHEN",200,421,12);
  box(c,75,284,250,7,3,"#a4ae92");box(c,75,284,250*Math.min(1,d.hold/2000),7,3,C.ink);
 }else if(g===9){
  room(c);for(let i=0;i<9;i++){const age=t-(i*1100),y=age/1900*350;if(age<0||d.resolved.includes(i)||y>400)continue;const x=55+(i*103+d.k*13)%290;if(i%3===2){box(c,x-18,y-18,36,39,5,"#a4684f");box(c,x-18,y-22,36,8,4,"#e5dfc8");line(c,x-15,y-20,x-10,y-38,"#6a6c5c",2);line(c,x+15,y-20,x-10,y-38,"#6a6c5c",2);}else pillow(c,x,y,19,COLORS[i%6]);}
  sofa(c,d.x,385,.85,"#79948a");text(c,d.caught+" / 5 KISSEN",200,443,12);
 }else if(g===10){
  room(c);text(c,"TEXTIL",200,50,13);text(c,"GLAS",60,235,12);text(c,"HOLZ",340,235,12);const k=(d.k+d.step*7)%3;
  box(c,117,168,166,143,8,"#b8956d","#e9d2a7");box(c,190,168,20,143,1,"#d5bd91");box(c,133,218,134,49,3,"#f1e2bf");text(c,["GLAS","HOLZ","TEXTIL"][k],200,250,20);
  text(c,(d.step+1)+" / 8 KISTEN",200,397,13);
 }else if(g===11){
  const target=[84,136,62][(d.step+d.k)%3];text(c,"GESUCHT: "+target+" CM",200,65,24);
  plank(c,24,150,352,125);box(c,40,194,Math.max(0,d.x-40),43,3,"#f6de9f");
  for(let cm=0;cm<=200;cm+=10){const x=40+cm/200*320;line(c,x,198,x,cm%50===0?221:211,"#766747",1);if(cm%50===0)text(c,String(cm),x,258,11);}
  box(c,d.x-8,180,16,70,4,C.ink);text(c,Math.round((d.x-40)/320*200)+" CM",200,335,24);text(c,"ZIEHEN. ABLESEN. LOSLASSEN.",200,400,11);
 }else if(g===12){
  box(c,25,43,350,340,10,"#d5d7c6");for(let x=25;x<=375;x+=70)line(c,x,43,x,383,"#a2ae9240",1);for(let y=43;y<383;y+=68)line(c,25,y,375,y,"#a2ae9240",1);
  line(c,35,340,355,340,"#b46d5355",8);text(c,"LEITUNG",310,363,9,"#a65d45");
  const i=d.step,x=65+(i*113+d.k*7)%270,y=100+(i*73)%200,visible=t>=i*1400+800&&i<7;
  if(visible){circle(c,x,y,27,"#e9c581");circle(c,x,y,16,"#f4dfb3");line(c,x-9,y,x+9,y,C.ink,2);line(c,x,y-9,x,y+9,C.ink,2);}
  text(c,d.hits+" / 5 DÜBEL",200,425,15);
 }else if(g===13){
  box(c,45,25,310,338,15,"#3f5c4a");for(let i=0;i<8;i++){const end=2000+i*1050,y=340-(end-t)*.2;if(y<35||y>370||d.resolved.includes(i))continue;const x=i%2?275:125;circle(c,x,y,20,"#e8c481");circle(c,x,y,12,"#3f5c4a");}
  line(c,65,340,335,340,"#e8d49c",5);for(let i=0;i<2;i++){box(c,55+i*155,381,135,57,10,i?"#9baf99":"#76988d");text(c,i?"RECHTS":"LINKS",122+i*155,416,14,C.ink);}
 }else if(g===14){
  room(c);const hide=t-d.since>=2500,missing=(d.k+d.step*5)%6,positions=[[64,220],[336,235],[200,310],[220,110],[110,370],[300,370]];
  for(let i=0;i<6;i++)if(!hide||i!==missing)furniture(c,i,...positions[i],i===2?1.1:.85);
  box(c,60,12,280,28,10,"#faf0d7cc");text(c,hide?"WAS FEHLT IM RAUM?":"GENAU HINSCHAUEN",200,31,12);
 }
 if(ui.pointer&&g===6){circle(c,ui.pointer.x,ui.pointer.y,15,"#557f6c66");}
}

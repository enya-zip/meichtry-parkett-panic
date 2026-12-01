export const meta = {game:"Parkett Panic · Wohngefühl Arcade",minPlayers:1,maxPlayers:1,games:[
 {name:"Parkett Panic",tag:"Präzision",hint:"Tippe SCHNEIDEN, wenn die Säge im hellen Ziel ist. Drei Bretter, drei Chancen. Höchstens 3.4 Sekunden pro Brett.",control:"Tippen",seconds:15},
 {name:"Sofa Slalom",tag:"Geschick",hint:"Ziehe das Sofa durch die freien Durchgänge zur markierten Ecke. Nicht anstossen!",control:"Ziehen",seconds:24},
 {name:"Farbgefühl",tag:"Auge fürs Detail",hint:"Finde genau den Farbton der grossen Musterkarte. Drei richtige Farben sind gefragt.",control:"Auswählen",seconds:16},
 {name:"Licht an!",tag:"Knobeln",hint:"Ein Tipp schaltet die Lampe und ihre direkten Nachbarn um. Lass alle neun leuchten.",control:"Tippen",seconds:30},
 {name:"Muster-Memory",tag:"Gedächtnis",hint:"Merke dir die vier Musterpaare. Decke immer zwei gleiche Materialkarten auf.",control:"Paare finden",seconds:27},
 {name:"Teppich-Puzzle",tag:"Raumgefühl",hint:"Ziehe die vier Teppichteile von unten auf ihre passenden Umrisse. Die Ecke links oben zählt.",control:"Drag & Drop",seconds:28},
 {name:"Pinsel-Sprint",tag:"Geschick",hint:"Streiche die Wand mit dem Finger. Das Fenster bleibt sauber! Fülle mindestens 90 Prozent.",control:"Streichen",seconds:21},
 {name:"Schrauben-Spin",tag:"Fingerspitzen",hint:"Kreise mit dem Finger im Uhrzeigersinn um die Schraube. Zweieinhalb Umdrehungen!",control:"Kreisen",seconds:14},
 {name:"Wasserwaage",tag:"Balance",hint:"Ziehe den Regler, bis die Blase in der Mitte bleibt. Halte sie dort zwei Sekunden am Stück.",control:"Ausbalancieren",seconds:17},
 {name:"Kissenfänger",tag:"Reaktion",hint:"Ziehe das Sofa unter die fallenden Kissen. Fange mindestens fünf. Weiche den Farbeimern aus.",control:"Ziehen",seconds:13},
 {name:"Kisten-Express",tag:"Schnell denken",hint:"Sortiere acht Kisten: Glas nach links, Holz nach rechts, Textil nach oben. Wische die Kiste weg.",control:"Wischen",seconds:19},
 {name:"Massarbeit",tag:"Genauigkeit",hint:"Ziehe das Massband auf das verlangte Mass und lass los. Drei Messungen müssen passen.",control:"Ziehen & loslassen",seconds:23},
 {name:"Dübel-Duell",tag:"Reaktion",hint:"Bohre durch Tippen in die goldenen Markierungen, bevor sie verschwinden. Fünf Treffer aus sieben.",control:"Zielen & tippen",seconds:12},
 {name:"Vorhang-Takt",tag:"Rhythmus",hint:"Tippe LINKS oder RECHTS, sobald ein Ring die goldene Linie erreicht. Sechs Treffer aus acht.",control:"Im Takt tippen",seconds:12},
 {name:"Wohnblick",tag:"Gedächtnis",hint:"Präge dir den Raum kurz ein. Danach fehlt ein Gegenstand. Finde ihn dreimal.",control:"Merken & wählen",seconds:24}
]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const walls=[{x:0,y:270,w:280,h:18},{x:120,y:150,w:280,h:18}];
const pairs=[0,2,1,3,2,0,3,1];
function init(s) {
 const k=s.seed+s.round*19, level=s.level;
 s.t=0;s.phase="brief";s.mistakes=0;s.feedback=null;s.success=false;s.stars=0;
 s.limit=Math.round(meta.games[s.game].seconds*1000*Math.max(.65,1-(level-1)*.065));
 s.d={step:0,since:0,k, x:55,y:385,chosen:[],matched:[],open:[],until:0,placed:[],paint:[],last:null,angle:null,spin:0,bias:0,hold:0,caught:0,resolved:[],hits:0};
 if(s.game===3){s.d.lights=Array(9).fill(1);for(const i of [0,4,8])toggle(s.d.lights,(i+k)%9);}
 if(s.game===4)s.d.cards=pairs.map((v,i)=>pairs[(i+k%8)%8]);
 if(s.game===9)s.limit=13000;
 if(s.game===13)s.limit=12000;
 return s;
}
function toggle(arr,i){for(const j of [i,i%3>0?i-1:-1,i%3<2?i+1:-1,i>=3?i-3:-1,i<6?i+3:-1])if(j>=0)arr[j]=1-arr[j];}
function finish(s,win){
 if(s.phase!=="play")return;
 s.phase="result";s.success=win;s.stars=win?(s.mistakes===0&&(s.t<s.limit*.8||[9,12,13].includes(s.game))?3:s.mistakes<=1?2:1):0;
 const points=win?500+s.stars*100+Math.round(Math.max(0,s.limit-s.t)/100)-s.mistakes*40:0;
 s.score+=points;if(!win)s.hearts--;
 s.results.push({game:s.game,win,stars:s.stars,points,level:s.level});s.results=s.results.slice(-60);
 s.feedback={text:win?"Sitzt.":"Noch nicht ganz.",kind:win?"good":"bad",t:s.t,id:s.seq};
}
function good(s,text="Passt!"){s.feedback={text,kind:"good",t:s.t,id:s.seq};}
function bad(s,text="Noch einmal."){
 if(s.t-(s.lastBad??-1000)<450)return;
 s.lastBad=s.t;s.mistakes++;s.feedback={text,kind:"bad",t:s.t,id:s.seq};
 if(s.mistakes>=3)finish(s,false);
}
function progress(s,count){s.d.step++;s.d.since=s.t;good(s);if(s.d.step>=count)finish(s,true);}
function hitWall(x,y){return walls.some(w=>x>w.x-18&&x<w.x+w.w+18&&y>w.y-14&&y<w.y+w.h+14);}
function catchItems(s,old){
 for(let i=0;i<9;i++){
  const end=1900+i*1100;
  if(old<end&&s.t>=end&&!s.d.resolved.includes(i)){
   s.d.resolved.push(i);const x=55+((i*103+s.d.k*13)%290),near=Math.abs(s.d.x-x)<Math.max(32,55-s.level*3),can=i%3===2;
   if(near&&!can){s.d.caught++;good(s,"Kissen gefangen!");}
   if(near&&can)bad(s,"Farbe auf dem Sofa!");
   if(!near&&!can)bad(s,"Kissen verpasst.");
  }
 }
 if(s.d.resolved.length===9)finish(s,s.d.caught>=5);
}
export function setup(players){return {v:4,players:[...players],seq:0,phase:"menu",kind:"tour",seed:17,game:0,round:0,level:1,score:0,hearts:3,t:0,limit:0,d:{},results:[],mistakes:0,feedback:null,success:false,stars:0};}
export function validateAction(s,p,a){
 if(!s||!s.players?.includes(p))return {ok:false,error:"spectators cannot act"};
 if(!a||typeof a!=="object"||Array.isArray(a)||a.seq!==s.seq)return {ok:false,error:"invalid or stale action"};
 if(a.type==="choose")return {ok:Number.isInteger(a.game)&&a.game>=0&&a.game<15&&["single","tour"].includes(a.kind)&&Number.isInteger(a.seed)&&a.seed>=0&&a.seed<=1000000&&Number.isInteger(a.level)&&a.level>=1&&a.level<=8&&s.phase!=="play"};
 if(a.type==="quit")return {ok:true};
 if(a.type==="ready")return {ok:s.phase==="brief"};
 if(a.type==="next")return {ok:s.phase==="result"&&s.kind==="tour"&&s.hearts>0};
 if(s.phase!=="play"||!Number.isInteger(a.t)||a.t<s.t||a.t>s.limit+500)return {ok:false,error:"invalid time or phase"};
 if(a.type==="tick")return {ok:true};
 const allow=[["tap"],["move"],["tap"],["tap"],["tap"],["drop"],["move","release"],["turn"],["move"],["move"],["swipe"],["move","release"],["tap"],["tap"],["tap"]][s.game];
 if(!allow.includes(a.type))return {ok:false,error:"wrong control"};
 if(a.type==="tap")return {ok:Number.isInteger(a.i)&&a.i>=0&&a.i<16&&(s.game!==12||(Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=400&&a.y>=0&&a.y<=460))};
 if(a.type==="move"||a.type==="drop")return {ok:Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=400&&a.y>=0&&a.y<=460&&(a.type!=="drop"||(Number.isInteger(a.i)&&a.i>=0&&a.i<4))};
 if(a.type==="turn")return {ok:Number.isFinite(a.angle)&&Math.abs(a.angle)<=Math.PI};
 if(a.type==="swipe")return {ok:["left","right","up"].includes(a.dir)};
 return {ok:a.type==="release"};
}
export function applyAction(s,p,a){
 if(!validateAction(s,p,a).ok)return s;
 const n=JSON.parse(JSON.stringify(s));n.seq++;
 if(a.type==="quit"){n.phase="menu";return n;}
 if(a.type==="choose"){Object.assign(n,{kind:a.kind,game:a.game,seed:a.seed,round:0,level:a.level,score:0,hearts:3,results:[],lastBad:-1000});return init(n);}
 if(a.type==="next"){n.round++;n.game=(n.game+7)%15;if(n.round%15===0)n.level=Math.min(8,n.level+1);n.lastBad=-1000;return init(n);}
 if(a.type==="ready"){n.phase="play";return n;}
 const old=n.t;n.t=a.t;const d=n.d,g=n.game;
 if(g===4&&d.until&&n.t>=d.until){d.open=[];d.until=0;}
 if(g===9)catchItems(n,old);
 if(g===0&&n.t-d.since>=3400){bad(n,"Zu lange gewartet.");d.since=n.t;}
 if(g===12){
  while(d.step<7&&n.t>(d.step*1400+1700)){
   if(!d.resolved.includes(d.step)){d.resolved.push(d.step);bad(n,"Markierung verpasst.");}d.step++;
  }
  if(d.step>=7)finish(n,d.hits>=5);
 }
 if(g===13){
  for(let i=0;i<8;i++)if(!d.resolved.includes(i)&&n.t>2000+i*1050+Math.max(120,210-n.level*12)){d.resolved.push(i);bad(n,"Takt verpasst.");}
  if(d.resolved.length>=8)finish(n,d.hits>=6);
 }
 if(g===8){
  const drift=Math.sin(n.t/850)*.32+Math.sin(n.t/430)*.13;
  d.hold=Math.abs(d.bias+drift)<Math.max(.1,.18-n.level*.01)?d.hold+Math.min(300,n.t-old):0;
  if(d.hold>=2000)finish(n,true);
 }
 if(n.phase!=="play")return n;
 if(n.t>=n.limit){finish(n,false);return n;}
 if(a.type==="tick")return n;
 if(g===0){
  const target=[.63,.43,.72][d.step],speed=.56+n.level*.055+d.step*.07,cycle=((n.t-d.since)/1000*speed)%2,pos=cycle<=1?cycle:2-cycle;
  if(Math.abs(pos-target)<Math.max(.032,.052-n.level*.003))progress(n,3);else{bad(n,"Schnitt daneben.");d.since=n.t;}
 }else if(g===1){
  let blocked=false;const steps=Math.ceil(Math.hypot(a.x-d.x,a.y-d.y)/5);
  for(let j=1;j<=steps;j++)if(hitWall(d.x+(a.x-d.x)*j/steps,d.y+(a.y-d.y)*j/steps)){blocked=true;break;}
  if(blocked){bad(n,"Vorsicht, die Wand!");}else{d.x=clamp(a.x,22,378);d.y=clamp(a.y,22,430);}
  if(Math.hypot(d.x-340,d.y-75)<30)finish(n,true);
 }else if(g===2){
  if(a.i===(d.k+d.step*5)%6)progress(n,3);else bad(n,"Dieser Farbton ist anders.");
 }else if(g===3){
  if(a.i<9){toggle(d.lights,a.i);d.step++;if(d.lights.every(Boolean))finish(n,true);}
 }else if(g===4){
  if(n.t<1500||d.until||a.i>=8||d.matched.includes(a.i)||d.open.includes(a.i))return n;
  d.open.push(a.i);
  if(d.open.length===2){if(d.cards[d.open[0]]===d.cards[d.open[1]]){d.matched.push(...d.open);d.open=[];good(n,"Ein Paar!");if(d.matched.length===8)finish(n,true);}else{d.until=n.t+700;bad(n,"Andere Maserung.");}}
 }else if(g===5){
  const goals=[[0,0],[2,0],[2,2],[0,3]];
  if(!d.placed.includes(a.i)){
   const [x,y]=goals[a.i];
   if(Math.abs(a.x-(55+x*58))<24&&Math.abs(a.y-(65+y*58))<24){d.placed.push(a.i);good(n,"Eingerastet.");if(d.placed.length===4)finish(n,true);}else bad(n,"Schau auf den Umriss.");
  }
 }else if(g===6){
  if(a.type==="release"){d.last=null;return n;}
  const points=[],prev=d.last??{x:a.x,y:a.y},steps=Math.max(1,Math.ceil(Math.hypot(a.x-prev.x,a.y-prev.y)/8));
  for(let j=1;j<=steps;j++)points.push({x:prev.x+(a.x-prev.x)*j/steps,y:prev.y+(a.y-prev.y)*j/steps});
  for(const pt of points){const c=Math.floor((pt.x-32)/28),r=Math.floor((pt.y-60)/30);
   if(c<0||c>=12||r<0||r>=10)continue;
   if(c>=4&&c<8&&r>=2&&r<6){bad(n,"Das Fenster bleibt frei!");continue;}
   const id=r*12+c;if(!d.paint.includes(id))d.paint.push(id);
  }
  d.last={x:a.x,y:a.y};if(d.paint.length>=94)finish(n,true);
 }else if(g===7){
  if(d.angle!==null){let delta=a.angle-d.angle;if(delta>Math.PI)delta-=Math.PI*2;if(delta< -Math.PI)delta+=Math.PI*2;if(Math.abs(delta)<.9)d.spin=Math.max(0,d.spin+delta);}
  d.angle=a.angle;if(d.spin>=Math.PI*5)finish(n,true);
 }else if(g===8){d.bias=(a.x-200)/125;
 }else if(g===9){d.x=clamp(a.x,35,365);
 }else if(g===10){
  const wanted=["left","right","up"][(d.k+d.step*7)%3];if(a.dir===wanted)progress(n,8);else bad(n,"Falsches Regal!");
 }else if(g===11){
  if(a.type==="move")d.x=clamp(a.x,40,360);
  else{const cm=(d.x-40)/320*200,target=[84,136,62][(d.step+d.k)%3];if(Math.abs(cm-target)<=Math.max(3,7-n.level))progress(n,3);else bad(n,"Das Mass stimmt noch nicht.");}
 }else if(g===12){
  const i=d.step,x=65+(i*113+d.k*7)%270,y=100+(i*73)%200;
  if(n.t>=i*1400+800&&!d.resolved.includes(i)&&Math.hypot(a.x-x,a.y-y)<27){d.resolved.push(i);d.hits++;d.step++;good(n,"Dübel sitzt.");if(d.hits>=5)finish(n,true);}
  else bad(n,"Nur in die Markierung bohren!");
 }else if(g===13){
  const candidates=Array.from({length:8},(_,i)=>i).filter(i=>!d.resolved.includes(i)&&i%2===a.i);
  const i=candidates.sort((a,b)=>Math.abs(n.t-2000-a*1050)-Math.abs(n.t-2000-b*1050))[0];
  if(i!==undefined&&Math.abs(n.t-(2000+i*1050))<=Math.max(120,210-n.level*12)){d.resolved.push(i);d.hits++;good(n,"Im Takt!");if(d.resolved.length>=8)finish(n,d.hits>=6);}else bad(n,"Auf die Linie warten.");
 }else if(g===14){
  if(n.t-d.since<2500)return n;
  if(a.i===(d.k+d.step*5)%6)progress(n,3);else bad(n,"Der Gegenstand steht noch da.");
 }
 return n;
}
export function isGameOver(s){return s.phase==="result"&&(s.kind==="single"||s.hearts<=0)?{over:true,winner:null,score:s.score}:{over:false};}
export function viewFor(s,p){return {...JSON.parse(JSON.stringify(s)),spectator:!s.players.includes(p)};}

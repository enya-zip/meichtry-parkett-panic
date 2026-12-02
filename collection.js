import {meta,setup,validateAction,applyAction} from "./logic.js?v=4";
import {draw,cardArt,ITEMS,BINS} from "./games-art.js?v=4";
const $=id=>document.getElementById(id),games=meta.games;
const store={get(k,d=null){try{return localStorage.getItem(k)??d}catch{return d}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
function read(k,d){try{return JSON.parse(store.get(k,JSON.stringify(d)))}catch{return d}}
const uid=store.get("pp:player")||crypto.randomUUID();store.set("pp:player",uid);
const query=new URLSearchParams(location.search);
let state=setup([uid]),screen="cover",paused=true,inRun=false,elapsed=0,lastFrame=0,lastTick=0,roomId="",socket=null,online=false,offline=false,pending=[],phaseKey="",feedbackId=-1;
let sound=store.get("pp:sound","1")!=="0",haptics=store.get("pp:haptics","1")!=="0",reduced=store.get("pp:reduced")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches;
let stats=read("pp:arcade-stats",{stars:Array(15).fill(0),wins:0,bestTour:0,history:[],seen:[]});
if(!Array.isArray(stats.stars))stats={stars:Array(15).fill(0),wins:0,bestTour:0,history:[],seen:[]};
let trainingLevel=Number(store.get("pp:arcade-level","1"))||1;
document.body.classList.toggle("reduced",reduced);
const audio=new SoundEngine();
const shortHints=["Triff die helle Zone. Drei Bretter.","Ziehe das Sofa durch die Durchgänge.","Welcher Farbton ist genau gleich?","Schalte alle neun Lichter ein.","Tippe zwei Karten mit gleichem Muster.","Ziehe jedes Teppichteil auf seinen Umriss.","Streiche die Wand. Lass das Fenster frei.","Kreise im Uhrzeigersinn um die Schraube.","Halte die Blase 2 Sekunden in der Mitte.","Fange Kissen. Weiche den Farbeimern aus.","Glas links · Holz rechts · Textil nach oben","Ziehe das Massband. Zum Prüfen loslassen.","Tippe nur auf die goldene Markierung.","Tippe, wenn der Ring die Linie erreicht.","Präge dir den Raum ein."];
function show(name){
 screen=name;document.querySelector("#app").dataset.screen=name;
 for(const el of document.querySelectorAll("main>.screen"))el.hidden=el.id!==name;
 document.querySelectorAll("#nav button").forEach(b=>{b.classList.toggle("active",b.dataset.screen===name);b.setAttribute("aria-current",b.dataset.screen===name?"page":"false")});
 if(name!=="game"){paused=true;audio.stop();}
 if(name==="games")gallery();
 if(name==="records")records();
 if(name==="settings")settings();
 updateHome();
}
function updateHome(){
 $("homeStars").textContent=stats.stars.reduce((a,b)=>a+b,0)+" / 45 Sterne";
 $("resume").hidden=!["brief","play"].includes(state.phase);
}
function gallery(){
 const host=$("gameGrid");host.replaceChildren();
 games.forEach((g,i)=>{const b=document.createElement("button");b.className="game-card";b.dataset.game=i;
 const canvas=document.createElement("canvas");canvas.setAttribute("aria-hidden","true");cardArt(canvas,i);
 const info=document.createElement("div");info.className="card-info";
 const title=document.createElement("strong");title.textContent=g.name;
 const tag=document.createElement("small");tag.textContent=g.control+" · "+g.seconds+" Sek.";
 const stars=document.createElement("span");stars.className="mini-stars";stars.textContent=(stats.stars[i]||0)+" / 3 Sterne";
 info.append(title,tag,stars);b.append(canvas,info);b.onclick=()=>startGame(i,"single");host.append(b);});
}
function records(){
 $("bestTour").textContent=stats.bestTour.toLocaleString("de-CH");$("totalStars").textContent=stats.stars.reduce((a,b)=>a+b,0)+" / 45";$("wins").textContent=stats.wins;
 const host=$("history");host.replaceChildren();
 if(!stats.history.length){const p=document.createElement("p");p.textContent="Deine erste Bestleistung wartet. Wähle ein Spiel und leg los.";host.append(p);}
 for(const h of stats.history.slice(0,8)){const div=document.createElement("div");div.className="history-row";const title=document.createElement("b");title.textContent=games[h.game]?.name;const span=document.createElement("span");span.textContent=h.win?h.stars+" Sterne · "+h.points+" Pkt.":"Noch offen";div.append(title,span);host.append(div);}
 const old=Number(store.get("pp:best","0"));$("legacyRecord").textContent=old?"Dein früherer Parkett-Rekord: "+old.toLocaleString("de-CH")+" Punkte.":"";
}
function settings(){$("settingSound").checked=sound;$("settingHaptics").checked=haptics;$("settingMotion").checked=reduced;$("level").value=String(trainingLevel);}
function soundButton(){$("sound").textContent=sound?"Ton an":"Ton aus";$("sound").setAttribute("aria-pressed",String(sound));}
function save(){store.set("pp:arcade-save",JSON.stringify({state,roomId}));}
function recordResult(){
 if(state.spectator)return;
 const key=roomId+":"+state.round+":"+state.game;if(stats.seen.includes(key))return;
 stats.seen.push(key);stats.seen=stats.seen.slice(-100);
 const last=state.results.at(-1);if(!last)return;
 stats.history.unshift(last);stats.history=stats.history.slice(0,20);
 if(state.success){stats.wins++;stats.stars[state.game]=Math.max(stats.stars[state.game]||0,state.stars);}
 if(state.kind==="tour")stats.bestTour=Math.max(stats.bestTour,state.score);
 store.set("pp:arcade-stats",JSON.stringify(stats));updateHome();
}
function connect(){
 if(socket){const old=socket;socket=null;old.close();}
 const ws=new WebSocket((location.protocol==="https:"?"wss:":"ws:")+"//"+location.host+"/ws/"+roomId);socket=ws;online=false;offline=false;
 ws.onopen=()=>{if(socket!==ws)return;online=true;ws.send(JSON.stringify({type:"join",playerId:uid}));for(const a of pending)ws.send(JSON.stringify({type:"action",action:a}));pending=[];};
 ws.onmessage=e=>{if(socket!==ws||offline||e.data==="__pong")return;let m;try{m=JSON.parse(e.data)}catch{return;}
  if(m.type==="state"&&m.view?.v===4&&m.view.seq>=state.seq){state=m.view;elapsed=Math.max(elapsed,state.t);save();if(inRun)updateUI();}
  if(m.type==="error"){offline=true;online=false;pending=[];console.warn("Spielverbindung:",m.error);}
 };
 ws.onclose=()=>{if(socket===ws){online=false;offline=true;pending=[];}};ws.onerror=()=>{};
}
setInterval(()=>{if(online&&socket?.readyState===1)socket.send("__ping");},25000);
function act(a){
 if(state.spectator)return;
 const action={...a,seq:state.seq};
 if(!validateAction(state,uid,action).ok)return;
 state=applyAction(state,uid,action);elapsed=Math.max(elapsed,state.t);
 if(online&&!offline&&socket?.readyState===1)socket.send(JSON.stringify({type:"action",action}));
 else if(!offline)pending.push(action);
 save();updateUI();
}
function input(type,values={}){if(screen!=="game"||paused||state.phase!=="play"||state.spectator)return;act({type,t:Math.min(state.limit,Math.max(state.t,Math.round(elapsed))),...values});}
function startGame(id,kind){
 audio.ensure();state=setup([uid]);elapsed=0;lastTick=0;phaseKey="";feedbackId=-1;pending=[];paused=true;inRun=true;
 roomId="pp4-"+crypto.randomUUID().slice(0,18);connect();
 act({type:"choose",game:id,kind,seed:Math.floor(Math.random()*999999),level:kind==="tour"?1:trainingLevel});
}
function buildControls(){
 const host=$("controls");host.replaceChildren();host.className="";
 const button=(label,fn)=>{const b=document.createElement("button");b.textContent=label;b.addEventListener("pointerdown",e=>{e.preventDefault();fn()});b.addEventListener("click",e=>{if(e.detail===0)fn()});host.append(b);return b;};
 if(state.game===0)button("JETZT SCHNEIDEN",()=>input("tap",{i:0}));
 if(state.game===10){button("GLAS · LINKS",()=>input("swipe",{dir:"left"}));button("TEXTIL · OBEN",()=>input("swipe",{dir:"up"}));button("HOLZ · RECHTS",()=>input("swipe",{dir:"right"}));}
 if(state.game===13){button("LINKS",()=>input("tap",{i:0}));button("RECHTS",()=>input("tap",{i:1}));}
 if(state.game===14){host.className="choices";ITEMS.forEach((item,i)=>{const b=button(item,()=>input("tap",{i}));b.dataset.choice=i;});}
}
function updateUI(){
 if(!inRun)return;
 const key=state.phase+":"+state.game+":"+state.round;
 if(key!==phaseKey){phaseKey=key;
  if(state.phase==="brief"){
   elapsed=0;lastTick=0;ui={};cardArt($("preview"),state.game);
   $("briefKicker").textContent=state.kind==="tour"?"TOUR · AUFGABE "+(state.round+1)+" · NIVEAU "+state.level:"DEIN TRAINING · NIVEAU "+state.level;
   $("briefTitle").textContent=games[state.game].name;$("controlTag").textContent=games[state.game].control;$("briefHint").textContent=games[state.game].hint;$("briefTime").textContent=Math.round(state.limit/1000)+" Sekunden";$("briefRule").textContent=[3,7,8].includes(state.game)?"Nur das Zeitlimit zählt":"3 Fehler pro Aufgabe";show("brief");
  }else if(state.phase==="play"){show("game");paused=!!state.spectator;lastFrame=0;buildControls();resize();audio.play();}
  else if(state.phase==="result"){ui={};paused=true;audio.stop();recordResult();cardArt($("resultArt"),state.game);$("resultKicker").textContent=games[state.game].name.toUpperCase();$("resultTitle").textContent=state.success?"Das ist Wohngefühl.":"Noch eine Chance?";
   $("stars").innerHTML=Array.from({length:3},(_,i)=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="'+(i<state.stars?'earned':'')+'"><path d="m12 2 3 6.5 7 .9-5.2 5 1.4 7L12 18l-6.2 3.4 1.4-7L2 9.4l7-.9Z"/></svg>').join("");$("stars").setAttribute("aria-label",state.stars+" von 3 Sternen");
   $("resultPoints").textContent="+"+(state.results.at(-1)?.points??0);$("resultText").textContent=state.success?"Aufgabe geschafft. Gut gemacht.":state.mistakes>=3?"Drei Fehler. Im Training kannst du gleich nochmals üben.":"Die Zeit ist abgelaufen. Versuch es nochmals.";
   $("tourStatus").textContent=state.kind==="tour"?state.score.toLocaleString("de-CH")+" Tour-Punkte · "+state.hearts+" Leben übrig":"Dein bestes Ergebnis: "+stats.stars[state.game]+" / 3 Sterne";
   $("next").textContent=state.kind!=="tour"?"TOUR STARTEN":state.hearts>0?"NÄCHSTE AUFGABE":"NEUE TOUR";show("result");
  }
 }
 if(state.phase==="play"){
  $("roundLabel").textContent=(state.kind==="tour"?"TOUR "+(state.round+1):"TRAINING")+" · NIVEAU "+state.level;
  $("gameTitle").textContent=games[state.game].name;$("chances").textContent=[3,7,8].includes(state.game)?"Zeit-Challenge":(3-state.mistakes)+" Chancen";$("gameScore").textContent=state.score.toLocaleString("de-CH")+" Pkt.";
  $("spectator").hidden=!state.spectator;$("taskHint").textContent=shortHints[state.game];
 }
 if(state.feedback&&state.feedback.id!==feedbackId){
  feedbackId=state.feedback.id;const f=$("feedback");f.textContent=state.feedback.text;f.classList.toggle("bad",state.feedback.kind==="bad");f.classList.add("show");
  clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>f.classList.remove("show"),850);
  audio.fx(state.feedback.kind==="good"?"perfect":"miss");if(haptics&&!reduced)navigator.vibrate?.(state.feedback.kind==="good"?15:[20,30,20]);
 }
}
let feedbackTimer;
function pauseGame(){
 if(screen!=="game"||state.phase!=="play")return;paused=true;audio.stop();ui={};$("overlay").hidden=false;$("pauseHint").textContent=games[state.game].hint;$("continue").focus();
}
function resumeGame(){$("overlay").hidden=true;paused=false;lastFrame=0;audio.play();}
function home(name="home"){$("overlay").hidden=true;inRun=false;paused=true;ui={};show(name);}
$("enter").onclick=()=>{audio.ensure();show("home");};
$("tour").onclick=()=>startGame(0,"tour");$("browse").onclick=()=>show("games");
$("resume").onclick=()=>{inRun=true;phaseKey="";updateUI();};
$("ready").onclick=()=>{elapsed=0;lastTick=0;act({type:"ready"});};$("briefBack").onclick=()=>home();
$("pause").onclick=pauseGame;$("continue").onclick=resumeGame;$("quit").onclick=()=>home();
$("resultHome").onclick=()=>home("games");
$("again").onclick=()=>startGame(state.game,"single");
$("next").onclick=()=>{if(state.kind==="tour"&&state.hearts>0){elapsed=0;lastTick=0;act({type:"next"});}else startGame(0,"tour");};
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>home(b.dataset.screen));
function setSound(value){sound=value;store.set("pp:sound",sound?"1":"0");audio.ensure();audio.set();soundButton();settings();}
$("sound").onclick=()=>setSound(!sound);$("settingSound").onchange=e=>setSound(e.target.checked);
$("settingHaptics").onchange=e=>{haptics=e.target.checked;store.set("pp:haptics",haptics?"1":"0");};
$("settingMotion").onchange=e=>{reduced=e.target.checked;store.set("pp:reduced",reduced?"1":"0");document.body.classList.toggle("reduced",reduced);};
$("level").onchange=e=>{trainingLevel=Number(e.target.value);store.set("pp:arcade-level",String(trainingLevel));};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&screen==="game")pauseGame();lastFrame=0;});
window.addEventListener("blur",()=>{if(screen==="game"&&!paused)pauseGame();});
document.addEventListener("contextmenu",e=>{if(e.target.closest("#game"))e.preventDefault();});
document.addEventListener("keydown",e=>{
 if(!$("overlay").hidden){if(e.key==="Escape")resumeGame();if(e.key==="Tab"){const b=[...$("overlay").querySelectorAll("button")],first=b[0],last=b.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}
 if(screen==="game"&&(e.key==="Escape"||e.key==="p")){pauseGame();return;}
 if(screen==="game"&&e.code==="Space"&&state.game===0){e.preventDefault();if(!e.repeat)input("tap",{i:0});}
 if(screen==="game"&&state.game===13&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();if(!e.repeat)input("tap",{i:e.key==="ArrowLeft"?0:1});}
});
const canvas=$("stage"),ctx=canvas.getContext("2d");
let cw=400,ch=460,scale=1,ox=0,oy=0,dpr=1,ui={},down=null,lastMove=0;
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;cw=r.width;ch=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);scale=Math.min(cw/400,ch/460);ox=(cw-400*scale)/2;oy=(ch-460*scale)/2;}
new ResizeObserver(resize).observe(canvas);
function point(e){const r=canvas.getBoundingClientRect();return {x:Math.max(0,Math.min(400,(e.clientX-r.left-ox)/scale)),y:Math.max(0,Math.min(460,(e.clientY-r.top-oy)/scale))};}
function movement(p){
 if([1,6,8,9,11].includes(state.game))input("move",p);
 if(state.game===7&&Math.hypot(p.x-200,p.y-220)>40)input("turn",{angle:Math.atan2(p.y-220,p.x-200)});
 if(state.game===5&&ui.drag){ui.drag.x=p.x-down.offsetX;ui.drag.y=p.y-down.offsetY;}
 ui.pointer=p;
}
canvas.addEventListener("pointerdown",e=>{
 if(paused||state.spectator||state.phase!=="play")return;e.preventDefault();canvas.setPointerCapture(e.pointerId);const p=point(e);down={...p,id:e.pointerId};
 const g=state.game;
 if(g===1&&Math.hypot(p.x-state.d.x,p.y-state.d.y)>55){down=null;return;}
 if(g===5){
  const id=BINS.findIndex(([x,y],i)=>!state.d.placed.includes(i)&&p.x>=x-10&&p.x<x+65&&p.y>=y-10&&p.y<y+65);
  if(id<0){down=null;return;}down.offsetX=p.x-BINS[id][0];down.offsetY=p.y-BINS[id][1];ui.drag={id,x:BINS[id][0],y:BINS[id][1]};
 }else if([1,6,7,8,9,11].includes(g))movement(p);
 else if(g===0)input("tap",{i:0});
 else if(g===2){const col=Math.floor((p.x-35)/115),row=Math.floor((p.y-230)/100);if(col>=0&&col<3&&row>=0&&row<2)input("tap",{i:row*3+col});}
 else if(g===3){const col=Math.round((p.x-90)/110),row=Math.round((p.y-110)/115);if(col>=0&&col<3&&row>=0&&row<3)input("tap",{i:row*3+col});}
 else if(g===4){const col=Math.floor((p.x-35)/87),row=Math.floor((p.y-82)/147);if(col>=0&&col<4&&row>=0&&row<2)input("tap",{i:row*4+col});}
 else if(g===12)input("tap",{i:0,...p});
 else if(g===13&&p.y>370)input("tap",{i:p.x<200?0:1});
});
canvas.addEventListener("pointermove",e=>{if(!down||paused)return;e.preventDefault();const p=point(e);if(performance.now()-lastMove<25&&state.game!==5)return;lastMove=performance.now();movement(p);});
function release(e,cancel=false){
 if(!down)return;const p=point(e);
 if(!cancel&&!paused){
  if([1,5,6,7,8,9].includes(state.game))movement(p);
  if(state.game===5&&ui.drag)input("drop",{i:ui.drag.id,x:Math.max(0,Math.min(400,ui.drag.x)),y:Math.max(0,Math.min(460,ui.drag.y))});
  if(state.game===10){const dx=p.x-down.x,dy=p.y-down.y;if(Math.hypot(dx,dy)>35)input("swipe",{dir:Math.abs(dy)>Math.abs(dx)&&dy<0?"up":dx<0?"left":"right"});}
  if(state.game===11){input("move",p);input("release");}
 }
 if(state.game===6)input("release");down=null;ui={};
 if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
}
canvas.addEventListener("pointerup",e=>release(e));canvas.addEventListener("pointercancel",e=>release(e,true));
function frame(now){
 const dt=lastFrame?Math.min(50,now-lastFrame):0;lastFrame=now;
 if(screen==="game"){
  if(!paused&&state.phase==="play"&&!state.spectator){
   elapsed=Math.min(state.limit,elapsed+dt);
   if(elapsed-lastTick>=180||elapsed>=state.limit){lastTick=elapsed;input("tick");}
  }
  const t=state.spectator?state.t:elapsed;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);ctx.fillStyle="#e5ddc6";ctx.fillRect(0,0,cw,ch);if([8,9,10,14].includes(state.game)){ctx.fillStyle="#dce0ce";ctx.fillRect(0,0,cw,ch);ctx.fillStyle="#b88e60";ctx.fillRect(0,oy+300*scale,cw,ch);}ctx.translate(ox,oy);ctx.scale(scale,scale);draw(ctx,state,t,ui);
  $("time").textContent=(Math.max(0,state.limit-t)/1000).toFixed(1)+" s";$("timeFill").style.transform="scaleX("+Math.max(0,1-t/state.limit)+")";$("timeFill").classList.toggle("urgent",t/state.limit>.75);
  if(state.game===14){const peek=t-state.d.since<2500;$("taskHint").textContent=peek?"Einprägen …":"Was fehlt? Wähle den Gegenstand.";document.querySelectorAll("#controls button").forEach(b=>b.disabled=peek);}
 }
 requestAnimationFrame(frame);
}
function viewport(){document.documentElement.style.setProperty("--vh",Math.round(visualViewport?.height||innerHeight)+"px");}
viewport();visualViewport?.addEventListener("resize",viewport);window.addEventListener("resize",viewport);
const saved=read("pp:arcade-save",null);
if(saved?.state?.v===4&&saved.state.players?.[0]===uid&&saved.roomId&&/^[a-zA-Z0-9_-]{1,64}$/.test(saved.roomId)){state=saved.state;roomId=saved.roomId;elapsed=state.t;connect();}
if(query.has("room")&&/^[a-zA-Z0-9_-]{1,64}$/.test(query.get("room"))){state=setup([uid]);roomId=query.get("room");inRun=true;connect();}
if(query.has("debug"))window.__arcade={get state(){return state},get elapsed(){return elapsed},get screen(){return screen},get paused(){return paused},start:startGame,action:act,get online(){return online}};
soundButton();show("cover");requestAnimationFrame(frame);


function SoundEngine(){
 this.ctx=null;this.master=null;this.timer=null;this.step=0;this.next=0;this.clickBuffer=null;
 this.ensure=()=>{if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.ctx=new A();this.master=this.ctx.createGain();this.master.gain.value=sound?.32:0;this.master.connect(this.ctx.destination);fetch("./assets/click.mp3").then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&this.ctx.decodeAudioData(b)).then(b=>this.clickBuffer=b).catch(()=>{})}this.ctx.resume().catch(()=>{})};
 this.note=(hz,when,dur,gain,type="sine")=>{if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(gain,when+.008);g.gain.exponentialRampToValueAtTime(.0001,when+dur);o.connect(g);g.connect(this.master);o.start(when);o.stop(when+dur+.02)};
 this.play=()=>{this.ensure();if(!this.ctx||this.timer||!sound)return;this.next=this.ctx.currentTime+.07;this.timer=setInterval(()=>{while(this.next<this.ctx.currentTime+.15){this.schedule(this.step++,this.next);this.next+=60/108/2}},70)};
 this.schedule=(step,t)=>{const chords=[[261.63,329.63,392,523.25],[220,261.63,329.63,440],[174.61,220,261.63,349.23],[196,246.94,293.66,392]];const bar=Math.floor(step/8),c=chords[Math.floor(bar/2)%4],p=step%8,phrase=Math.floor(bar/8)%12;
 if(p===0||p===4)this.note(c[0]/2,t,.26,.16,"sine");
 if(p===2||p===6){this.note(180,t,.035,.08,"triangle");this.note(1020,t,.025,.018)}
 if((p+phrase)%3!==2){const ix=(p*3+phrase)%c.length;this.note(c[ix]*(phrase%3===2?2:1),t,.18,.073,"sine");this.note(c[ix]*2,t,.06,.012)}
 };
 this.stop=()=>{clearInterval(this.timer);this.timer=null};
 this.set=()=>{if(this.master)this.master.gain.setTargetAtTime(sound?.32:0,this.ctx.currentTime,.06);if(sound&&screen==="game"&&!paused)this.play();if(!sound)this.stop()};
 this.fx=kind=>{if(!sound)return;this.ensure();if(!this.ctx)return;const t=this.ctx.currentTime;
 if((kind==="perfect"||kind==="good")&&this.clickBuffer){const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=this.clickBuffer;g.gain.value=.65;s.connect(g);g.connect(this.master);s.start()}
 if(kind==="perfect"){this.note(659,t,.2,.24);this.note(830,t+.07,.21,.18);this.note(988,t+.13,.24,.15)}
 else if(kind==="good"){this.note(392,t,.08,.25,"triangle");this.note(523,t+.04,.13,.14)}
 else if(kind==="pet"){this.note(480,t,.18,.13);this.note(600,t+.1,.2,.13)}
 else if(kind==="reveal"){[523,659,784,1047].forEach((n,i)=>this.note(n,t+i*.1,.4,.2))}
 else if(kind==="miss"||kind==="timeout"){this.note(180,t,.18,.14,"triangle");this.note(130,t+.1,.16,.1)}
 };
}

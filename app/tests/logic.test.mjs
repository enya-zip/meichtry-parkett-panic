import assert from "node:assert/strict";
import {meta,setup,validateAction,applyAction,isGameOver,viewFor} from "../src/logic.js";
const p="tester";
export function start(game,kind="single",seed=17,level=1){let s=setup([p]);s=applyAction(s,p,{type:"choose",seq:s.seq,game,kind,seed,level});return applyAction(s,p,{type:"ready",seq:s.seq});}
export function solution(s){
 const actions=[];const go=a=>{a={...a,seq:s.seq,t:a.t??s.t};assert.equal(validateAction(s,p,a).ok,true,JSON.stringify(a));actions.push(a);s=applyAction(s,p,a);};const g=s.game;
 if(g===0)for(let i=0;i<3;i++)go({type:"tap",i:0,t:s.d.since+Math.round([.63,.43,.72][i]/(.56+s.level*.055+i*.07)*1000)});
 if(g===1)for(const [x,y] of [[340,385],[340,225],[55,225],[55,75],[340,75]])go({type:"move",x,y});
 if(g===2)for(let i=0;i<3;i++)go({type:"tap",i:(s.d.k+s.d.step*5)%6});
 if(g===3)for(const i of [0,4,8])go({type:"tap",i:(i+s.d.k)%9});
 if(g===4){go({type:"tick",t:1500});for(let v=0;v<4;v++)for(let i=0;i<8;i++)if(s.d.cards[i]===v)go({type:"tap",i});}
 if(g===5)for(const [i,x,y] of [[0,55,65],[1,171,65],[2,171,181],[3,55,239]])go({type:"drop",i,x,y});
 if(g===6){for(let r=0;r<10&&s.phase==="play";r++)for(let c=0;c<12&&s.phase==="play";c++){if(c>=4&&c<8&&r>=2&&r<6)continue;go({type:"move",x:32+c*28+14,y:60+r*30+15});if(s.phase==="play")go({type:"release"});}}
 if(g===7)for(let angle=0;angle<=Math.PI*5+.3&&s.phase==="play";angle+=.2)go({type:"turn",angle:Math.atan2(Math.sin(angle),Math.cos(angle))});
 if(g===8)for(let t=0;t<=2400&&s.phase==="play";t+=100){go({type:"move",t,x:200-(Math.sin((t+100)/850)*.32+Math.sin((t+100)/430)*.13)*125,y:375});go({type:"tick",t:t+100});}
 if(g===9)for(let i=0;i<9;i++){const t=1900+i*1100,x=55+(i*103+s.d.k*13)%290;go({type:"move",t:t-1,x:i%3===2?(x<200?365:35):x,y:385});go({type:"tick",t});}
 if(g===10)for(let i=0;i<8;i++)go({type:"swipe",dir:["left","right","up"][(s.d.k+s.d.step*7)%3]});
 if(g===11)for(let i=0;i<3;i++){go({type:"move",x:40+[84,136,62][(s.d.step+s.d.k)%3]/200*320,y:220});go({type:"release"});}
 if(g===12)for(let i=0;i<5;i++)go({type:"tap",i:0,t:i*1400+1000,x:65+(i*113+s.d.k*7)%270,y:100+(i*73)%200});
 if(g===13)for(let i=0;i<8;i++)go({type:"tap",i:i%2,t:2000+i*1050});
 if(g===14)for(let i=0;i<3;i++)go({type:"tap",i:(s.d.k+s.d.step*5)%6,t:s.d.since+2600});
 assert.equal(s.phase,"result",meta.games[g].name+" must finish");assert.equal(s.success,true,meta.games[g].name+" must be winnable");
 return {state:s,actions};
}
let count=0;
for(let g=0;g<15;g++){for(const seed of [17,152,8451])for(const level of [1,5,8])assert.equal(solution(start(g,"single",seed,level)).state.stars,3,"three stars must be attainable in game "+g);console.log("PASS playable at all levels: "+meta.games[g].name);count++;}
for(let g=0;g<15;g++){const s=start(g);const n=applyAction(s,p,{type:"tick",seq:s.seq,t:s.limit});assert.equal(n.success,false);assert.equal(n.hearts,2);assert.equal(n.phase,"result");}
console.log("PASS timeout in all 15 games");count++;
let s=start(0,"tour");const visited=new Set();
for(let i=0;i<15;i++){visited.add(s.game);const solved=solution(s);s=solved.state;assert.equal(isGameOver(s).over,false);s=applyAction(s,p,{type:"next",seq:s.seq});s=applyAction(s,p,{type:"ready",seq:s.seq});}
assert.equal(visited.size,15);assert.equal(s.level,2);console.log("PASS full tour has 15 unique games then increases difficulty");count++;
s=start(0,"tour");for(let i=0;i<3;i++){s=applyAction(s,p,{type:"tick",seq:s.seq,t:s.limit});if(i<2){s=applyAction(s,p,{type:"next",seq:s.seq});s=applyAction(s,p,{type:"ready",seq:s.seq});}}assert.equal(s.hearts,0);assert.equal(isGameOver(s).over,true);assert.equal(validateAction(s,p,{type:"next",seq:s.seq}).ok,false);console.log("PASS tour ends after three lost games");count++;
s=start(1);const snapshot=JSON.stringify(s),a={type:"move",seq:s.seq,t:10,x:340,y:75};const collided=applyAction(s,p,a);assert.equal(collided.d.x,55);assert.equal(collided.mistakes,1);assert.equal(JSON.stringify(s),snapshot);assert.deepEqual(collided,applyAction(s,p,a));console.log("PASS sofa cannot teleport through walls; rules are immutable and deterministic");count++;
for(const action of [null,[],{type:"choose",game:20},{type:"move",seq:s.seq,t:10,x:Infinity,y:10},{type:"tap",seq:s.seq,t:10,i:0},{type:"move",seq:s.seq,t:-10,x:50,y:50}])assert.equal(validateAction(s,p,action).ok,false);
assert.equal(validateAction(s,"watcher",a).ok,false);const v=viewFor(s,"watcher");v.players.push("bad");assert.equal(s.players.length,1);assert.equal(v.spectator,true);console.log("PASS malformed input and spectators rejected; views isolated");count++;
console.log(count+" checks passed.");

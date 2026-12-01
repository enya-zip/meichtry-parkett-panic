import {SELF} from "cloudflare:test";
import {expect,it} from "vitest";
async function open(room:string,id:string){
 const res=await SELF.fetch("https://game.test/ws/"+room,{headers:{Upgrade:"websocket"}});
 expect(res.status).toBe(101);const ws=res.webSocket!;ws.accept();const frames:any[]=[];
 ws.addEventListener("message",(e:MessageEvent)=>{if(e.data!=="__pong")try{frames.push(JSON.parse(String(e.data)))}catch{}});
 ws.send(JSON.stringify({type:"join",playerId:id}));
 const next=async(pred:(f:any)=>boolean)=>{for(let i=0;i<100;i++){const ix=frames.findIndex(pred);if(ix>=0)return frames.splice(ix,1)[0];await scheduler.wait(10)}throw new Error("frame timeout")};
 return {ws,next,send:(m:unknown)=>ws.send(JSON.stringify(m))};
}
const room=()=>"arcade-test-"+crypto.randomUUID().slice(0,12);
const choose=(seq:number)=>({type:"choose",seq,game:2,kind:"tour",seed:17,level:1});
it("opens a single-player collection",async()=>{const a=await open(room(),"a");const f=await a.next(f=>f.type==="state");expect(f.view.v).toBe(4);expect(f.view.phase).toBe("menu");expect(f.view.hearts).toBe(3);a.ws.close()});
it("syncs selected games to spectators and rejects their input",async()=>{const r=room(),a=await open(r,"a");await a.next(f=>f.type==="state");const b=await open(r,"b");await b.next(f=>f.type==="state");b.send({type:"action",action:choose(0)});expect((await b.next(f=>f.type==="error")).error).toBe("spectators cannot act");a.send({type:"action",action:choose(0)});const f=await b.next(f=>f.type==="state"&&f.view.phase==="brief");expect(f.view.game).toBe(2);expect(f.view.spectator).toBe(true);a.ws.close();b.ws.close()});
it("persists the current game and keeps rooms isolated",async()=>{const r=room(),a=await open(r,"a");await a.next(f=>f.type==="state");a.send({type:"action",action:choose(0)});await a.next(f=>f.type==="state"&&f.view.phase==="brief");a.ws.close();const b=await open(r,"a");expect((await b.next(f=>f.type==="state")).view.game).toBe(2);const c=await open(room(),"c");expect((await c.next(f=>f.type==="state")).view.phase).toBe("menu");b.ws.close();c.ws.close()});
it("rejects stale sequences and invalid controls",async()=>{const a=await open(room(),"a");await a.next(f=>f.type==="state");a.send({type:"action",action:choose(0)});await a.next(f=>f.type==="state"&&f.view.seq===1);a.send({type:"action",action:choose(0)});expect((await a.next(f=>f.type==="error")).error).toBe("invalid or stale action");a.send({type:"action",action:{type:"ready",seq:1}});await a.next(f=>f.type==="state"&&f.view.phase==="play");a.send({type:"action",action:{type:"move",seq:2,t:0,x:10,y:10}});expect((await a.next(f=>f.type==="error")).error).toBe("wrong control");a.ws.close()});
it("reset returns to a clean collection",async()=>{const a=await open(room(),"a");await a.next(f=>f.type==="state");a.send({type:"action",action:choose(0)});await a.next(f=>f.type==="state"&&f.view.phase==="brief");a.send({type:"reset"});const n=await a.next(f=>f.type==="state"&&f.view.phase==="menu");expect(n.view.score).toBe(0);expect(n.view.results).toEqual([]);a.ws.close()});

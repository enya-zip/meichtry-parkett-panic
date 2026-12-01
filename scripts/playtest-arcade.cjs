const {chromium}=require('/usr/local/lib/node_modules/playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8894/?debug=1');
const state=()=>p.evaluate(()=>__arcade.state),wait=ms=>p.waitForTimeout(ms);
async function pt(x,y){return p.locator('#stage').evaluate((el,{x,y})=>{const r=el.getBoundingClientRect(),s=Math.min(r.width/400,r.height/460);return {x:r.left+(r.width-400*s)/2+x*s,y:r.top+(r.height-460*s)/2+y*s}},{x,y})}
async function tap(x,y){const q=await pt(x,y);await p.touchscreen.tap(q.x,q.y);}
async function move(x,y){const q=await pt(x,y);await p.mouse.move(q.x,q.y);await wait(28);}
async function drag(x,y,points){await move(x,y);await p.mouse.down();for(const q of points)await move(...q);await p.mouse.up();}
const done=[];
for(let g=0;g<15;g++){
 await p.evaluate(g=>__arcade.start(g,'single'),g);await p.locator('#ready').tap();let s=await state();
 if(g===0){for(let i=0;i<3;i++){await p.waitForFunction(()=>{const s=__arcade.state,d=s.d,v=((__arcade.elapsed-d.since)/1000*(.56+s.level*.055+d.step*.07))%2,pos=v<1?v:2-v;return Math.abs(pos-[.63,.43,.72][d.step])<.018});await p.locator('#controls button').tap();}}
 if(g===1)await drag(55,385,[[340,385],[340,225],[55,225],[55,75],[340,75]]);
 if(g===2)for(let i=0;i<3;i++){s=await state();const n=(s.d.k+s.d.step*5)%6;await tap(80+n%3*115,260+Math.floor(n/3)*100);}
 if(g===3)for(const i of [0,4,8]){const n=(i+s.d.k)%9;await tap(90+n%3*110,110+Math.floor(n/3)*115);}
 if(g===4){await p.waitForFunction(()=>__arcade.elapsed>=1500);for(let v=0;v<4;v++)for(let i=0;i<8;i++)if(s.d.cards[i]===v)await tap(70+i%4*87,130+Math.floor(i/4)*147);}
 if(g===5){for(const [i,x,y] of [[0,55,65],[1,171,65],[2,171,181],[3,55,239]]){const bins=[[45,380],[145,380],[245,380],[330,380]];await drag(bins[i][0]+10,390,[[x+10,y+10]]);}}
 if(g===6){for(let r=0;r<10&&(await state()).phase==='play';r++)for(let c=0;c<12&&(await state()).phase==='play';c++){if(c>=4&&c<8&&r>=2&&r<6)continue;await tap(46+c*28,75+r*30);}}
 if(g===7){await move(304,220);await p.mouse.down();for(let a=.2;a<Math.PI*5+.4&&(await state()).phase==='play';a+=.2)await move(200+104*Math.cos(a),220+104*Math.sin(a));await p.mouse.up();}
 if(g===8){await move(200,375);await p.mouse.down();for(let i=0;i<70&&(await state()).phase==='play';i++){const t=await p.evaluate(()=>__arcade.elapsed+100);await move(200-(Math.sin(t/850)*.32+Math.sin(t/430)*.13)*125,375);await wait(55);}await p.mouse.up();}
 if(g===9){await move(200,385);await p.mouse.down();for(let i=0;i<9;i++){await p.waitForFunction(end=>__arcade.elapsed>=end-230,1900+i*1100);const x=55+(i*103+s.d.k*13)%290;await move(i%3===2?(x<200?365:35):x,385);}await p.waitForFunction(()=>__arcade.state.phase==='result');await p.mouse.up();}
 if(g===10)for(let i=0;i<8;i++){const n=(s.d.k+i*7)%3;if(i===0)await drag(200,230,[n===0?[60,230]:n===1?[340,230]:[200,80]]);else await p.locator('#controls button').nth([0,2,1][n]).tap();}
 if(g===11)for(let i=0;i<3;i++){const target=[84,136,62][(i+s.d.k)%3],x=40+target/200*320;await drag(55,220,[[x,220]]);}
 if(g===12)for(let i=0;i<5;i++){await p.waitForFunction(t=>__arcade.elapsed>=t,i*1400+900);await tap(65+(i*113+s.d.k*7)%270,100+(i*73)%200);}
 if(g===13)for(let i=0;i<8;i++){await p.waitForFunction(t=>__arcade.elapsed>=t,2000+i*1050-35);await p.locator('#controls button').nth(i%2).tap();}
 if(g===14)for(let i=0;i<3;i++){await p.waitForFunction(()=>__arcade.elapsed-__arcade.state.d.since>=2500);await p.locator('#controls button').nth((s.d.k+i*5)%6).tap();}
 s=await state();assert.equal(s.phase,'result','game '+g+' phase');assert.equal(s.success,true,'game '+g+' success '+JSON.stringify(s));done.push(g);console.log('PASS browser controls '+g);
}
assert.deepEqual(errors,[]);console.log(JSON.stringify({allGames:done.length,errors}));await b.close()})().catch(e=>{console.error(e);process.exit(1)});

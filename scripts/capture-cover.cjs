const {chromium}=require('/usr/local/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1500,height:1000},deviceScaleFactor:1});await p.goto('http://127.0.0.1:8894/');await p.addStyleTag({content:`
#app{max-width:none;width:100%;height:100vh}
.cover-art{left:auto;right:0;width:1000px;object-position:50% 65%;animation:none}
.shade{background:linear-gradient(90deg,#142b1f 0%,#142b1f 32%,#142b1fe0 45%,#142b1f77 60%,transparent 80%)}
.cover-logo{width:250px;left:80px;top:75px}
.cover-title{top:340px;left:70px;width:760px;text-align:left}
.cover-title h1{font-size:150px;letter-spacing:-7px;line-height:.94;margin-top:28px;text-shadow:0 5px #987243,0 11px #65492a,0 20px 35px #0008}
.cover-title>span{font-size:17px;letter-spacing:4px}.cover-title p{font-size:25px;margin-top:35px}
.cover-bottom{left:80px;right:auto;bottom:70px}.cover-bottom button{display:none}.cover-bottom small{font-size:15px;letter-spacing:1.3px}
`});await p.evaluate(()=>document.fonts.ready);await p.locator('.cover-art').evaluate(img=>img.decode());await p.screenshot({path:'app/public/assets/arcade-cover.jpg',type:'jpeg',quality:90});await p.setViewportSize({width:1500,height:785});await p.addStyleTag({content:'.cover-title{top:255px}.cover-title h1{font-size:133px}.cover-logo{top:45px}.cover-bottom{bottom:40px}'});await p.screenshot({path:'app/public/assets/arcade-og.jpg',type:'jpeg',quality:90});await b.close()})().catch(e=>{console.error(e);process.exit(1)});

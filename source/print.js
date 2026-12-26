// Prints one HTML file to PDF through headless Chrome's DevTools protocol (no installs needed).
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const [,,src,out,foot]=process.argv;
(async()=>{
 const prof=fs.mkdtempSync(path.join(os.tmpdir(),'pr-'));
 const c=spawn('google-chrome',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+prof,'about:blank'],{stdio:['ignore','ignore','pipe']});
 try{
  const ws=await new Promise((r,j)=>{let b='';c.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)r(m[0])});setTimeout(()=>j('chrome timeout'),30000)});
  const port=new URL(ws).port;
  const get=u=>new Promise((r,j)=>http.get(u,x=>{let s='';x.on('data',d=>s+=d);x.on('end',()=>r(JSON.parse(s)))}).on('error',j));
  const pg=(await get(`http://127.0.0.1:${port}/json`)).find(t=>t.type==='page');
  const {connect}=mini(); const s=await connect(pg.webSocketDebuggerUrl);
  await s('Page.enable'); await s('Page.navigate',{url:'file://'+src}); 
  for(let i=0;i<100;i++){const r=await s('Runtime.evaluate',{expression:'location.protocol=="file:"&&document.readyState=="complete"&&document.fonts.status=="loaded"',returnByValue:true});if(r.result.value)break;await new Promise(r=>setTimeout(r,100))}

  await s('Emulation.setEmulatedMedia',{media:'print'});
  await s('Emulation.setDeviceMetricsOverride',{width:673,height:1005,deviceScaleFactor:1,mobile:false});
  await s('Runtime.evaluate',{expression:`(()=>{const H=1005;for(const x of document.querySelectorAll('.sess')){
    let h=x.getBoundingClientRect().height,pg=Math.floor(h/H),over=h-pg*H;if(pg<1)continue;
    if(x.classList.contains('T')){if(over<230)for(const [f,l] of [[9.8,1.34],[9.5,1.32],[9.3,1.3]]){x.style.fontSize=f+'pt';x.style.lineHeight=l;if(x.getBoundingClientRect().height<pg*H-25)break}continue}
    const L=[...x.querySelectorAll('.lines')],n=L.reduce((a,l)=>a+l.children.length,0);if(!n||over>330)continue;
    if(over<230){x.style.fontSize='10.9pt';x.style.lineHeight='1.4';h=x.getBoundingClientRect().height;over=h-pg*H;if(over<-55)continue}
    let need=over+55;const lh=28,min=24;const g=n*(lh-min);if(g>=need){const v=lh-need/n;L.forEach(l=>[...l.children].forEach(d=>d.style.height=v+'px'));continue}
    let rem=Math.ceil((need-g)/min);const can=L.reduce((a,l)=>a+Math.floor(l.children.length*.4),0);if(rem>can)continue;
    L.forEach(l=>[...l.children].forEach(d=>d.style.height=min+'px'));
    while(rem>0){const l=L.reduce((a,b)=>b.children.length>a.children.length?b:a);l.lastElementChild.remove();rem--}
  }})()`});
  await s('Emulation.clearDeviceMetricsOverride');
  const p=await s('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:foot});
  fs.writeFileSync(out,Buffer.from(p.data,'base64'));
 }finally{c.kill();await new Promise(r=>setTimeout(r,250));fs.rmSync(prof,{recursive:true,force:true,maxRetries:5})}
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
function mini(){ // tiny WebSocket client
 const crypto=require('crypto');
 return{connect:u=>new Promise((res,rej)=>{const U=new URL(u);const rq=http.request({host:U.hostname,port:U.port,path:U.pathname,headers:{Connection:'Upgrade',Upgrade:'websocket','Sec-WebSocket-Version':13,'Sec-WebSocket-Key':crypto.randomBytes(16).toString('base64')}});
  rq.on('upgrade',(r,k)=>{let id=0,buf=Buffer.alloc(0),frag=[];const w={};
   k.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){if(buf.length<2)return;let l=buf[1]&127,o=2;if(l==126){if(buf.length<4)return;l=buf.readUInt16BE(2);o=4}else if(l==127){if(buf.length<10)return;l=Number(buf.readBigUInt64BE(2));o=10}if(buf.length<o+l)return;const fin=buf[0]&128;frag.push(buf.subarray(o,o+l));buf=buf.subarray(o+l);if(fin){const m=JSON.parse(Buffer.concat(frag).toString());frag=[];if(m.id&&w[m.id]){m.error?w[m.id][1](m.error):w[m.id][0](m.result);delete w[m.id]}}}});
   res((method,params={})=>new Promise((a,b)=>{const i=++id;w[i]=[a,b];const p=Buffer.from(JSON.stringify({id:i,method,params}));const mk=crypto.randomBytes(4);let h;if(p.length<126)h=Buffer.from([129,128|p.length]);else{h=Buffer.alloc(4);h[0]=129;h[1]=254;h.writeUInt16BE(p.length,2)}const q=Buffer.from(p.map((x,n)=>x^mk[n&3]));k.write(Buffer.concat([h,mk,q]))}))});
  rq.on('error',rej);rq.end()})}}

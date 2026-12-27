// Plays levels without drawing them, some hundred times faster than real time (needs the dev server).
// Usage: node tools/play/play.mjs solve <level>...            plays tools/play/levels/<level>.js to the end
//        node tools/play/play.mjs monkey <level> <minutes> [seed]   random play: looks for ways round a puzzle
//        node tools/play/play.mjs replay [<level>...]        plays the recordings (src/replays, all by default): does each still reach the finish
//        node tools/play/play.mjs pic <level>...               pictures go to PLAY_OUT (default: the temp folder)
import {createRequire} from 'module';import fs from 'fs';import os from 'os';import path from 'path';const p=createRequire(import.meta.url)('puppeteer-core');
const OUT=process.env.PLAY_OUT??path.join(os.tmpdir(),'brain-play');fs.mkdirSync(OUT,{recursive:true});
const [mode,...args]=process.argv.slice(2);
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--mute-audio'],protocolTimeout:110000});
const lib=()=>{const G=window.__game;G.loop.stop();let t=Math.max(performance.now(),G.loop.time)+1e6;const U=146.34;const T=window.T={t0:0,ev:[],shots:[],frames:0};
G.loop.delta=1000/60;
const S=()=>G.scene.getScene('Level'),H=()=>G.scene.getScene('Controls').handlers;T.S=S;T.H=H;
let was={};const watch=()=>{const s=S();if(!s.boy)return;const n=(k,m)=>{if(!was[k]){was[k]=1;T.ev.push(`${(T.frames/60).toFixed(1)}:${m}`)}};
s.keys.forEach((k,i)=>k.picked&&n('k'+i,'key'+i));s.buttons.forEach((k,i)=>k.pressed&&n('b'+i,'btn'+i));s.switchers.forEach((k,i)=>k.isOn&&n('w'+i,'lever'+i));s.cracked.forEach((k,i)=>k.broken&&n('c'+i,'stones'+i));s.receivers.forEach((k,i)=>k.done&&n('r'+i,'eye'+i));s.fans.forEach((f,i)=>{if(f.jammed)n('f'+i,'jam'+i)});if(s.door?.opened)n('d','door');if(s.sideDoor?.opened)n('sd','sidedoor');s.crates.forEach((c,i)=>{if(c.placement.hung&&!c.rope)n('h'+i,'boxdown'+i)});s.bombs.forEach((c,i)=>{if(c.lit)n('l'+i,'lit'+i)})};
const tw=()=>{const m=S()?.tweens;if(m&&!m.__f){m.__f=1;m.getDelta=()=>1000/60*(m.timeScale??1)}};T.step=(n=1)=>{for(let i=0;i<n;i++){tw();t+=1000/60;G.loop.time=t;G.loop.now=t;G.loop.delta=1000/60;G.headlessStep(t,1000/60);T.frames++;watch()}};
T.L0=S().level;T.reset=()=>{if(S().level!==T.L0){S().scene.start('Level',{level:T.L0});T.step(3)}was={};T.ev=[];T.frames=0;let i=0;while(!(S().boy&&S().boy.started&&S().boy.alive&&!S().dying&&!S().finished)&&i++<600)T.step()};
T.pos=()=>{const q=S().boy.body;return{x:(q.position.x-1127)/U,f:-(q.bounds.max.y-540)/U,g:S().boy.isGrounded,vx:q.velocity.x*60/U,vy:-q.velocity.y*60/U}};
const str=()=>{const q=T.pos();return `x${q.x.toFixed(2)} f${q.f.toFixed(2)} g${+q.g}`};T.str=str;
const chk=()=>{if(S().finished)throw 'FIN';if(S().dying||!S().boy.alive)throw 'DEAD '+str()};
T.until=(fn,max=600,what='')=>{for(let i=0;i<max;i++){if(fn(T.pos()))return i;T.step();chk()}throw `TIMEOUT ${what} ${str()}`};
T.move=d=>H().move(d);
T.wait=s=>{H().move(0);for(let i=0;i<s*60;i++){T.step();chk()}};
T.go=(X,max=900)=>{const d=Math.sign(X-T.pos().x);H().move(d);T.until(q=>(X-q.x)*d<=.02,max,'go'+X);H().move(0);T.step(2);chk()};
T.jump=(d=0,X)=>{H().move(d);H().jump();T.step(4);chk();for(let i=0,gr=0;i<400;i++){const q=T.pos();if(X!==undefined&&(X-q.x)*d<=.03)H().move(0);gr=q.g?gr+1:0;if(gr>3||S().boy.isHanging)break;T.step();chk()}H().move(0);T.step(2);return str()};
T.runjump=(d,X)=>{H().move(d);T.until(q=>(X-q.x)*d<=0,900,'run'+X);return T.jump(d)};
T.land=(d,X,max=500)=>{H().move(d);for(let i=0,gr=0;i<max;i++){const q=T.pos();if(X!==undefined&&(X-q.x)*d<=.03)H().move(0);gr=q.g?gr+1:0;if(gr>3||S().boy.isHanging)break;T.step();chk()}H().move(0);T.step(2);return str()};
T.sp=()=>{H().special();T.step(2)};
T.rope=()=>S().ropes.find(r=>r.rider);
T.swing=(d,A,rel,min=0)=>{const r=T.rope();if(!r)throw 'NOROPE '+str();let peak=0;for(let i=0;i<2400;i++){H().move(r.spin>0?1:-1);T.step();chk();peak=Math.max(peak*.9995,Math.abs(r.angle));if(peak>=A&&r.spin*d>min&&r.angle*d>rel){H().jump();H().move(d);T.step(2);return}}throw `SWING peak${peak.toFixed(2)} ang${r.angle.toFixed(2)} ${str()}`};
T.box=(i=0)=>{const q=S().crates[i].body;return{x:(q.position.x-1127)/U,b:-(q.bounds.max.y-540)/U,t:-(q.bounds.min.y-540)/U}};
T.bomb=(i=0)=>{const q=S().bombs[i].body;return{x:(q.position.x-1127)/U,y:-(q.position.y-540)/U,vx:q.velocity.x*60/U,lit:S().bombs[i].lit}};
T.take=(i=0)=>{const b=()=>S().bombs[i];for(let k=0;k<900&&!(b().isNear(S().boy)&&T.pos().g);k++){H().move(Math.sign(T.bomb(i).x-T.pos().x));T.step();chk()}H().move(0);T.step();T.sp();if(b().holder!==S().boy)throw 'NOBOMB '+i+' '+str()};
T.over=X=>{const d=Math.sign(X-T.pos().x);H().move(d);for(let i=0;i<900&&(X-T.pos().x)*d>.02;i++){if(T.pos().g&&S().bombs.some((b,j)=>!b.holder&&(T.bomb(j).x-T.pos().x)*d>0&&(T.bomb(j).x-T.pos().x)*d<.45))H().jump();T.step();chk()}H().move(0);T.step(2)};
T.log=m=>T.ev.push(`${(T.frames/60).toFixed(1)}:{${m} ${str()}}`);
T.shot=n=>{t+=1000/60;G.step(t,1000/60);T.shots.push([n,G.canvas.toDataURL('image/jpeg',.85)])};
T.finish=()=>{H().move(1);T.until(q=>false,1500,'finish')};
};
const open=async L=>{const g=await (await b.createBrowserContext()).newPage();g.on('pageerror',e=>console.log(L,'ERR',e.message));await g.setViewport({width:1690,height:810});await g.goto('http://localhost:5173/?level='+L);await g.waitForFunction(()=>window.__game?.scene.getScene('Level')?.boy&&window.__game.scene.isActive('Controls'),{timeout:20000});await g.evaluate(lib);return g};
const save=async g=>{for(const [n,d] of await g.evaluate(()=>T.shots.splice(0)))fs.writeFileSync(path.join(OUT,`${n}.jpg`),Buffer.from(d.split(',')[1],'base64'))};
if(mode==='solve'||mode==='pic'){for(const L of args){const g=await open(L);
if(mode==='pic'){await g.evaluate(L=>{T.reset();T.step(60);T.shot(L)},L);await save(g);console.log(L,'pic');await g.close();continue}
const src=fs.readFileSync(new URL(`./levels/${L}.js`,import.meta.url),'utf8');const t0=Date.now();
const r=await g.evaluate((src,L)=>{T.reset();T.step(20);T.shot(L);const f=new Function('T',src);let r;try{f(T);r='END? '+T.str()}catch(e){r=typeof e==='string'?e:'JS '+e.message}if(r!=='FIN')T.shot(L+'-fail');return r+' '+(T.frames/60).toFixed(1)+'s | '+T.ev.join(' ')},src,L);await save(g);if(process.env.PLAY_RECORD&&r.startsWith('FIN'))fs.writeFileSync(path.join(process.env.PLAY_RECORD,`${L}.json`),await g.evaluate(()=>JSON.stringify(T.S().run.recording)));console.log(`[${L}] ${r} (${Date.now()-t0}ms)`);await g.close()}}
if(mode==='replay'){const dir=new URL('../../src/replays/',import.meta.url);const names=args.length?args:fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5));let bad=0;const queue=[...names];
const work=async()=>{for(let L;(L=queue.shift());){const g=await open(L);const rec=JSON.parse(fs.readFileSync(new URL(L+'.json',dir),'utf8'));
const r=await g.evaluate(rec=>{const S=T.S();S.scene.start('Level',{level:T.L0,replay:rec});let i=0;while(!(S.run.demo&&S.boys.length)&&i++<600)T.step();const run=S.run;while(S.run===run&&!S.finished&&!S.dying&&i++<rec.steps+900)T.step();const at=run.recording.steps;return S.run===run&&S.finished?(at===rec.steps?'OK':'OK, but at step '+at+' instead of '+rec.steps):(S.dying||S.run!==run?'DIED':'NOT FINISHED')+' at step '+at+' of '+rec.steps},rec);
if(!r.startsWith('OK'))bad++;console.log(`[${L}] ${r}`);await g.close()}};
await Promise.all([work(),work(),work()]);console.log(`${names.length-bad} of ${names.length} recordings reach the finish`);process.exitCode=bad?1:0}
if(mode==='monkey'){const [L,min,seed='1']=args;const g=await open(L);
const res={};let n=0,deaths=0,tot=0;const end=Date.now()+80000;
while(tot<min*60&&Date.now()<end){const r=await g.evaluate((seed)=>{let a=seed;const R=()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff};T.reset();T.step(1);const out=[];const S=T.S,H=T.H;const bias=R();let d=1;for(let k=0;k<120*2;k++){const z=R();d=z<.12?0:z<.12+(.88)*(.35+.4*bias)?1:-1;H().move(d);const n=6+R()*R()*110|0;const spec=S().bombs.length||S().crates.some(c=>c.pickable);let jp=R()<.6?R()*n|0:-1;for(let i=0;i<n;i++){if(i===jp)H().jump();if(spec&&R()<.006)H().special();if(R()<.004)H().jump();T.step();if(S().finished)return{fin:1,s:T.frames/60,ev:T.ev.map(e=>e.split(':')[1]).join('>')+` @${(T.frames/60).toFixed(0)}s`};if(S().dying)return{dead:1,s:T.frames/60,ev:T.ev.map(e=>e.split(':')[1]).join('>')}}}return{s:T.frames/60,ev:T.ev.map(e=>e.split(':')[1]).join('>')}},(+seed)*7919+n*104729);
n++;tot+=r.s;if(r.dead)deaths++;const k=(r.fin?'FINISH ':'')+(r.fin?r.ev:r.ev);res[k]=(res[k]??0)+1}
const fin=Object.entries(res).filter(([k])=>k.startsWith('FINISH'));console.log(`[${L}] monkey ${(tot/60).toFixed(0)}min runs ${n} deaths ${deaths} finishes ${fin.reduce((s,[,v])=>s+v,0)}`);for(const [k,v] of fin.slice(0,12))console.log('  ',v,k);
const evs={};for(const [k,v] of Object.entries(res))for(const e of new Set(k.replace('FINISH ','').split(' @')[0].split('>')))evs[e]=(evs[e]??0)+v;console.log('   reached',JSON.stringify(evs))}
await b.close();

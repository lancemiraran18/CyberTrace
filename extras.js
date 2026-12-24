// Extras: AI voices, walking characters, working CCTV, chase, confrontation, handbook. Loads last.

// ---- AI voices (Kokoro-82M, runs in the browser). Worker first, main thread second, device voice last.
const VOICE={boss:'am_adam',ana:'af_heart',ben:'am_michael',leo:'am_puck',carla:'af_bella',jun:'am_onyx',rico:'am_fenrir',cruz:'bm_george',tony:'bm_lewis',mia:'bf_emma',dex:'am_echo',lina:'af_sarah'};
const LIB='https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js',MODEL='onnx-community/Kokoro-82M-v1.0-ONNX';
let tts=null,loading=false,busy=false,src=null,speaker=null,speaking=null,want=0,vstate='off',aiBtn=null;
const clips=new Map(),jobs=[],badge=make('div','vbadge');
cfg.ai??=!(navigator.connection&&navigator.connection.saveData);
const aiText=()=>`AI voices: ${cfg.ai?'on ('+vstate+')':'off'}`;
function vshow(t){vstate=t;badge.textContent=cfg.ai&&t!='ready'?'AI voice: '+t:'';if(aiBtn)aiBtn.textContent=aiText()}
const progress=p=>{if(p.status=='progress'&&/onnx$/.test(p.file))vshow('downloading '+Math.round(p.progress)+'%')};
const opts=cb=>({dtype:'q8',device:'wasm',progress_callback:cb});
function inWorker(){return new Promise((ok,no)=>{
  const code=`let m;onmessage=async({data:d})=>{try{if(d.load){const{KokoroTTS}=await import('${LIB}');m=await KokoroTTS.from_pretrained('${MODEL}',{dtype:'q8',device:'wasm',progress_callback:p=>postMessage({p})});postMessage({ready:1})}else postMessage({blob:(await m.generate(d.text,{voice:d.voice})).toBlob()})}catch(e){postMessage({err:String(e)})}}`;
  const w=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));let res,rej;
  w.onerror=e=>no(Error(e.message||'worker blocked'));
  w.onmessage=({data:d})=>{if(d.p)progress(d.p);else if(d.ready)ok((text,voice)=>new Promise((a,b)=>{res=a;rej=b;w.postMessage({text,voice})}));
    else if(d.blob)res(d.blob);else if(rej)rej(Error(d.err));else{w.terminate();no(Error(d.err))}};
  w.postMessage({load:1})})}
async function onPage(){const{KokoroTTS}=await import(LIB),m=await KokoroTTS.from_pretrained(MODEL,opts(progress));
  return async(text,voice)=>(await m.generate(text,{voice})).toBlob()}
async function loadVoices(){if(tts||loading)return;loading=true;vshow('loading');
  try{tts=await inWorker().catch(onPage);vshow('ready');pump()}catch(e){vshow('failed, using device voice. '+String(e.message||e).slice(0,70))}loading=false}
function synth(text,voice,now){const key=voice+text;
  if(!clips.has(key)){let done;clips.set(key,new Promise(r=>done=r));jobs.push({key,text,voice,done})}
  const i=jobs.findIndex(j=>j.key==key);if(now&&i>0)jobs.unshift(...jobs.splice(i,1));pump();return clips.get(key)}
async function pump(){if(busy||!tts||!jobs.length)return;busy=true;const j=jobs.shift();
  try{j.done(await tts(j.text,j.voice))}catch(e){clips.delete(j.key);j.done(null)}busy=false;pump()}
const mute=()=>{if(src){src.onended=null;src.stop();src=null}};
const say0=say,device=(text,who)=>{say0(text,FEM.includes(who)?'ana':'ben');if(window.speechSynthesis)speechSynthesis.resume()};
say=(text,id)=>{const who=id=='boss'?'boss':speaker||id,n=++want,line=text.replace(/"/g,'');mute();hush();
  if(!cfg.voice)return;
  if(!cfg.ai||!tts||!ac)return device(line,who);
  badge.textContent='AI voice: thinking…';
  synth(line,VOICE[who]||VOICE.boss,true).then(async blob=>{if(n!=want)return;badge.textContent='';if(!blob)return device(line,who);
    const buf=await ac.decodeAudioData(await blob.arrayBuffer());if(n!=want||!cfg.voice)return;
    const s=ac.createBufferSource();s.buffer=buf;s.connect(sg);s.start();src=s;talk=speaking=who;
    s.onended=()=>{if(src==s){src=null;talk=null}}})};
addEventListener('click',e=>{if(['Close','Isara'].includes(e.target.textContent)){want++;mute();badge.textContent=''}});

// ---- characters: patrols, smooth turning, head tracking, walk and run cycles
const WALK={jun:[-3,14,3,14],mia:[-7.6,38.8,-3.6,38.8],dex:[-21,12,-21,21],lina:[19.7,27,19.7,8],rico:[8,8,4.8,8],tony:[-2,22,1.6,22]};
const walkers={};for(const[id,[x,z,tx,tz]]of Object.entries(WALK)){const g=spots[id];g.position.set(x,0,z);
  walkers[id]={a:[x,z],b:[tx,tz],to:1,wait:Math.random()*4,hit:BLOCK.find(q=>q[1]-q[0]<.6&&Math.abs((q[0]+q[1])/2-x)<.1&&Math.abs((q[2]+q[3])/2-z)<.1)}}
const turn_=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*Math.min(1,k);
function pose(id,v,t,dt){const r=rigs[id],amp=Math.min(1,v),run=v>2,talking=talk==id&&!v;r.ph+=v*dt*(run?2.6:4.2);
  r.legs.forEach((l,i)=>{const s=r.ph+i*Math.PI;l.rotation.x=Math.sin(s)*(run?.85:.45)*amp;r.knees[i].rotation.x=Math.max(0,-Math.cos(s))*(run?1.5:.8)*amp});
  r.arms.forEach((a,i)=>{const s=r.ph+i*Math.PI,hand=talking&&i;a.rotation.x=hand?-.35+Math.sin(t*.005)*.15:-Math.sin(s)*(run?.9:.4)*amp+Math.sin(t*.0012+r.seed+i)*.03;
    r.fore[i].rotation.x=hand?-1.1+Math.sin(t*.008)*.3:-.15-(run?1.3:.25)*amp});
  r.torso.scale.z=1+Math.sin(t*.002+r.seed)*.018;r.torso.rotation.z=(1-amp)*Math.sin(t*.0007+r.seed)*.012;
  r.head.rotation.x=talking?Math.sin(t*.007)*.06:0;
  r.fm.map=r.mad>t?r.angry:(t/1000+r.seed)%4<.13?r.shut:r.open;mouths[id].visible=talk==id&&Math.sin(t*.018)>-.4}
function animate(t,dt){for(const id in rigs){const r=rigs[id],g=spots[id],w=walkers[id],dx=pos.x-g.position.x,dz=pos.z-g.position.z,dist=Math.hypot(dx,dz);
  let v=0,face=null;
  if(flee&&flee.g==g){v=3.6;face=flee.dir}
  else if(dist<2.6||talk==id)face=Math.atan2(dx,dz);
  else if(w&&(w.wait-=dt)<0){const[tx,tz]=w.to?w.b:w.a,ex=tx-g.position.x,ez=tz-g.position.z,d=Math.hypot(ex,ez);
    if(d<.08){w.to^=1;w.wait=2+Math.random()*4}else{v=.95;const s=Math.min(v*dt,d);g.position.x+=ex/d*s;g.position.z+=ez/d*s;face=Math.atan2(ex,ez)}}
  if(w&&w.hit&&!(flee&&flee.g==g)){const p=g.position;w.hit.splice(0,4,p.x-.23,p.x+.23,p.z-.23,p.z+.23)}
  if(face!=null)r.yaw=turn_(r.yaw,face,dt*7);g.rotation.y=r.yaw;
  const to=dist<5&&v<2?clamp(Math.atan2(Math.sin(Math.atan2(dx,dz)-r.yaw),Math.cos(Math.atan2(dx,dz)-r.yaw)),-.9,.9):Math.sin(t*.0004+r.seed)*.3;
  r.head.rotation.y+=(to-r.head.rotation.y)*Math.min(1,dt*5);
  pose(id,v,t,dt);g.position.y=Math.abs(Math.sin(r.ph))*.03*Math.min(1,v)}}

// ---- CCTV: four live cameras and a replay of the incident, rendered from the 3D scene
const CAMS=[['CAM 1 OFFICE',-6.4,4,4.4,1,.8,-1.5],['CAM 2 LAB WING',-11.4,4,5.6,0,.8,13],['CAM 3 ALLEY',11.4,4.2,18,-3,.8,25],['CAM 4 SERVER HALL',13,4.1,5.8,20,.8,18]]
  .map(([name,x,y,z,a,b,c])=>{const cam=new T.PerspectiveCamera(62,1.6,.1,80);cam.position.set(x,y,z);cam.lookAt(a,b,c);return{name,cam}});
const lamps=[];S.traverse(o=>{if(o.isPointLight)lamps.push(o)});
const glow_=new T.PointLight('#9fd0ff',0,4);glow_.position.set(1.4,1.7,-1.5);S.add(glow_);
const PATH=[[-.7,6.2],[-.7,4.2],[1.5,2.2],[1.4,-1.1]];
const feed={open:false,mode:'grid',t:0,play:true,zoom:false};
function along(k){const L=PATH.slice(1).map((p,i)=>Math.hypot(p[0]-PATH[i][0],p[1]-PATH[i][1]));let d=k*L.reduce((a,b)=>a+b);
  for(let i=0;i<L.length;i++){if(d<=L[i]||i==L.length-1){const f=Math.min(1,d/L[i]),[a,b]=PATH[i],[c,e]=PATH[i+1];return[a+(c-a)*f,b+(e-b)*f,Math.atan2(c-a,e-b)]}d-=L[i]}}
const render0=R.render.bind(R);
function replay(cam){const id=PLOT[st.i][0],g=spots[id],r=rigs[id],t=feed.t;
  const hidden=S.children.filter(o=>o.visible&&(o.isSprite||(o!==g&&rigs[o.userData.id]))).concat(g.children.filter(o=>o.isSprite&&o.visible));hidden.forEach(o=>o.visible=false);
  const was=g.position.clone(),yw=g.rotation.y,hy=r.head.rotation.y,lit=[hemi.intensity,sun.intensity,...lamps.map(l=>l.intensity)];
  const walking=t<6||t>14,[x,z,a]=along(t<6?t/6:t>14?Math.max(0,(20-t)/6):1);
  g.position.set(x,0,z);g.rotation.y=!walking?Math.PI:t>14?a+Math.PI:a;r.head.rotation.y=0;r.ph=t*4;
  pose(id,walking&&feed.play?.95:0,t*1000,0);
  if(!walking){r.arms.forEach((m,i)=>{m.rotation.x=-.55;r.fore[i].rotation.x=-1+Math.sin(t*14+i*3)*.08});r.head.rotation.x=.2}
  hemi.intensity=.45;sun.intensity=.1;lamps.forEach(l=>l.intensity*=.35);glow_.intensity=walking?0:1.1;
  render0(S,cam);
  g.position.copy(was);g.rotation.y=yw;r.head.rotation.y=hy;[hemi.intensity,sun.intensity]=lit;lamps.forEach((l,i)=>l.intensity=lit[i+2]);glow_.intensity=0;hidden.forEach(o=>o.visible=true)}
function drawFeed(){const W_=innerWidth,H=innerHeight;
  if(feed.mode=='grid'){R.setScissorTest(false);R.clear();R.setScissorTest(true);
    CAMS.forEach(({cam},i)=>{const x=i%2*W_/2,y=(i<2)*H/2;R.setViewport(x+2,y+2,W_/2-4,H/2-4);R.setScissor(x+2,y+2,W_/2-4,H/2-4);cam.fov=62;cam.aspect=W_/H;cam.updateProjectionMatrix();render0(S,cam)});
    R.setScissorTest(false);R.setViewport(0,0,W_,H)}
  else{const{cam}=CAMS[feed.mode=='tape'?0:feed.mode];cam.fov=feed.zoom?26:62;cam.aspect=W_/H;cam.updateProjectionMatrix();feed.mode=='tape'?replay(cam):render0(S,cam)}}
R.render=(s,c)=>feed.open?drawFeed():render0(s,c);
const tv=make('div','tv'),tvt=make('b','',tv),row=make('div','',tv),seek=make('input','',row);tv.hidden=true;seek.type='range';seek.min=0;seek.max=20;seek.step=.1;seek.setAttribute('aria-label','Seek footage');
const tvb=(t,fn)=>{const b=make('button','',row);b.textContent=t;b.onclick=fn;return b};
tvb('Live cameras',()=>feed.mode='grid');tvb('Replay incident',()=>Object.assign(feed,{mode:'tape',t:0,play:true}));
const playB=tvb('Pause',()=>feed.play=!feed.play);tvb('Zoom',()=>feed.zoom=!feed.zoom);
const saveB=tvb('Save as evidence',()=>{closeTv();st.pins.add('cctv');status();if(st.seen)st.seen.add('CCTV monitor: '+CASES[st.i][2].cctv);show('CCTV monitor',CASES[st.i][2].cctv+' Saved as evidence.')});
tvb('Exit',()=>closeTv());seek.oninput=()=>{feed.t=+seek.value;feed.play=false};
tv.onclick=e=>{if(e.target!==tv)return;feed.mode=feed.mode=='grid'?(e.clientY>innerHeight/2)*2+(e.clientX>innerWidth/2?1:0):'grid'};
function openTv(){if(document.pointerLockElement)document.exitPointerLock();P.hidden=true;Object.assign(feed,{open:true,mode:'grid',t:0,play:true,zoom:false});tv.hidden=false;R.domElement.style.filter='saturate(.55) brightness(1.15) contrast(1.12)'}
function closeTv(){feed.open=false;tv.hidden=true;R.domElement.style.filter='';R.setViewport(0,0,innerWidth,innerHeight)}
function tickTv(dt){if(feed.mode=='tape'&&feed.play){feed.t=(feed.t+dt)%20;seek.value=feed.t}
  const tape=feed.mode=='tape',[h,m]=PLOT[st.i][1].split(':');
  tvt.textContent=tape?`● REPLAY CAM 1  ${h}:${m}:${String(feed.t|0).padStart(2,'0')}  lights off`:feed.mode=='grid'?'● LIVE. Click a camera. Press Replay incident to see the attack.':`● LIVE ${CAMS[feed.mode].name}`;
  seek.hidden=playB.hidden=saveB.hidden=!tape;playB.textContent=feed.play?'Pause':'Play'}
// the monitor in the world shows a live picture too
const rt=new T.WebGLRenderTarget(320,200),screen2=spots.cctv.children.find(o=>o.geometry&&o.geometry.type=='PlaneGeometry');screen2.material.map=rt.texture;screen2.material.needsUpdate=true;
let shot=0,camN=0;function monitor(t){const p=spots.cctv.position;if(t-shot<700||Math.hypot(p.x-pos.x,p.z-pos.z)>7)return;shot=t;
  const{cam}=CAMS[camN=(camN+1)%4];cam.fov=62;cam.aspect=1.6;cam.updateProjectionMatrix();screen2.visible=false;R.setRenderTarget(rt);render0(S,cam);R.setRenderTarget(null);screen2.visible=true}

// ---- chase: after the right name, the culprit runs
let flee=null;
function route(from,[bx,bz]){const k=(x,z)=>x+','+z,a=[Math.round(from.x),Math.round(from.z)],prev=new Map([[k(...a),null]]),q=[a];
  for(const c of q){if(c[0]==bx&&c[1]==bz){const path=[];for(let n=c;n;n=prev.get(k(...n)))path.unshift(n);return path}
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+dx,c[1]+dz];if(!prev.has(k(...n))&&!blocked(...n)){prev.set(k(...n),c);q.push(n)}}}
  return[]}
function chase(done){if(flee)return;const id=PLOT[st.i][0],g=spots[id],d=([x,z])=>Math.hypot(x-pos.x,z-pos.z);
  const exit=[[-24,26],[24,26],[10,39],[-24,7]].sort((a,b)=>d(b)-d(a))[0];
  flee={g,done,dir:0,home:g.position.clone(),path:route(g.position,exit)};P.hidden=true;speaker=id;say('You will never catch me!',id)}
function endChase(caught){const f=flee;flee=null;f.g.position.copy(f.home);if(!caught)st.pen+=10;st.pts=Math.min(st.pts,100+st.pen);
  f.done();const n=cfg.stars.reduce((a,b)=>a+b,0);
  make('p','',P).textContent=`${caught?'You caught them.':'They slipped away (-10).'} ${TIP[st.i]} Rank: ${['Rookie','Analyst','Investigator','Cyber Chief'][Math.min(3,n/11|0)]} (${n} stars)`}

// ---- confront, handbook, quiz, hint beacon
confront=id=>{speaker=id;const name=NAMES[IDS.indexOf(id)],keys=['term','cctv','book','tony','print'].filter(k=>st.pins.has(k));
  if(!keys.length)return show(name,'"Confront me with what? Bring proof."');
  show(name,'"Prove it." Which evidence breaks the alibi?',keys.map(k=>[NAMES[IDS.indexOf(k)],()=>{
    const guilty=id==PLOT[st.i][0],hit=guilty&&['cctv','tony','print'].includes(k);
    if(!hit)st.pen+=5;else if(!st.confessed){st.confessed=true;st.pts+=10}
    const line=hit?'Fine. You got me, detective.':guilty?'That does not put me there.':'That proves nothing about me.';
    rigs[id].mad=performance.now()+4000;speaker=id;show(name,`"${line}" (${hit?'+10':'-5'})`);say(line,id)}]))};
function handbook(){screen_('Cyber handbook');const done=CASES.map((c,i)=>i).filter(i=>cfg.stars[i]);
  done.forEach(i=>node('p',`${CASES[i][0]}. ${CASES[i][5]} Prevent: ${CASES[i][4]}. ${TIP[i]}`));
  if(!done.length)node('p','Solve a case to add its lesson here.');
  node('button','Quiz me (5 questions)',()=>quiz(0,0,''));node('button','Back',main)}
function quiz(n,score,last){screen_(n<5?`Question ${n+1} of 5`:`${score} of 5 correct`);if(last)node('p',last);
  if(n==5){node('button','Play again',()=>quiz(0,0,''));return node('button','Back',main)}
  const[a,b,c]=shuffle(CASES);node('p',`${a[5]} Which case type is this?`);
  shuffle([a,b,c]).forEach(o=>node('button',o[0],()=>quiz(n+1,score+(o==a),o==a?'Correct.':`Not quite. It was: ${a[0]}.`)));node('button','Back',main)}
const main0=main;
main=()=>{main0();node('button','Cyber handbook',handbook);
  aiBtn=node('button',aiText(),()=>{cfg.ai=!cfg.ai;keep();if(cfg.ai)loadVoices();else mute();vshow(vstate)});
  node('button','Test voice',()=>{speaker=null;say('Detective, this is your voice check.','boss')})};
let until=0;const beam=add(new T.CylinderGeometry(.08,.08,4,12),new T.MeshBasicMaterial({color:'#f0a830',transparent:true,opacity:.5,depthWrite:false}),0,-20,0);beam.castShadow=false;
const tool=t=>[...$('tools').children].find(b=>b.textContent==t),hint0=tool('Hint').onclick;
tool('Hint').onclick=()=>{if(st.phase!='look')return;const k=Object.keys(CASES[st.i][2]).find(k=>!st.pins.has(k));hint0();
  const o=k=='field'?items.find(g=>g.position.y>-10):spots[k];if(o){beam.position.set(o.position.x,2,o.position.z);until=performance.now()+8000}};
tool('Menu').onclick=()=>main();

// ---- hooks
const start7=start;start=i=>{closeTv();if(flee){flee.g.position.copy(flee.home);flee=null}speaker=null;until=0;start7(i);
  if(cfg.ai){const[,time]=PLOT[i];SUS.forEach(id=>synth(`At ${time}? I was ${WHO[id][7]}. Am I a suspect?`,VOICE[id]));synth(CASES[i][2].tony.replace(/"/g,''),VOICE.tony)}};
const look7=look;look=id=>{if(id=='cctv'&&st.phase=='look')return openTv();speaker=spots[id]&&spots[id].userData.who?id:null;look7(id)};
const step0=self.step;
self.step=(t,dt)=>{step0(t,dt);
  if(src&&talk!==speaking)mute(); // the game called hush()
  if(!src&&(talk=='ana'||talk=='ben')&&speaker)talk=speaker; // move the right mouth
  if(feed.open&&!UI.hidden)closeTv();
  beam.visible=t<until;
  if(flee&&UI.hidden){const p=flee.g.position,n=flee.path[0];
    goal.textContent+='\n○ Catch the suspect. Hold Shift or tap Run.';
    if(Math.hypot(p.x-pos.x,p.z-pos.z)<1.3)endChase(true);else if(!n)endChase(false);
    else{const dx=n[0]-p.x,dz=n[1]-p.z,d=Math.hypot(dx,dz),v=3.6*dt;flee.dir=Math.atan2(dx,dz);
      if(d<=v){p.x=n[0];p.z=n[1];flee.path.shift()}else{p.x+=dx/d*v;p.z+=dz/d*v}}}
  animate(t,dt);
  if(feed.open)tickTv(dt);else if(UI.hidden)monitor(t)};

make('style','',document.head).textContent=`body,button,input{font-family:system-ui,sans-serif}h1,h2,#bar b,#card,#tv b{font-family:'Courier New',monospace}
button,#menu button,#menu label{background:#1b2735;color:#f3ead6;border:1px solid #e9dcc033;border-radius:4px}button:where(:hover:enabled){background:#2a3a4f}
#menu button,#menu label{padding:12px 16px}#menu p{max-width:60ch}#panel{padding:16px}
#panel button{background:#fff9;color:#14212e;border-color:#14212e33}#panel button:where(:hover:enabled){background:#fff}#panel .go{background:#f0a830}
#vbadge{position:fixed;left:50%;top:48px;transform:translateX(-50%);z-index:5;padding:4px 8px;border-radius:4px;background:#0b131ce6;color:#f3ead6;font-size:12px;max-width:90vw;pointer-events:none}#vbadge:empty{display:none}
#tv{position:fixed;inset:0;z-index:6;display:flex;flex-direction:column;justify-content:space-between;padding:12px;color:#d8ffd8;cursor:pointer;background:repeating-linear-gradient(#0000 0 2px,#0003 2px 4px)}#tv[hidden]{display:none}
#tv b{background:#000b;padding:4px 8px;align-self:flex-start;pointer-events:none}#tv div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;cursor:default}#tv input{flex-basis:100%;accent-color:#f0a830}`;
if(cfg.ai)loadVoices();
main();

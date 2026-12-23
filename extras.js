// Extras: neural voices, chase, evidence confrontation, handbook + quiz, hint beacon, UI pass. Loads last.

// ---- neural voices: Kokoro-82M in a worker, opt-in (about 90 MB, then cached by the browser)
const VOICE={boss:'am_adam',ana:'af_heart',ben:'am_michael',leo:'am_puck',carla:'af_bella',jun:'am_onyx',rico:'am_fenrir',cruz:'bm_george',tony:'bm_lewis',mia:'bf_emma',dex:'am_echo',lina:'af_sarah'};
let tts=null,src=null,speaker=null,speaking=null,want=0,pct='',aiBtn=null;
const clips=new Map(),wait=new Map();
const aiText=()=>cfg.ai?`AI voices: on (${pct||'loading'})`:'AI voices: off (90 MB download)';
const label=()=>{if(aiBtn)aiBtn.textContent=aiText()};
const dead=()=>{pct='unavailable';if(tts)tts.terminate();tts=null;wait.clear();label()};
function loadVoices(){if(tts)return;
  const code=`import{KokoroTTS}from'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js';
const model=KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm',progress_callback:p=>p.status=='progress'&&p.file.endsWith('.onnx')&&postMessage({pct:Math.min(99,Math.round(p.progress))})});
model.then(()=>postMessage({pct:100}),()=>postMessage({fail:1}));
let line=Promise.resolve();onmessage=({data:d})=>line=line.then(async()=>{const a=await(await model).generate(d.text,{voice:d.voice});postMessage({key:d.key,blob:a.toBlob()})}).catch(()=>postMessage({key:d.key}));`;
  try{tts=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})),{type:'module'})}catch(e){return dead()}
  tts.onerror=dead;
  tts.onmessage=({data:d})=>{if(d.fail)return dead();if(d.pct!=null){pct=d.pct<100?d.pct+'%':'ready';return label()}
    const done=wait.get(d.key);wait.delete(d.key);if(d.blob)clips.set(d.key,d.blob);if(done)done(d.blob)}}
function synth(text,voice){const key=voice+text;if(clips.has(key))return Promise.resolve(clips.get(key));
  return new Promise(res=>{const prev=wait.get(key);wait.set(key,b=>{if(prev)prev(b);res(b)});if(!prev)tts.postMessage({key,text,voice})})}
const mute=()=>{if(src){src.onended=null;src.stop();src=null}};
const say0=say;
say=(text,id)=>{const who=id=='boss'?'boss':speaker||id,n=++want;mute();hush();
  if(!cfg.voice)return;
  if(!cfg.ai||pct!='ready'||!ac)return say0(text,who=='boss'?'boss':FEM.includes(who)||who=='lina'?'ana':'ben');
  synth(text.replace(/"/g,''),VOICE[who]||VOICE.boss).then(async blob=>{if(!blob||n!=want)return;
    const buf=await ac.decodeAudioData(await blob.arrayBuffer());if(n!=want||!cfg.voice)return;
    const s=ac.createBufferSource();s.buffer=buf;s.connect(sg);s.start();src=s;talk=speaking=who;
    s.onended=()=>{if(src==s){src=null;talk=null}}})};

// ---- chase: after the right name, the culprit runs
let flee=null;
function route(from,[bx,bz]){const k=(x,z)=>x+','+z,a=[Math.round(from.x),Math.round(from.z)],prev=new Map([[k(...a),null]]),q=[a];
  for(const c of q){if(c[0]==bx&&c[1]==bz){const path=[];for(let n=c;n;n=prev.get(k(...n)))path.unshift(n);return path}
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+dx,c[1]+dz];if(!prev.has(k(...n))&&!blocked(...n)){prev.set(k(...n),c);q.push(n)}}}
  return[]}
function chase(done){if(flee)return;const id=PLOT[st.i][0],g=spots[id],d=([x,z])=>Math.hypot(x-pos.x,z-pos.z);
  const exit=[[-24,26],[24,26],[10,39],[-24,7]].sort((a,b)=>d(b)-d(a))[0];
  flee={g,done,home:g.position.clone(),path:route(g.position,exit)};P.hidden=true;speaker=id;say('You will never catch me!',id)}
function endChase(caught){const f=flee;flee=null;f.g.position.copy(f.home);if(!caught)st.pen+=10;st.pts=Math.min(st.pts,100+st.pen);
  f.done();const n=cfg.stars.reduce((a,b)=>a+b,0);
  make('p','',P).textContent=`${caught?'You caught them.':'They slipped away (-10).'} ${TIP[st.i]} Rank: ${['Rookie','Analyst','Investigator','Cyber Chief'][Math.min(3,n/11|0)]} (${n} stars)`}

// ---- confront: pick the evidence that breaks the alibi
confront=id=>{speaker=id;const name=NAMES[IDS.indexOf(id)],keys=['term','cctv','book','tony','print'].filter(k=>st.pins.has(k));
  if(!keys.length)return show(name,'"Confront me with what? Bring proof."');
  show(name,'"Prove it." Which evidence breaks the alibi?',keys.map(k=>[NAMES[IDS.indexOf(k)],()=>{
    const guilty=id==PLOT[st.i][0],hit=guilty&&['cctv','tony','print'].includes(k);
    if(!hit)st.pen+=5;else if(!st.confessed){st.confessed=true;st.pts+=10}
    const line=hit?'Fine. You got me, detective.':guilty?'That does not put me there.':'That proves nothing about me.';
    show(name,`"${line}" (${hit?'+10':'-5'})`);say(line,id)}]))};

// ---- handbook and quiz
function handbook(){screen_('Cyber handbook');const done=CASES.map((c,i)=>i).filter(i=>cfg.stars[i]);
  done.forEach(i=>node('p',`${CASES[i][0]}. ${CASES[i][5]} Prevent: ${CASES[i][4]}. ${TIP[i]}`));
  if(!done.length)node('p','Solve a case to add its lesson here.');
  node('button','Quiz me (5 questions)',()=>quiz(0,0,''));node('button','Back',main)}
function quiz(n,score,last){screen_(n<5?`Question ${n+1} of 5`:`${score} of 5 correct`);if(last)node('p',last);
  if(n==5){node('button','Play again',()=>quiz(0,0,''));return node('button','Back',main)}
  const[a,b,c]=shuffle(CASES);node('p',`${a[5]} Which case type is this?`);
  shuffle([a,b,c]).forEach(o=>node('button',o[0],()=>quiz(n+1,score+(o==a),o==a?'Correct.':`Not quite. It was: ${a[0]}.`)));node('button','Back',main)}
const main0=main;
main=()=>{main0();node('button','Cyber handbook',handbook);aiBtn=node('button',aiText(),()=>{cfg.ai=!cfg.ai;keep();if(cfg.ai)loadVoices();else mute();label()})};

// ---- hint shows a beacon
let until=0;const beam=add(new T.CylinderGeometry(.08,.08,4,12),new T.MeshBasicMaterial({color:'#f0a830',transparent:true,opacity:.5,depthWrite:false}),0,-20,0);beam.castShadow=false;
const tool=t=>[...$('tools').children].find(b=>b.textContent==t),hint0=tool('Hint').onclick;
tool('Hint').onclick=()=>{if(st.phase!='look')return;const k=Object.keys(CASES[st.i][2]).find(k=>!st.pins.has(k));hint0();
  const o=k=='field'?items.find(g=>g.position.y>-10):spots[k];if(o){beam.position.set(o.position.x,2,o.position.z);until=performance.now()+8000}};
tool('Menu').onclick=()=>main();

// ---- hooks
const start7=start;start=i=>{if(flee){flee.g.position.copy(flee.home);flee=null}speaker=null;until=0;start7(i);
  if(cfg.ai&&pct=='ready')SUS.forEach(id=>synth(`At ${PLOT[i][1]}? I was ${WHO[id][7]}. Am I a suspect?`,VOICE[id]))};
const look7=look;look=id=>{speaker=spots[id]&&spots[id].userData.who?id:null;look7(id)};
const step0=self.step;
self.step=(t,dt)=>{step0(t,dt);
  if(src&&talk!==speaking)mute(); // the game called hush()
  if(!src&&(talk=='ana'||talk=='ben')&&speaker)talk=speaker; // move the right mouth
  beam.visible=t<until;
  if(!flee||!UI.hidden)return;
  goal.textContent+='\n○ Catch the suspect. Hold Shift or tap Run.';
  const p=flee.g.position,n=flee.path[0];
  if(Math.hypot(p.x-pos.x,p.z-pos.z)<1.3)return endChase(true);
  if(!n)return endChase(false);
  const dx=n[0]-p.x,dz=n[1]-p.z,d=Math.hypot(dx,dz),v=3.6*dt;
  if(d<=v){p.x=n[0];p.z=n[1];flee.path.shift()}else{p.x+=dx/d*v;p.z+=dz/d*v}
  flee.g.rotation.y=Math.atan2(dx,dz)};

// ---- UI pass: one dark button style, one amber accent, mono only for case-file headings
make('style','',document.head).textContent=`body,button,input{font-family:system-ui,sans-serif}h1,h2,#bar b,#card{font-family:'Courier New',monospace}
button,#menu button,#menu label{background:#1b2735;color:#f3ead6;border:1px solid #e9dcc033;border-radius:4px}button:where(:hover:enabled){background:#2a3a4f}
#menu button,#menu label{padding:12px 16px}#menu p{max-width:60ch}#panel{padding:16px}
#panel button{background:#fff9;color:#14212e;border-color:#14212e33}#panel button:where(:hover:enabled){background:#fff}#panel .go{background:#f0a830}`;
if(cfg.ai)loadVoices();
main();

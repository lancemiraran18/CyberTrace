// Story layer: log-based tracing, accusation scene, level complete, Tagalog. Loads last.
const MACS={},mac=()=>'A4:5E:'+Array.from({length:4},()=>(16+Math.random()*239|0).toString(16).toUpperCase()).join(':');
const hm=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');

// ---- forensics: event -> IP -> DHCP lease at that time -> MAC -> owner
function files(){const[bad,time,ip,ev]=PLOT[st.i],[h,m]=time.split(':').map(Number),t=h*60+m,a=Math.max(1,t-20),b=Math.min(1438,t+25),[x,y]=SUS.filter(s=>s!=bad);
  return{a,'auth.log':['08:01 10.0.0.12 ana login OK','08:15 10.0.0.15 ben login OK','09:40 203.0.113.9 ssh login BLOCKED by firewall','11:02 10.0.0.15 ben 1 failed login, then OK',`${time} ${ip} ${ev}`].sort().join('\n'),
    'dhcp.log':`lease time   ip          mac\n00:00-${hm(a-1)} ${ip} ${MACS[x]}\n${hm(a)}-${hm(b)} ${ip} ${MACS[bad]}\n${hm(b+1)}-23:59 ${ip} ${MACS[y]}`,
    'assets.csv':'mac,owner\n'+SUS.map(s=>`${MACS[s]},${WHO[s][0]}`).join('\n'),x,bad}}
const run5=run;run=line=>{const[c='',a='',f='auth.log']=line.trim().split(/\s+/),k=c.toLowerCase(),F=files();let r;
  if(k=='help')return 'ls, cat <file>, grep <word> <file>, scan, trace <ip>, block <ip>, doors, decode note.b64, clear, exit';
  if(k=='ls')return 'auth.log  dhcp.log  assets.csv  alert.txt  note.b64';
  if(k=='cat'&&['auth.log','dhcp.log','assets.csv'].includes(a))r=F[a];
  else if(k=='grep'){const s=F[f];if(!a||typeof s!='string')return 'Usage: grep <word> <file>';r=s.split('\n').filter(l=>l.toLowerCase().includes(a.toLowerCase())).join('\n')||'No match.'}
  else if(k=='trace'&&a==PLOT[st.i][2]){st.pins.add('term');status();r='This IP is inside the office. IPs move between devices: check dhcp.log for the MAC that held it at the attack time, then assets.csv.'}
  else if(k=='doors')r=`Badge swipes, office PC room:\n#${WHO[F.x][6]} out ${hm(Math.max(0,F.a-5))}\n#${WHO[F.bad][6]} in ${hm(F.a)}`;
  else return run5(line);
  st.seen.add(r);return r};
if($('chips'))for(const c of['cat dhcp.log','cat assets.csv']){const b=make('button','',$('chips'));b.textContent=c;b.onclick=()=>{cmd.value=c;submit()}}

// ---- accusation scene: prove IP, then device, then owner. Three lives.
const sc=make('div','scene');sc.hidden=true;let cine=null,beat=0;
const drama=new T.PointLight('#fff1d0',0,6);S.add(drama);
const cineCam=new T.PerspectiveCamera(52,1,.1,60),gap=()=>innerWidth<innerHeight?.7:1.3;
const el_=(tag,text,p=sc)=>{const n=make(tag,'',p);n.textContent=text;return n},btn=(p,t,fn)=>el_('button',t,p).onclick=fn;
function endScene(){clearInterval(beat);sc.hidden=true;document.body.classList.remove('cine');drama.intensity=0;
  if(cine){cine.home.forEach((p,i)=>spots[SUS[i]].position.copy(p));SUS.forEach(s=>rigs[s].mad=0);hemi.intensity=.34;cine=null}}
function accuseScene(){P.hidden=true;tm.hidden=true;if(document.pointerLockElement)document.exitPointerLock();
  endScene();st.pending=true;st.lives??=3;
  cine={home:SUS.map(s=>spots[s].position.clone()),pick:null,t:performance.now()};hemi.intensity=.12;drama.intensity=1.3;document.body.classList.add('cine');
  beat=setInterval(()=>{tone(55,.18,'sine',.5);tone(48,.2,'sine',.4,.22)},950);say('Silence. Show me your proof, detective.','boss');ask(0)}
function ask(n,note){const[bad,,ip]=PLOT[st.i];
  const[q,opts,right]=[['Which IP address did the attack come from?',[ip,'10.0.0.12','10.0.0.15','203.0.113.9'],ip],
    ['Which device (MAC) held that IP at the time?',SUS.map(s=>MACS[s]),MACS[bad]],
    ['Who owns that device? Name the culprit.',SUS.map(s=>WHO[s][0]),WHO[bad][0]]][n];
  sc.innerHTML='';sc.hidden=false;el_('h2','THE ACCUSATION');el_('p','♥'.repeat(st.lives));el_('p',q);if(note)el_('p',note);
  const row=el_('div','');shuffle(opts).forEach(o=>btn(row,o,()=>answer(n,o,right)));
  btn(sc,'Check the logs first',()=>{endScene();openTerm()})}
function answer(n,o,right){const who=n==2?SUS.find(s=>WHO[s][0]==o):null;
  if(who){cine.pick=who;cine.t=performance.now();rigs[who].mad=cine.t+6e4}
  if(o!=right){st.lives--;st.pen+=15;tone(110,.6,'sawtooth',.3);sc.classList.remove('shake');void sc.offsetWidth;sc.classList.add('shake');
    if(!st.lives)return lose();if(who){speaker=who;say('You have the wrong person!',who)}return ask(n,'Wrong. That is not what the logs show. (-15)')}
  if(n<2){tone(880,.25,'triangle',.3);return ask(n+1,'Confirmed.')}
  st.pending=false;if(Date.now()-st.t0<3e5)st.pts=Math.min(st.pts+10,100+st.pen);
  sc.innerHTML='';el_('h2','GUILTY');el_('p','Fine. It was my device. You traced me.');speaker=who;say('Fine. It was my device. You traced me.',who);
  const run_=st;setTimeout(()=>{if(st!==run_)return;endScene();chase(complete)},3500)}
function lose(){st.pending=false;sc.innerHTML='';el_('h2','CASE FAILED');el_('p','The culprit walked free. Trace again: log, then DHCP lease, then asset list.');
  btn(sc,'Retry case',()=>{endScene();start(st.i)});btn(sc,'All cases',()=>{endScene();menu()})}
debrief=()=>accuseScene();
shut.onclick=()=>{tm.hidden=true;if(st.pending)accuseScene()};

// ---- level complete
function complete(){debrief1();const score=Math.min(100,Math.max(0,st.pts-st.pen)),stars=score>=90?3:score>=70?2:1;
  const w=make('div','win');el_('div','CASE CLOSED',w).className='stamp';const row=el_('div','',w),num=el_('p','0 / 100',w);num.className='num';el_('p',CASES[st.i][5],w);
  btn(w,'Continue',()=>w.remove());
  for(let k=0;k<3;k++){const s=el_('b','★',row);if(k<stars)setTimeout(()=>{s.className='on';tone(660+k*220,.35,'triangle',.3)},800+k*450)}
  let n=0;const up=setInterval(()=>{n=Math.min(score,n+3);num.textContent=n+' / 100';if(n>=score)clearInterval(up)},35);
  for(let k=0;k<70;k++)make('i','',w).style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360},85%,60%);animation-delay:${Math.random()*1.5}s`}

// ---- Tagalog
const TL={'Missions':'Mga Misyon','Settings':'Mga Setting','How to play':'Paano maglaro','Back':'Bumalik','Resume mission':'Ituloy ang misyon','Full screen':'Buong screen','Cyber handbook':'Aklat ng Cyber','Test voice':'Subukan ang boses',
'Menu':'Menu','Hint':'Pahiwatig','Accuse':'Magparatang','Case file':'Talaan ng kaso','Notebook':'Kuwaderno','Close':'Isara','Use':'Gamitin','Run':'Takbo','Jump':'Talon','Jump (Space)':'Talon (Space)','Grab / Throw':'Damputin / Ihagis','Grab / Throw (G)':'Damputin / Ihagis (G)','Light / UV':'Ilaw / UV','Light / UV (F)':'Ilaw / UV (F)',
'Pin as evidence':'Gawing ebidensya','Remove from evidence':'Alisin sa ebidensya','Confront with evidence':'Harapin gamit ang ebidensya','Next case':'Susunod na kaso','All cases':'Lahat ng kaso','Continue':'Magpatuloy','Retry case':'Ulitin ang kaso','Alert':'Alerto','Not yet':'Hindi pa','Click to begin':'I-click para magsimula',
'Name the attack':'Pangalanan ang atake','Contain the damage':'Pigilan ang pinsala','Recommend prevention':'Magmungkahi ng pag-iwas','Choose one action.':'Pumili ng isang hakbang.','Which attack do your clues support?':'Anong atake ang pinatutunayan ng mga ebidensya mo?',
'Talk to a staff member':'Kausapin ang isang empleyado','Trace the culprit':'Tuntunin ang salarin','Contain and prevent':'Pigilan at iwasan','Replay incident':'Panoorin ang insidente','Live cameras':'Live na kamera','Save as evidence':'I-save bilang ebidensya','Exit':'Lumabas',
'THE ACCUSATION':'ANG PAGPAPARATANG','GUILTY':'MAY SALA','CASE FAILED':'BIGO ANG KASO','CASE CLOSED':'SARADO ANG KASO','Check the logs first':'Tingnan muna ang logs','Confirmed.':'Kumpirmado.','Apologize':'Humingi ng tawad'};
// long sentences are also replaced inside bigger text
Object.entries({
'A cybersecurity detective story. Every attack is simulated.':'Kuwentong detektib sa cybersecurity. Kunwari lang ang bawat atake.',
'Click objects or staff to investigate, then accuse.':'I-click ang mga gamit o empleyado para mag-imbestiga, saka magparatang.',
'Rain hits the glass.':'Bumubuhos ang ulan sa bintana.','Someone here is lying.':'May nagsisinungaling dito.',
'Ms. Ana reports messages sent from her account that she never wrote.':'Sabi ni Ms. Ana, may mga mensaheng ipinadala mula sa account niya na hindi siya ang sumulat.',
'Mr. Ben cannot open any office files.':'Hindi mabuksan ni Mr. Ben ang kahit anong file ng opisina.',
'Staff say the Wi-Fi keeps asking for their email password.':'Paulit-ulit daw na hinihingi ng Wi-Fi ang password ng email.',
'Unusual activity on the account of Mr. Ben.':'May kakaibang galaw sa account ni Mr. Ben.',
'Ms. Ana asks: was that call from IT real?':'Tanong ni Ms. Ana: totoo bang taga-IT ang tumawag?',
'Mr. Ben says his wallet balance suddenly dropped.':'Sabi ni Mr. Ben, biglang nabawasan ang laman ng e-wallet niya.',
'The customer database appeared for sale online.':'Ibinebenta na online ang database ng mga kostumer.',
'A strange program is sending files out of the office.':'May kakaibang programang nagpapadala ng mga file palabas ng opisina.',
'Accounting nearly sent ₱250,000 on an order from the Director.':'Muntik nang magpadala ang Accounting ng ₱250,000 sa utos daw ng Direktor.',
'An unknown device is sending office data out at night.':'May hindi kilalang device na nagpapadala ng data ng opisina tuwing gabi.',
'Staff scanned a menu QR code and their accounts now act strangely.':'Nag-scan ang mga empleyado ng QR ng menu at ngayon ay kakaiba na ang mga account nila.',
'Payroll was opened at midnight with the right password.':'Binuksan ang payroll nang hatinggabi gamit ang tamang password.',
'The system is crawling and the server hall is hot.':'Napakabagal ng sistema at mainit ang silid ng server.',
'Silence. Show me your proof, detective.':'Tahimik. Ipakita mo ang patunay, detektib.',
'Which IP address did the attack come from?':'Saang IP address nanggaling ang atake?',
'Which device (MAC) held that IP at the time?':'Aling device (MAC) ang may hawak ng IP na iyon noon?',
'Who owns that device? Name the culprit.':'Kanino ang device na iyon? Pangalanan ang salarin.',
'Wrong. That is not what the logs show. (-15)':'Mali. Hindi iyan ang nakasulat sa logs. (-15)',
'You have the wrong person!':'Maling tao ang pinaparatangan mo!',
'Fine. It was my device. You traced me.':'Sige na. Device ko nga iyon. Natunton mo ako.',
'The culprit walked free. Trace again: log, then DHCP lease, then asset list.':'Nakalusot ang salarin. Tuntunin muli: log, DHCP, saka listahan ng device.',
'You will never catch me!':'Hindi mo ako mahuhuli!','Catch the suspect. Hold Shift or tap Run.':'Habulin ang suspek. Pindutin ang Shift o Takbo.',
'Fine. You got me, detective.':'Sige na. Huli mo na ako, detektib.','That does not put me there.':'Hindi niyan pinatutunayang nandoon ako.','That proves nothing about me.':'Wala iyang pinatutunayan laban sa akin.',
'I saw nothing strange today. Check the computers and logs, detective.':'Wala akong napansing kakaiba. Tingnan mo ang mga computer at logs, detektib.',
'Nothing odd on my side. Keep looking around the office.':'Wala namang kakaiba sa akin. Maghanap ka pa sa opisina.',
'Do not guess. Trace the device, check the cameras and the logbook, then tell me who did it.':'Huwag manghula. Tuntunin ang device, tingnan ang CCTV at logbook, saka sabihin kung sino.',
'Nothing unusual here.':'Walang kakaiba rito.','in the lab charging my phone':'nasa lab at nagcha-charge ng telepono','at the front desk':'nasa front desk','doing my rounds':'nag-iikot bilang guwardiya','fixing a cable outside':'nag-aayos ng kable sa labas'
}).forEach(([k,v])=>TL[k]=v);
const LONG=Object.keys(TL).filter(k=>k.length>14).sort((a,b)=>b.length-a.length);
const tr=s=>cfg.lang!='tl'?s:s.split('\n').map(line=>{const[,mark='',body]=line.match(/^([✓○] )?(.*)$/);if(TL[body])return mark+TL[body];
  let t=body.replace(/At (\d\d:\d\d)\? I was (.+?)\. Am I a suspect\?/,'Noong $1? Ako ay $2. Suspek ba ako?');for(const k of LONG)t=t.split(k).join(TL[k]);
  return mark+t.replace(/^Mission (\d+)/,'Misyon $1').replace(/^Case (\d+)/,'Kaso $1').replace(/Pin 2 clues/,'Mag-pin ng 2 ebidensya').replace(/^Name the attack/,'Pangalanan ang atake')}).join('\n');
const seenText=new WeakMap();
function retext(n){let o=seenText.get(n);if(!o||n.nodeValue!==o.out)o={src:n.nodeValue};o.out=tr(o.src);seenText.set(n,o);if(n.nodeValue!==o.out)n.nodeValue=o.out}
const retextAll=root=>{if(root.nodeType==3)return retext(root);const w=document.createTreeWalker(root,4);for(let n;(n=w.nextNode());)if(!n.parentNode.closest('style,script'))retext(n)};

// Tagalog voice: the device's Filipino voice if it has one, else Meta MMS Tagalog (about 37 MB) in a worker
let tlw=null;const sayEn=say;
say=(text,id)=>{const plain=text.replace(/"/g,''),line=tr(plain);if(cfg.lang!='tl'||line==plain)return sayEn(text,id);
  const who=id=='boss'?'boss':speaker||id,n=++want;mute();hush();if(!cfg.voice)return;
  const v=window.speechSynthesis&&speechSynthesis.getVoices().find(v=>/^(fil|tl)/i.test(v.lang));
  if(v){const u=new SpeechSynthesisUtterance(line);u.voice=v;u.lang=v.lang;u.pitch=FEM.includes(who)?1.15:.85;u.onstart=()=>talk=who;u.onend=u.onerror=()=>talk=null;return speechSynthesis.speak(u)}
  if(!cfg.ai)return;
  tlw??=new Worker(URL.createObjectURL(new Blob([`const p=import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1').then(m=>m.pipeline('text-to-speech','bernettorlando/mms-tts-tgl-ONNX-q8',{dtype:'q8'}));onmessage=async({data:d})=>{try{const o=await(await p)(d.text);postMessage({id:d.id,audio:o.audio,rate:o.sampling_rate})}catch(e){postMessage({id:d.id,err:String(e)})}}`],{type:'text/javascript'})));
  badge.textContent='Tagalog voice: loading…';
  tlw.onmessage=({data:d})=>{if(d.err){badge.textContent='Tagalog voice failed. '+d.err.slice(0,70);return}if(d.id!=want||!ac)return;badge.textContent='';
    const buf=ac.createBuffer(1,d.audio.length,d.rate);buf.getChannelData(0).set(d.audio);const s=ac.createBufferSource();s.buffer=buf;s.playbackRate.value=FEM.includes(who)?1.12:.94;
    s.connect(sg);s.start();src=s;talk=speaking=who;s.onended=()=>{if(src==s){src=null;talk=null}}};
  tlw.postMessage({id:n,text:line})};

// ---- hooks
const main1=main;main=()=>{endScene();main1();node('button',cfg.lang=='tl'?'Wika: Tagalog':'Language: English',()=>{cfg.lang=cfg.lang=='tl'?'en':'tl';keep();retextAll(document.body);main()})};
tool('Menu').onclick=()=>main();
const start9=start;start=i=>{endScene();document.querySelectorAll('#win').forEach(w=>w.remove());SUS.forEach(s=>MACS[s]=mac());start9(i);
  if(cfg.lang=='tl'){clearInterval(typer);card.children[1].textContent=tr(`${PLOT[i][1]}. Rain hits the glass. ${CASES[i][1]} Someone here is lying.`)}};
const step9=self.step;self.step=(t,dt)=>{step9(t,dt);if(!cine)return;if(!UI.hidden)return endScene();
  SUS.forEach((s,i)=>{spots[s].position.set((i-1.5)*gap(),0,13.6);spots[s].rotation.y=rigs[s].yaw=0;rigs[s].head.rotation.y=0})};
const render9=R.render;R.render=(s,c)=>{if(!cine)return render9(s,c);
  const k=cine.pick?Math.min(1,(performance.now()-cine.t)/1800):0,x=cine.pick?(SUS.indexOf(cine.pick)-1.5)*gap():0;
  cineCam.aspect=innerWidth/innerHeight;cineCam.fov=cineCam.aspect<1?88:52;cineCam.updateProjectionMatrix();
  cineCam.position.set(x*k,1.6,16.6-1.9*k);cineCam.lookAt(x*k,1.45,13.6);drama.position.set(x,2.9,14.8);render9(s,cineCam)};

make('style','',document.head).textContent=`#scene{position:fixed;inset:0;z-index:7;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:8px;padding:2vh 12px 10vh;overflow:auto;text-align:center;color:#f3ead6;background:linear-gradient(#000 0 8vh,#0000 8vh 50%,#000d 75%,#000)}#scene[hidden]{display:none}
#scene h2{margin:0;color:#f0a830;letter-spacing:.08em}#scene p{margin:0}#scene div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#scene button{padding:12px 16px}.shake{animation:shk .4s}@keyframes shk{25%{translate:-10px 0}75%{translate:10px 0}}
body.cine :is(#tools,#goal,#pad,#stick,#use,#aim,#map,#burger){display:none!important}
#win{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;overflow:hidden;text-align:center;background:#0b131cf2;color:#f3ead6}
#win .stamp{font:700 clamp(34px,9vw,80px) 'Courier New',monospace;color:#f0a830;border:6px double;padding:4px 16px;animation:slam .6s cubic-bezier(.2,1.6,.4,1) both;rotate:-6deg}@keyframes slam{from{scale:4;opacity:0}}
#win b{display:inline-block;font-size:56px;color:#fff3}#win b.on{color:#f0a830;animation:pop .4s}@keyframes pop{from{scale:2.2}}#win .num{font-size:32px;margin:0}
#win i{position:absolute;top:-16px;width:8px;height:14px;pointer-events:none;animation:fall 2.8s linear 2 both}@keyframes fall{to{translate:0 110vh;rotate:720deg}}
@media(prefers-reduced-motion:reduce){#win i{display:none}#win .stamp,.shake{animation:none}}`;
new MutationObserver(list=>list.forEach(m=>m.type=='characterData'?retext(m.target):m.addedNodes.forEach(retextAll))).observe(document.body,{subtree:true,childList:true,characterData:true});
retextAll(document.body);main();

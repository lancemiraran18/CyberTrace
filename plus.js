// Plus: graphics levels, anime title cards, per-case alibis, chat, throw reactions, balut vendor, firing and hiring, voice pack. Loads last.
const $now=()=>performance.now(),pick=a=>a[Math.random()*a.length|0];
const capt=make('div','cap'),tcard=make('div','tc');let capT,cardT;
function sub(who,line){capt.textContent=who+': '+line;clearTimeout(capT);capT=setTimeout(()=>capt.textContent='',3500)}
function titleCard(a,b){tcard.innerHTML='';make('b','',tcard).textContent=a;make('span','',tcard).textContent=b;tcard.className='on';[196,196,392].forEach((f,k)=>tone(f,.3,'sawtooth',.12,k*.14));clearTimeout(cardT);cardT=setTimeout(()=>tcard.className='',1800)}
make('style','',document.head).textContent=`#cap{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:3;max-width:88vw;padding:6px 12px;background:#0b131ce6;color:#fff;border-radius:4px;pointer-events:none}#cap:empty{display:none}
#tc{position:fixed;inset:0;z-index:7;display:none;flex-direction:column;justify-content:center;align-items:center;gap:8px;pointer-events:none;color:#fff;text-align:center;background:linear-gradient(#0000 25%,#0b131cf2 25% 75%,#0000 75%),repeating-conic-gradient(#fff 0 1deg,#1d3f8f 1deg 6deg)}#tc.on{display:flex}#tc b{font:italic 900 clamp(32px,9vw,84px)/1 Impact,sans-serif;color:#ffd23f;text-shadow:4px 4px #b3161b}`;

// more people: name, x, z, shirt, hair, voice
const NEW={bea:['Janitor Bea',9,7,'#3f8f7a','#221710','af_sarah'],noel:['HR Noel',-9,14,'#7b5ea7','#111111','am_echo'],kim:['Barista Kim',3,36,'#c46a2d','#3a2416','bf_emma'],pedring:['Mang Pedring',-6,25,'#8a8f55','#cccccc','bm_george']};
FEM.push('bea','kim');
for(const[id,[name,x,z,shirt,hair,v]]of Object.entries(NEW)){const g=hot(id,x,0,z);reg(id,name);g.userData.who=1;build(id,shirt,hair);mouths[id]||=box(.075,.018,.012,'#7a3b36',0,1.775,.182,g);VOICE[id]=v;solidAt(x,z,.45,.45);
  const s=new T.Sprite(new T.SpriteMaterial({map:page(name,'','#0b131c',330,56)}));s.position.y=2.05;s.scale.set(.6,.1,1);g.add(s)}

const CHAT={ana:['I write every password on a sticky note. Please do not tell anyone.','Coffee first, incidents later.'],ben:['My dog is named Brownie. My password too. Should I change it?','Overtime again tonight.'],
leo:['Is it true detectives never sleep?','I am still learning the ticket system.'],carla:['Every visitor signs my logbook. Almost every visitor.','The phone never stops ringing.'],
jun:['Night shift is quiet. Too quiet.','I check every door twice.'],rico:['Have you tried turning it off and on?','Somebody keeps unplugging my cables.'],
cruz:['I need facts, not guesses.','This company cannot afford another incident.'],tony:['Balut is best with salt and vinegar, boss.','I see everyone who uses the back door.'],
mia:['Sit down, you look tired.','People talk a lot over coffee.'],dex:['Backups. Did anyone test the backups?'],lina:['Server room is cold. I like it.'],
bea:['I empty every bin. You would be surprised what people throw away.','Shred your printouts!'],noel:['New hires start with security training. Now they really will.','Nobody reads the policy until something breaks.'],
kim:['Free Wi-Fi here has a password on the counter. Ask me, not a stranger.','One iced coffee for the detective?'],pedring:['I drove past at night and saw one light still on.','Young people click everything.']};
const OUCH=['Hey! Watch it!','Aray! What was that for?','Detective! I am not evidence!','Throw that again and I call the guard.'];

// alibis change every case: leo, carla, jun, rico
const ALIBI=[['asleep at my boarding house','locking up and riding home','doing my rounds','testing the backup server'],
['buying breakfast from Tony','at the front desk','sleeping after night shift','stuck in traffic'],
['on lunch break at the café','sorting parcels at reception','watching the front gate','up a ladder fixing a light'],
['playing online games at home','asleep in bed','patrolling the alley with my flashlight','at a family birthday'],
['printing reports in the lab','on the desk phone with a courier','checking visitor IDs','installing a printer'],
['eating dinner at the café','walking to the jeepney stop','having balut outside','packing my toolbag to go home']];
console.assert(ALIBI.every(a=>a.length==SUS.length),'Bad alibi data');

// firing and hiring
const HIRES=['Joy','Marco','Tess','Paolo','Ria','Gelo'];cfg.hired??={};cfg.peso??=100;
function applyHires(){for(const id in cfg.hired){const[name,shirt]=cfg.hired[id],w=WHO[id],g=spots[id];w[0]=name;NAMES[IDS.indexOf(id)]=name;
  g.traverse(o=>{if(o.isSprite)o.material.map=page(name,'New hire','#13706f',330,110);else if(o.material?.color&&'#'+o.material.color.getHexString()==w[3])o.material.color.set(shirt)});w[3]=shirt}}
applyHires();
const endP=endChase;endChase=c=>{const id=PLOT[st.i][0],old=WHO[id][0],n=Object.keys(cfg.hired).length+(cfg.fired|0);endP(c);
  const name=old.split(' ').slice(0,-1).join(' ')+' '+HIRES[n%HIRES.length],line=`${old.split(' ').pop()}, you are fired. Security will walk you out.`;
  cfg.fired=(cfg.fired|0)+1;cfg.hired[id]=[name,`#${['8e3b46','2b6c8f','5d7a2a','6a4c93'][n%4]}`];cfg.peso+=50;keep();
  make('p','',P).textContent=`Director Cruz: "${line}" HR hires ${name} for the next case.`;speaker='cruz';say(line,'cruz')};

// chat and vendor on top of the normal talk panel
function addBtn(text,fn){const b=make('button','',P);b.textContent=text;b.onclick=fn}
const lookP=look;look=id=>{if(st.phase!='look')return;const name=NAMES[IDS.indexOf(id)];
  if(NEW[id]){speaker=id;show(name,CHAT[id][0]);say(CHAT[id][0],id)}else lookP(id);
  if(!CHAT[id]||P.hidden)return;const talkTo=line=>{speaker=id;P.querySelector('p').textContent=line;say(line,id)};
  addBtn('Chat',()=>talkTo(pick(CHAT[id])));
  addBtn('Ask about the suspects',()=>{const s=pick(SUS.filter(x=>x!=id));talkTo(`${WHO[s][0]} says they were ${WHO[s][7]} at ${PLOT[st.i][1]}. Check that against the evidence.`)});
  if(id=='tony')addBtn(`Buy balut, ₱20 (you have ₱${cfg.peso})`,()=>{if(cfg.peso<20)return talkTo('No money, no balut, boss. Solve a case first.');
    cfg.peso-=20;keep();noise(.15,.4,900);const k=Object.keys(CASES[st.i][2]).find(k=>!st.pins.has(k));
    talkTo('Here, hot balut with salt and vinegar. Free tip: '+(k?`look closer at ${NAMES[IDS.indexOf(k)]||'the field item'}.`:'you already have the main clues.'))})};
{const g=spots.tony;cyl(.28,.22,.24,'#b98b4e',.55,.45,.15,g);cyl(.03,.03,.34,'#6b4c33',.55,.17,.15,g);for(let i=0;i<9;i++)ball(.06,'#efe6d2',.55+Math.cos(i*2.4)*.15*(i/9),.6,.15+Math.sin(i*2.4)*.15*(i/9),g).scale.y=1.3}
let shout=0,ouch=0;
function vendor(t){const p=spots.tony.position,d=Math.hypot(p.x-pos.x,p.z-pos.z);if(t<shout||d>22||!P.hidden||src||window.speechSynthesis?.speaking)return;shout=t+9000;
  const line='Baluuut! Balot, penoy! Mainit pa!';sub('Tony',line);if(!cfg.voice||!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(line),v=speechSynthesis.getVoices().find(v=>/^(fil|tl)/i.test(v.lang));if(v)u.voice=v;u.volume=Math.max(.15,1-d/22)*cfg.sfx;u.rate=.8;u.pitch=1.2;u.onstart=()=>talk='tony';u.onend=()=>talk=null;speechSynthesis.speak(u)}

// throw reactions
const stepP=self.step;self.step=(t,dt)=>{stepP(t,dt);if(!UI.hidden)return;vendor(t);
  for(const b of bodies){if(b===held||b.v.length()<1.5||t<ouch)continue;const q=b.o.position;
    const id=Object.keys(rigs).find(id=>{const p=spots[id].position;return q.y<2.2&&Math.hypot(q.x-p.x,q.z-p.z)<.55});if(!id)continue;
    ouch=t+1500;rigs[id].mad=t+4000;b.v.multiplyScalar(-.35);const line=pick(OUCH);speaker=id;tone(160,.2,'square',.2);sub(NAMES[IDS.indexOf(id)],line);say(line,id)}};

// graphics levels
cfg.gfx??=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||coarse?0:2;
const tiny=[];(function walk(o){if(o.userData.who)return;if(o.isMesh){o.geometry.boundingSphere||o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<.05&&!o.userData.id)tiny.push(o)}o.children.forEach(walk)})(S);
function gfx(){const g=cfg.gfx;R.setPixelRatio([.7,1,Math.min(devicePixelRatio,2)][g]);R.setSize(innerWidth,innerHeight);cfg.shadows=g==2;sun.castShadow=cfg.shadows;
  tiny.forEach(o=>o.visible=g>0);S.traverse(o=>{if(o.isPointLight)o.visible=g>0});R.domElement.style.filter=g==2?'saturate(1.25) contrast(1.08)':''}
const renderP=R.render.bind(R);let drawn=0;R.render=(s,c)=>{if(!cfg.gfx&&!R.getRenderTarget()){const n=$now();if(n-drawn<31)return;drawn=n}renderP(s,c)};
const monitorP=monitor;monitor=t=>{if(cfg.gfx)monitorP(t)};
const settingsP=settings;settings=()=>{settingsP();node('button',`Graphics: ${['Low (fastest)','Medium','High'][cfg.gfx]}`,()=>{cfg.gfx=(cfg.gfx+1)%3;gfx();keep();settings()})};
gfx();

// voice pack: download once from the menu, never during a case
async function voicePack(){cfg.ai=true;keep();loadVoices();main();
  try{const c=await caches.open('kokoro-voices');for(const v of new Set(Object.values(VOICE))){const u=`https://huggingface.co/${MODEL}/resolve/main/voices/${v}.bin`;if(!await c.match(u))await c.add(u)}cfg.pack=true;keep();main()}
  catch(e){sub('Voice pack','Download failed. Check your connection and try again.')}}
const mainP=main;main=()=>{mainP();if(!cfg.pack)node('button','Download AI voice pack (about 90 MB, once)',voicePack)};
const sayP=say;say=(text,id)=>{const who=id=='boss'?'boss':speaker||id;sayP(text,id);const n=want;
  if(cfg.voice&&cfg.ai&&tts&&cfg.lang!='tl')setTimeout(()=>{if(n==want&&!src){want++;badge.textContent='';device(text.replace(/"/g,''),who)}},5000)};

const startP=start;start=i=>{if(loading){main();return sub('Voice pack','Still loading. Wait for it to finish.')}
  applyHires();SUS.forEach((id,k)=>WHO[id][7]=ALIBI[(i<6?i:i+k+1)%6][k]);startP(i);titleCard(`CASE ${i+1}`,TITLES[i])};
{const b=tool('Accuse'),go=b.onclick;b.onclick=()=>{if(st.phase=='look'&&st.pins.size>1)titleCard('DEDUCTION TIME','Name the attack.');go()}}
main();

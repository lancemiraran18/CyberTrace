// Reactions, things to throw, the bin toss and badges.
(()=>{
// per person: when you aim at them, second hit, third hit, hello
const REACT={
ana:['Detective, please do not. My desk is already a mess.','Ay! My hair! I just fixed it.','I already lost my password today. Leave me my dignity.','Oh, detective. Thank goodness you are here.'],
ben:['Whoa, careful. My dog fetches better than you throw.','Ow! That one went straight into my overtime.','Is this about my password? I said I will change it.','Hey, detective. Rough day, huh?'],
leo:['Sir? Is that part of the training?','Ouch! Interns are not target practice.','I am writing this in my internship journal.','Detective! Can I watch how you do it?'],
carla:['Visitors do not throw things in my lobby.','Hey! You nearly knocked the phone off the hook.','That is going in the logbook, with the time.','Welcome. Please sign the logbook.'],
jun:['Drop it. Slowly.','Good arm. Bad idea.','One more and I walk you out, detective or not.','Evening. Stay out of trouble.'],
rico:['Careful, that could be somebody else\'s router.','Ow! Try turning yourself off and on again.','You break it, you file the ticket.','Yo. Did you break something already?'],
cruz:['Detective. I am watching you.','I hired a detective, not a dodgeball team.','That is going in your performance review.','Detective. I expect results.'],
tony:['Boss, not near my balut!','Aray! My basket! My babies!','Buy balut first before you attack the vendor.','Boss! Hot balut, fresh tonight.'],
mia:['That is not how we serve things in this cafe.','Hey! I am holding hot coffee here.','No more refills for you.','Hi there. Long night?'],
dex:['Please tell me that is backed up.','Ow! My spreadsheet flashed before my eyes.','I will depreciate you for that.','Oh, hi. Mind the receipts.'],
lina:['Put it down before you unplug something.','Ow. Logged, time stamped and saved in three places.','Do you want the servers to go down? This is how.','Hello. Do not touch the red cable.'],
bea:['I just mopped there. Do not you dare.','Hey! Who do you think picks that up?','One more and you clean the whole office.','Watch your step, the floor is wet.'],
noel:['Detective, there is a policy about this.','Ow! That is a workplace incident.','I am booking you for a behavior seminar.','Good to see you. Did you finish your security training?'],
kim:['Customers sit. They do not throw.','Hoy! My apron!','Your next coffee costs double.','Welcome to the Blue Cup!'],
pedring:['Easy, young one. These bones are old.','Aruy! In my day we respected our elders.','I saw that. I see everything on this street.','Good evening, young one.']};
const SHARED={chair:'A chair? Really, detective?',box:'Ow! That box is heavy.',ball:'Hey! Nice throw. Not.',paper:'Paper? Very mature.',duck:'Did you just throw a duck at me?',book:'Ow! That was the security handbook.',
  carry:'What are you doing with that?',grabbed:'Hey! Hands off, detective.',light:'Get that light out of my face.',sorry:'Fine. Apology accepted. Do not do it again.',sulk:'I am not talking to you until you apologize.'};
self.funLines=()=>Object.keys(REACT).flatMap(id=>[...REACT[id],...Object.values(SHARED)].map(l=>[id,l]));
console.assert(Object.keys(rigs).every(id=>REACT[id]?.length==4),'Someone has no reaction lines');

// ---- badges
const BADGES={throw:['First throw','Throw anything.'],hit:['Bullseye','Hit someone with a thrown object.'],duck:['Quack attack','Hit someone with the rubber duck.'],
  basket:['Nothing but bin','Throw paper, a ball or the duck into a bin.'],streak:['Hot hand','Three bin shots in a row.'],tackle:['Stop right there','Stun a running suspect with a throw.'],
  sorry:['Peacemaker','Apologize to someone you bothered.'],meet:['Meet the team','Talk to 10 different people.'],solved:['Case closed','Solve a case.'],spotless:['Spotless','Earn 3 stars on a case.']};
cfg.badges??={};
const note_=make('div','toast');let noteT;
const toast=text=>{note_.textContent=text;clearTimeout(noteT);noteT=setTimeout(()=>note_.textContent='',2800)};
function unlock(k){if(cfg.badges[k])return;cfg.badges[k]=1;keep();toast('Badge earned: '+BADGES[k][0]);[784,988,1175].forEach((f,i)=>tone(f,.25,'triangle',.2,i*.09));rumble(.3,150)}
function badges(){screen_('Badges');for(const[k,[n,d]]of Object.entries(BADGES))node('p',`${cfg.badges[k]?'★':'☆'} ${n}. ${d}`);node('button','Back',main)}
const mainF=main;main=()=>{mainF();node('button',`Badges (${Object.keys(cfg.badges).length} of ${Object.keys(BADGES).length})`,badges)};

// ---- more things to throw, and a second bin in the office
for(const b of bodies){b.kind=b.r>.3?'chair':b.r>.2?'box':'ball';b.drop={chair:1.1,box:.45,ball:.38}[b.kind]}
const thing=(kind,x,z,r,y0,e,f,draw)=>{const o=new T.Group();o.position.set(x,y0,z);S.add(o);draw(o);body(o,r,y0,e,f);Object.assign(bodies.at(-1),{kind,drop:.34})};
const paper=(x,z)=>thing('paper',x,z,.09,.09,.35,5,o=>add(new T.IcosahedronGeometry(.09,0),M('#f4f4f0',.95),0,0,0,o));
const duck=(x,z)=>thing('duck',x,z,.12,.11,.65,3,o=>{ball(.11,'#f7c92f',0,0,0,o).scale.set(1,.8,1.25);ball(.07,'#f7c92f',0,.11,.08,o);box(.05,.025,.06,'#e8761c',0,.1,.16,o);for(const s of[-1,1])ball(.014,'#111',s*.035,.13,.138,o)});
const book=(x,z,c)=>thing('book',x,z,.14,.04,.1,8,o=>{box(.22,.06,.3,c,0,0,0,o);box(.2,.042,.29,'#eee',.015,0,0,o)});
for(const[x,z]of[[1.3,2],[1.65,2.2],[1.45,2.55],[-10,14],[-9,15],[1.5,33]])paper(x,z);
duck(-1.3,2.1);duck(-19,20);book(-2.6,.4,'#8e3b46');book(2,11,'#2b6c8f');book(-22,13,'#5d7a2a');
for(const b of bodies)b.home=b.o.position.clone();
console.assert(!bodies.some(b=>blocked(b.home.x,b.home.z)),'A throwable starts inside a wall');
const bins=[spots.bin.position];
{const g=new T.Group();g.position.set(2.7,0,1.3);S.add(g);cyl(.3,.23,.55,M('#48525c',.4,.6),0,.28,0,g);cyl(.27,.27,.01,'#0b131c',0,.556,0,g);solidAt(2.7,1.3,.5,.5);bins.push(g.position)}

// ---- reactions
const mood={},greeted=new Set,met=new Set,warned=new Set,pops=[];
let quiet=0,aimT=0,lightT=0,streak=0,lastShot=null;
const dist=id=>Math.hypot(spots[id].position.x-pos.x,spots[id].position.z-pos.z);
const clear=p=>{for(let k=1;k<18;k++){const x=pos.x+(p.x-pos.x)*k/18,z=pos.z+(p.z-pos.z)*k/18;if(BLOCK.some(([a,b,c,d,h])=>h==9&&x>a&&x<b&&z>c&&z<d))return false}return true};
const speakAs=(id,line)=>{quiet=performance.now()+3500;speaker=id;say(line,id);sub(NAMES[IDS.indexOf(id)],line)};
const bang=paint(64,64,g=>{g.fillStyle='#f0a830';g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?17:31;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.fill();g.fillStyle='#14212e';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('!',32,43)});
function bother(id){const r=rigs[id],now=performance.now();r.hit=now;r.mad=now+5000;
  const s=new T.Sprite(new T.SpriteMaterial({map:bang,depthTest:false,toneMapped:false}));s.position.copy(spots[id].position);s.position.y=2.5;S.add(s);pops.push([s,now]);
  return mood[id]=(mood[id]||0)+1}
function hit(id,b){const n=bother(id);b.live=false;b.v.x*=-.35;b.v.z*=-.35;b.v.y=1.2;
  speakAs(id,n==1?SHARED[b.kind]:REACT[id][n==2?1:2]);tone(160,.2,'square',.2);rumble(.9,220);unlock('hit');
  if(b.kind=='duck'){[520,390].forEach((f,i)=>tone(f,.12,'sawtooth',.25,i*.09));unlock('duck')}
  if(n==3&&st.phase=='look'){st.pen+=5;toast('Director Cruz: stop hitting the staff (-5)')}
  if(flee&&flee.g==spots[id]){flee.stun=performance.now()+2500;unlock('tackle')}}
function basket(b){b.live=false;b.scored=true;b.v.set(0,0,0);b.o.position.copy(b.home);streak++;cfg.peso+=5;keep();
  toast(`In the bin. +₱5, you have ₱${cfg.peso}${streak>1?`, ${streak} in a row`:''}`);[660,880].forEach((f,i)=>tone(f,.18,'sine',.3,i*.08));rumble(.4,100);unlock('basket');if(streak>=3)unlock('streak')}
// called by the physics for a thrown object, with where it is about to be
self.hitTest=(b,x,y,z)=>{
  if(['paper','ball','duck'].includes(b.kind)&&b.v.y<0&&y>.5&&y<1.1&&bins.some(p=>Math.abs(x-p.x)<.58&&Math.abs(z-p.z)<.58)){basket(b);return true}
  if(y<2.1)for(const id in rigs){const p=spots[id].position;if(Math.abs(x-p.x)<.55&&Math.abs(z-p.z)<.55){hit(id,b);return true}}
  return false};
self.onThrow=b=>{b.live=true;if(lastShot&&!lastShot.scored)streak=0;lastShot=b;b.scored=false;noise(.14,.3,1200);unlock('throw')};
self.onGrab=b=>{
  if(b){noise(.05,.25,900);rumble(.2,60);const id=Object.keys(rigs).filter(id=>dist(id)<3.5&&clear(spots[id].position)).sort((a,c)=>dist(a)-dist(c))[0];if(id)speakAs(id,SHARED.carry)}
  else if(near&&rigs[near]&&dist(near)<2.2){bother(near);rumble(.5,100);speakAs(near,SHARED.grabbed)}};

// stagger when hit, arms up when you aim at them
for(const id in rigs)spots[id].rotation.order='YXZ';
const poseF=pose;pose=(id,v,t,dt)=>{poseF(id,v,t,dt);const r=rigs[id],k=(performance.now()-r.hit)/600;
  spots[id].rotation.x=!calm&&k<1?-Math.sin(k*Math.PI)*.3:0;
  if(performance.now()<r.guard){r.arms.forEach(a=>a.rotation.x=-1.9);r.fore.forEach(f=>f.rotation.x=-1.4)}};

function tick(t,dt){const now=performance.now();
  for(let i=pops.length;i--;){const[s,t0]=pops[i],k=(now-t0)/800;if(k>1){S.remove(s);s.material.dispose();pops.splice(i,1)}else s.scale.setScalar(.22+.18*Math.sin(k*Math.PI))}
  if(!UI.hidden||cine)return;
  let target=null;
  if(held){C.getWorldDirection(dir);target=Object.keys(rigs).find(id=>{const v=spots[id].position.clone();v.y=1.4;v.sub(C.position);return v.length()<5&&v.normalize().dot(dir)>.94&&clear(spots[id].position)})}
  else warned.clear();
  if(target){rigs[target].guard=now+300;aimT+=dt;if(aimT>.35&&!warned.has(target)){warned.add(target);speakAs(target,REACT[target][0])}}else aimT=0;
  if(mode&&near&&rigs[near]){lightT+=dt;if(lightT>1&&now>quiet){rigs[near].mad=now+3000;speakAs(near,SHARED.light);quiet=now+9000}}else lightT=0;
  if(st.phase=='look'&&P.hidden&&!held&&!clip&&!src&&now>quiet){const id=Object.keys(rigs).find(id=>!greeted.has(id)&&dist(id)<3&&clear(spots[id].position));if(id){greeted.add(id);speakAs(id,REACT[id][3]);quiet=now+6000}}
  if(P.hidden&&(held||!near)){const b=held||aimed();if(b){use.hidden=false;const text=`${padOn?'X':coarse?'Tap':'G'}: ${held?'throw':'grab'} ${b.kind}`;if(use.textContent!=text)use.textContent=text}}}
press(use,()=>held||!near?grab():look(near));
const stepF=self.step;self.step=(t,dt)=>{stepF(t,dt);tick(t,dt)};

// ---- hooks
const startF=start;start=i=>{held=null;for(const b of bodies){b.o.position.copy(b.home);b.v.set(0,0,0);b.live=false}
  for(const id in mood)delete mood[id];greeted.clear();streak=0;quiet=performance.now()+6000;startF(i)};
const lookF=look;look=id=>{lookF(id);if(st.phase!='look'||!rigs[id]||P.hidden)return;
  greeted.add(id);met.add(id);if(met.size>=10)unlock('meet');
  if(!mood[id])return;
  const muted=mood[id]>1?[...P.querySelectorAll('button')].filter(b=>/^(Chat|Ask about)/.test(b.textContent)).map(b=>[b,b.onclick]):[];
  const answer=line=>{P.querySelector('p').textContent=line;speaker=id;say(line,id)};
  for(const[b]of muted)b.onclick=()=>answer(SHARED.sulk);
  const sorry=make('button','',P);sorry.textContent='Apologize';
  sorry.onclick=()=>{delete mood[id];rigs[id].mad=0;unlock('sorry');for(const[b,f]of muted)b.onclick=f;sorry.remove();answer(SHARED.sorry)}};
const doneF=complete;complete=()=>{doneF();unlock('solved');if(cfg.stars[st.i]>=3)unlock('spotless')};

make('style','',document.head).textContent=`#toast{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:9;max-width:90vw;padding:8px 14px;background:#e9dcc0;color:#14212e;border-left:4px solid #7a1f1f;border-radius:4px;pointer-events:none}#toast:empty{display:none}
@media(min-width:700px){#menu{display:grid;grid-template-columns:repeat(2,minmax(0,320px));align-content:start;justify-content:start}#menu>:is(h1,h2,p){grid-column:1/-1}}`;
main();
})();

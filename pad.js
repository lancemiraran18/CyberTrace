// Xbox controller (Gamepad API, standard mapping): walk, look, act, and drive every menu.
(()=>{
const A=0,B=1,X=2,Y=3,LB=4,RB=5,LT=6,RT=7,VIEW=8,MENU=9,UP=12,DOWN=13,LEFT=14,RIGHT=15;
const gp=()=>[...navigator.getGamepads?.()||[]].find(Boolean);
const dead=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82;
let was=[],navDir='',navAt=0,idx=0,shown=null,walking=false,running_=false;
self.padOn=false;
self.rumble=(k=.5,ms=120)=>{if(padOn)gp()?.vibrationActuator?.playEffect('dual-rumble',{duration:ms,strongMagnitude:k,weakMagnitude:k})?.catch(()=>{})};
const legend=make('div','padhint');legend.hidden=true;
const stop=()=>{if(walking){joy.x=joy.y=0;walking=false}if(running_)running_=keys.ShiftLeft=false};
const setPad=on=>{if(on==padOn)return;padOn=on;legend.hidden=!on;document.body.classList.toggle('pad',on);if(!on)stop()};
for(const e of['keydown','pointerdown','mousemove'])addEventListener(e,()=>setPad(false));
addEventListener('gamepadconnected',()=>sub('Controller','connected. Press any button.'));
addEventListener('gamepaddisconnected',()=>setPad(false));

const layer=()=>$('win')||[sc,tv,card,UI,tm,P].find(n=>!n.hidden);
const options=l=>[...l.querySelectorAll('button,input')].filter(n=>!n.disabled&&n.type!='text'&&n.getClientRects().length);
const named=(l,...t)=>options(l).find(n=>t.includes(n.textContent));
function focusStep(l,dx,dy){const list=options(l),cur=document.activeElement;
  if(!list.includes(cur))return list[0]?.focus();
  if(cur.type=='range'&&dx){cur[dx>0?'stepUp':'stepDown'](2);return cur.dispatchEvent(new Event('input'))}
  const mid=n=>{const r=n.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[cx,cy]=mid(cur);
  let best,low=1e9;for(const n of list){const[x,y]=mid(n),ahead=(x-cx)*dx+(y-cy)*dy,cost=ahead+3*Math.abs((x-cx)*dy+(y-cy)*dx);
    if(n!=cur&&ahead>4&&cost<low){low=cost;best=n}}
  if(best){best.focus();best.scrollIntoView({block:'nearest'})}}
function back(l){
  if(l==P){P.hidden=true;hush()}else if(l==card)skip();else if(l==tv)closeTv();else if(l==tm)shut.click();
  else if(l==UI)(named(l,'Back','Bumalik')||named(l,'Resume mission','Ituloy ang misyon'))?.click();
  else if(l==sc)named(l,'Check the logs first','Tingnan muna ang logs')?.click();
  else options(l)[0]?.click()}

function poll(t,dt){const g=gp();if(!g)return stop();
  const now=g.buttons.map(b=>b.pressed||b.value>.5),hit=now.map((v,i)=>v&&!was[i]),on=i=>hit[i],[lx,ly,rx,ry]=[0,1,2,3].map(i=>dead(g.axes[i]||0));
  if(now.some(Boolean)||lx||ly||rx||ry)setPad(true);
  was=now;if(!padOn)return;
  const l=layer(),talking=l==P;
  if(on(MENU))return UI.hidden?main():named(UI,'Resume mission','Ituloy ang misyon')?.click();
  if(l){
    if(l!=shown)idx=0;
    const cur=document.activeElement,list=options(l);
    if(list.includes(cur))idx=list.indexOf(cur);else list[Math.min(idx,list.length-1)]?.focus();
    // in a talk panel the left stick still walks, so only the D-pad picks
    const nx=now[RIGHT]?1:now[LEFT]?-1:!talking&&Math.abs(lx)>.5?Math.sign(lx):0,ny=nx?0:now[DOWN]?1:now[UP]?-1:!talking&&Math.abs(ly)>.5?Math.sign(ly):0;
    const d=nx||ny?nx+','+ny:'';
    if(d&&(d!=navDir||t>navAt)){focusStep(l,nx,ny);navAt=t+(d!=navDir?350:130)}navDir=d;
    if(on(A)){if(l==card)skip();else if(l.contains(document.activeElement))document.activeElement.click()}
    else if(on(B))back(l);
    else if(l==tv&&(on(LB)||on(RB))){const m=['grid',0,1,2,3];feed.mode=m[(m.indexOf(feed.mode)+(on(RB)?1:4))%5]}
  }else{
    if(on(A)&&near)look(near);
    if(on(B))jump();
    if(on(X)||on(RT))grab();
    if(on(Y))note.click();
    if(on(LB))torch();
    if(on(RB))tool(tr('Hint'))?.click();
    if(on(UP))tool(tr('Case file'))?.click();
    if(on(DOWN))tool(tr('Accuse'))?.click();
    if(on(VIEW))map.classList.toggle('big')}
  shown=l;
  if(!l||talking){
    if(talking&&(lx||ly))P.hidden=true; // walking away closes the panel, same as the keyboard
    if(lx||ly){joy.x=lx;joy.y=ly;walking=true}else if(walking){joy.x=joy.y=0;walking=false}
    turn(rx*Math.abs(rx)*dt,ry*Math.abs(ry)*dt*.7,3);
    if(now[LT]!=!!running_)running_=keys.ShiftLeft=now[LT];
  }else{stop();if(ry)(l==tm?out:l).scrollTop+=ry*700*dt}
  let text=!l?'A use   X grab or throw   B jump   Y notebook   LB light   RB hint   LT run':l==tv?'D-pad choose   A select   LB RB camera   B exit':'D-pad choose   A select   B back';
  if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)text='Click the game once to turn sound on';
  if(legend.textContent!=text)legend.textContent=text}

// typing is not possible on a controller: one button per address in the log
const ips=make('div','ips',tm);tm.insertBefore(ips,cmd);
const openP=openTerm;openTerm=()=>{openP();ips.innerHTML='';
  for(const ip of[...new Set(files()['auth.log'].match(/\d+(\.\d+){3}/g))].sort()){const b=make('button','',ips);b.textContent='trace '+ip;b.onclick=()=>{cmd.value=b.textContent;submit()}}};

const stepG=self.step;self.step=(t,dt)=>{stepG(t,dt);poll(t,dt)};
make('style','',document.head).textContent='body.pad :focus{outline:3px solid #f0a830;outline-offset:1px}#padhint{position:fixed;left:10px;bottom:68px;z-index:9;max-width:calc(100% - 20px);padding:4px 10px;white-space:pre-wrap;background:#0b131ce6;color:#f3ead6;border-radius:4px;font-size:13px;pointer-events:none}#padhint[hidden]{display:none}#ips{display:flex;flex-wrap:wrap;gap:4px}#ips button{font-size:13px;padding:6px 8px}';
})();

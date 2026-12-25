// Voice pack: the list of every line the cast can say (voice/*.mp3 is rendered from it), and the offline download. Loads last.
(()=>{
self.voiceLines=()=>{const out=new Map(),add=(id,text)=>{const v=VOICE[id],s=text.replace(/"/g,'');out.set(vkey(v,s),[vkey(v,s),v,s])};
  add('boss','Silence. Show me your proof, detective.');add('boss','Detective, this is your voice check.');
  CASES.forEach((c,i)=>{add('boss',c[1]);const time=PLOT[i][1];
    for(const id of['ana','ben'])if(c[2][id])add(id,c[2][id]);
    SUS.forEach((id,k)=>{add(id,`At ${time}? I was ${ALIBI[(i<6?i:i+k+1)%6][k]}. Am I a suspect?`);add('tony',`Around ${time} someone slipped out the back door with a ${WHO[id][5]}.`)})});
  add('ana','I saw nothing strange today. Check the computers and logs, detective.');add('ben','Nothing odd on my side. Keep looking around the office.');
  add('cruz','Do not guess. Trace the device, check the cameras and the logbook, then tell me who did it.');
  for(const id in LINES)add(id,LINES[id][5]);
  for(const id in CHAT){CHAT[id].forEach(l=>add(id,l));add(id,HEARD)}
  for(const id of SUS)for(const l of['Fine. You got me, detective.','That does not put me there.','That proves nothing about me.','You have the wrong person!','Fine. It was my device. You traced me.','You will never catch me!'])add(id,l);
  for(const name of['Leo','Carla','Jun','Rico',...HIRES])add('cruz',`${name}, you are fired. Security will walk you out.`);
  add('tony','No money, no balut, boss. Solve a case first.');
  const tip='Here, hot balut with salt and vinegar. Free tip: ';add('tony',tip+'you already have the main clues.');
  for(const k of new Set(CASES.flatMap(c=>Object.keys(c[2]))))add('tony',`${tip}look closer at ${NAMES[IDS.indexOf(k)]||'the field item'}.`);
  for(const[id,line]of funLines())add(id,line);
  return[...out.values()]};
const missing=voiceLines().filter(l=>!PACK.has(l[0]));
console.assert(!missing.length,`Voice pack is missing ${missing.length} lines`);

// download button when the game is served from a website; opened from a folder, the files are already here
const web=location.protocol.startsWith('http')&&self.caches,url=k=>`voice/${k}.mp3`;
const mainV=main;main=()=>{mainV();
  if(!web)return node('p',`Voice pack installed: ${PACK.size} lines. Characters speak with no loading.`);
  const b=node('button',cfg.offline==PACK.size?'Voice pack: saved on this device':`Download voice pack (${PACK.size} lines)`,async()=>{b.disabled=true;
    try{const c=await caches.open('ct-voice');let n=0;for(const k of PACK){if(!await c.match(url(k)))await c.add(url(k));b.textContent=`Downloading ${++n} of ${PACK.size}`}cfg.offline=PACK.size;keep();main()}
    catch(e){b.disabled=false;b.textContent='Download failed. Tap to try again.'}})};
main();
})();

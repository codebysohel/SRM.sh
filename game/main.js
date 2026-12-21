import {legs,cases} from './cases.js';
import {connect} from './relay.js';
const $=id=>document.getElementById(id);
let assists=0;
let scene='menu',level=0,flags=0,gates=0,elapsed=0,driveTime=0,attempts=0,won=false;
let lane=0,x=0,nextGate=0,frame=performance.now(),audio,engine,volume,draw,loading;
const duration=7.5,pattern=[[1,0,-1],[-1,1,0],[0,1,-1]];
let sound=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{still=still||localStorage.getItem('ns.still')==='1'}catch{}
document.body.classList.toggle('still',still);
function paused(){return document.hidden||$('modal').open||!$('chat').hidden}
function updateAudio(){
 if(volume)volume.gain.setTargetAtTime(sound&&!paused()&&scene==='drive'&&!still ? .038 : 0,audio.currentTime,.08);
}
function beep(f=450,d=.14){
 if(!sound||!audio)return;
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
 osc.type='triangle';osc.frequency.value=f;gain.gain.value=.1;
 gain.gain.exponentialRampToValueAtTime(.0001,now+d);
 osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+d);
}
$('mute').onclick=()=>{
 if(!audio){
  audio=new AudioContext();engine=audio.createOscillator();volume=audio.createGain();volume.gain.value=0;
  engine.type='triangle';engine.frequency.value=62;engine.connect(volume).connect(audio.destination);engine.start();
 }
 audio.resume();sound=!sound;updateAudio();beep();
 $('mute').setAttribute('aria-pressed',String(sound));
 $('mute').querySelector('span').textContent=sound?'Sound on':'Sound off';
};
function show(s){
 scene=s;document.body.dataset.scene=s;
 for(const key of ['menu','drive','task','finish'])$(key).hidden=s!==key;
 $('status').hidden=s==='menu';
 $('area').textContent=s==='menu'?'SOUTH FREEWAY':legs[level].toUpperCase();
 $('flags').textContent=flags+'/3';
 scrollTo(0,0);updateAudio();
}
function timeText(seconds){
 const n=Math.abs(seconds);
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function clock(){
 const left=120-Math.floor(elapsed);
 document.querySelector('time').textContent=(left<0?'+':'')+timeText(left);
}
function newRun(){
 assists=flags=gates=elapsed=level=0;clock();relay.reset();startLeg();
}
function startLeg(){
 won=false;attempts=0;lane=x=nextGate=driveTime=0;
 if(still){arrive();return}
 $('leg').textContent='Route 0'+(level+1)+' / 03';
 $('district').textContent=legs[level];
 $('odometer').textContent='Connecting…';
 $('drive').querySelector('progress').value=0;
 show('drive');beep(220,.5);
 if(!loading){
   loading=import('./drive.js').then(m=>{draw=m.garage($('road'))}).catch(noRenderer);
 }
}
function noRenderer(e){
 console.warn('Using low-motion route',e.message);
 still=true;document.body.classList.add('still');
 if(scene==='drive')arrive();
}
function steer(d){
 if(paused()||scene!=='drive')return;
 lane=Math.max(-1,Math.min(1,lane+d));beep(280);
}
document.querySelectorAll('[data-lane]').forEach(b=>b.onclick=()=>steer(Number(b.dataset.lane)));
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('chat').hidden)relay.close();
 if(paused()||e.repeat)return;
 if(scene==='drive'){
   if(['ArrowLeft','a','A'].includes(e.key))steer(-1);
   if(['ArrowRight','d','D'].includes(e.key))steer(1);
 }
});
function drive(dt){
 if(!draw)return;
 driveTime+=dt;
 x+=(lane-x)*(1-Math.exp(-dt*7));
 const target=pattern[level][nextGate]??0;
 const distance=nextGate<3?(2.15+nextGate*2.25-driveTime)*31:-6;
 if(distance<=0&&nextGate<3){
   if(Math.abs(target-x)<.42){gates++;beep(980,.28)}
   nextGate++;
 }
 try{draw(driveTime,x,lane-x,level,target,distance)}catch(e){noRenderer(e);return}
 if(engine)engine.frequency.value=57+driveTime*4+Math.sin(driveTime*5)*2;
 $('odometer').textContent='GATES '+gates+' / 9   •   '+Math.max(0,Math.ceil(100*(1-driveTime/duration)))+'% TO GO';
 $('drive').querySelector('progress').value=driveTime/duration;
 if(driveTime>=duration)arrive();
}
function arrive(){
 
 const c=cases[level];
 $('task').innerHTML='<div class="step"></div><h2></h2><p></p><pre class="code" tabindex="0"></pre><form id="submit"><label for="answer" class="hint"></label><div class="row"><input id="answer" placeholder="Enter flag" required autocomplete="off" maxlength="50" autocapitalize="characters" spellcheck="false"><button class="primary">Submit flag →</button></div></form><div role="status" id="feedback"></div><button class="link" id="help">Ask Relay for a hint ↗</button>';
 const find=s=>$('task').querySelector(s);
 find('.step').textContent='0'+(level+1)+' / 03   •   '+c.type;
 find('h2').textContent=c.title;
 find('p').textContent=c.prompt;find('pre').textContent=c.log;find('label').textContent=c.format;
 $('help').onclick=()=>relay.open('hint');
 $('submit').onsubmit=e=>{
  e.preventDefault();if(won)return;
  const a=$('answer').value.trim().toUpperCase().replace(/^FLAG\{(.+)\}$/,'$1');
  if(a!==c.answer){
   attempts++;beep(135,.32);
   $('feedback').textContent='Flag rejected. '+(attempts>=2?'Relay can walk you through it.':'Check the order and format.');
   $('answer').select();return;
  }
  flags++;won=true;beep(850,.42);$('flags').textContent=flags+'/3';
  $('submit').hidden=$('help').hidden=true;
  $('feedback').className='good';
  $('feedback').textContent='✓ FLAG{'+c.flag+'}  '+c.explain;
  if(flags===cases.length){finish();return}
  const next=document.createElement('button');next.className='primary';next.style.marginTop='16px';
  next.textContent='Drive to '+legs[level+1]+' →';
  next.onclick=()=>{level++;startLeg()};
  $('task').append(next);next.focus();
 };
 show('task');beep(620);
 if(innerWidth>720)$('answer').focus({preventScroll:true});
}
let transferTimer;
function finish(){
 level=cases.length;
 relay.close();
 show('finish');beep(930,.6);
 const panel=$('finish');
 panel.querySelector('p').textContent='FLAG{'+cases.at(-1).flag+'} · '+timeText(Math.floor(elapsed))+(still?'':' · '+gates+'/9 gates')+(assists?' · Assisted':' · Solo');
 $('restored').focus({preventScroll:true});
 const destination=panel.querySelector('a');
 const warm=document.createElement('link');
 warm.rel='prefetch';warm.href=destination.href;document.head.append(warm);
 transferTimer=setTimeout(()=>{if(scene==='finish')location.assign(destination.href)},still?850:3200);
 destination.onclick=()=>clearTimeout(transferTimer);
}
window.addEventListener('pagehide',()=>clearTimeout(transferTimer));
window.addEventListener('pageshow',e=>{
 if(e.persisted&&scene==='finish'){relay.reset();show('menu');$('start').focus({preventScroll:true})}
});
function panel(mode){
 const how=mode==='how';
 $('info').innerHTML=how?
 '<div class="step">Field manual</div><h2>How to play</h2><ol><li>Use ← and →, A and D, or the on-screen arrows to pass through mint gates. The car drives forward automatically. Gates are a bonus.</li><li>Read each incident log. Enter the requested value to capture a flag. No real commands run.</li><li>Collect three flags in about two minutes. The last flag opens Sohel’s site automatically. Overtime is allowed. Chat, settings and hidden tabs pause the clock.</li></ol><p>Ask Relay for clues or a walkthrough at any checkpoint.</p><button class="primary" id="accept">Got it</button>':
 '<div class="step">Mission controls</div><h2>Settings</h2><label><input type="checkbox" id="still"> Reduced motion · skip driving legs</label><p>Play the same three challenges without the racing sequences.</p><button class="primary" id="accept">Resume</button><button class="link" id="reset">Return to start and reset run</button>';
 $('modal').showModal();updateAudio();
 $('accept').onclick=()=>$('modal').close();
 if(!how){
  $('still').checked=still;
  $('still').onchange=e=>{
   still=e.target.checked;document.body.classList.toggle('still',still);
   try{localStorage.setItem('ns.still',still?'1':'0')}catch{}
   if(still&&scene==='drive')arrive();
  };
  $('reset').onclick=()=>{$('modal').close();show('menu');relay.reset()};
 }
}
$('dismiss').onclick=()=>$('modal').close();
$('modal').onclose=updateAudio;
$('how').onclick=()=>panel('how');
$('options').onclick=()=>panel('options');
$('home').onclick=()=>{if(scene!=='menu')panel('options')};
$('start').onclick=newRun;
const relay=connect(()=>({scene,level,won,gates,flags,still}),()=>assists++,updateAudio);
document.addEventListener('visibilitychange',()=>{frame=performance.now();updateAudio()});
function animate(t){
 const dt=Math.min((t-frame)/1000,.2);frame=t;
 if(!paused()&&(scene==='drive'||scene==='task')){
  if(scene!=='drive'||draw)elapsed+=dt;
  clock();if(scene==='drive')drive(dt);
 }
 requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

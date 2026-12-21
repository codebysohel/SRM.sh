import {cases,legs} from './cases.js';
const examples={
 hint:['Can you help me solve this puzzle?','Give me a clue','I am stuck on this flag','What am I missing here?'],
 controls:['How do I drive the car?','Which buttons move between lanes?','How can I steer?'],
 rules:['What is the aim of this experience?', 'What should I accomplish?', 'What do I do to play?','Explain the goal and the rules of this challenge','How do I begin the mission?'],
 time:['How much time do I get?','Does the clock stop if I open chat?','What if I am too slow?'],
 access:['Explain the file permissions and mask','How do owner and named groups affect access?','Calculate octal rwx numbers'],
 storage:['What is a hard link?','Does an open file hold space?','Explain snapshot storage and inodes'],
 route:['Why is the route with the lowest cost ignored?','How do network prefixes work?','How to choose a route for each packet'],
 status:['Where am I now?','Show my progress and current checkpoint','How many flags have I earned?'],
 destination:['Where do I go after I win?', 'What comes after the final checkpoint?', 'Where can I see the personal website?','How do I get to the final page?','How do I find the site after this?'],
 projects:['What projects did Sohel build?','Can I see examples of his work?','Where is the engineering portfolio?'],
 profile:['View education history and work experience','Read the resume and curriculum vitae','Tell me about Sohel'],
 archive:['Find older articles and talks','Show me the archive and publications'],
 contact:['How can I email him?','Get in touch or find social links'],
 settings:['How do I turn the music off?','Can I avoid the animation?','Where are the settings?']
};
const links={
 destination:['Sohel’s website',''],projects:['Projects','#projects'],profile:['Profile','profile.html'],archive:['Archive','library.html'],contact:['Contact','#contact'],skills:['Skills','#skills'],cv:['CV','Sohel_cv.pdf'],experience:['Experience','#experience'],education:['Education','#education'],research:['Research','#research'],awards:['Awards','#awards'],credentials:['Credentials','#credentials'],recommendations:['Recommendations','#recommendations']
};
export function connect(state,assist,refresh){
 const $=id=>document.getElementById(id);
 let classify,loading,counts=[0,0,0],epoch=0;
 function say(text,mine=false,link){
  const p=document.createElement('p');p.textContent=text;
  if(mine)p.className='mine';
  if(link){
    const a=document.createElement('a');a.href='portfolio/'+links[link][1];a.textContent=links[link][0]+' →';p.append(a);
  }
  $('messages').append(p);$('messages').scrollTop=$('messages').scrollHeight;
 }
 function reset(){counts=[0,0,0];epoch++;$('messages').replaceChildren();close()}
 function close(){if($('chat').hidden)return;$('chat').hidden=true;$('radio').setAttribute('aria-expanded','false');refresh();$('radio').focus({preventScroll:true})}
 function open(query){
  $('chat').hidden=false;$('radio').setAttribute('aria-expanded','true');refresh();
  const {scene,level,won}=state();
  const choices=scene==='menu'?['How to play','Steer','Timer']:scene==='task'&&!won?['Hint','Next clue','Show answer']:scene==='finish'?['Projects','CV','Contact']:['Status','Steer','Settings'];
  $('quick').replaceChildren();
  for(const choice of choices){const b=document.createElement('button');b.textContent=choice;b.onclick=()=>ask(choice);$('quick').append(b)}
  say(scene==='task'&&!won?'At '+legs[level]+'. Ask for a hint or tell me what is confusing.':scene==='finish'?'All flags secured. Where do you want to go on Sohel’s site?':'Relay here. I can explain the controls, decode incident logs and guide you to the final site. Your clock pauses here.');
  if(!loading){
   $('model').textContent='Loading local AI…';
   loading=import('./brain.js').then(m=>m.loadBrain(examples)).then(fn=>{classify=fn;$('model').textContent='MiniLM · local AI'}).catch(err=>{console.warn('Local AI unavailable',err);$('model').textContent='Offline hint mode'});
  }
  if(query)ask(query);
  if(innerWidth>650)$('question').focus();
 }
 async function ask(text){
  text=text.trim();if(!text)return;say(text,true);
  const {scene,level,won,gates,flags}=state(),c=cases[level],id=epoch;
  const q=text.toLowerCase();
  if(/^(hey|hi|hello)\b|who are you|your name/.test(q))return say('I’m Relay, your local AI dispatcher. I can coach you through the drive, explain the three incidents and help you find pages after the handoff.');
  let intent=Object.keys(links).find(k=>q===k);
  if(!intent&&/education|research|credentials|experience|skills|awards|recommendations/.test(q)&&!/(aim|goal|mission|purpose)/.test(q))intent=Object.keys(links).find(k=>q.includes(k));
  if(!intent)for(const [name,re] of Object.entries({
    answer:/show answer|solution|walkthrough|give me the answer|reveal/,
    hint:/hint|clue|stuck|help|nudge|confused/,
    time:/time|clock|slow|pause|overtime/,
    settings:/setting|motion|animation|audio|music|sound|skip driv/,
    controls:/steer|drive|lane|gates|control|arrow/,
    rules:/how to play|start|rules|begin|objective|purpose|aim of/,
    access:/octal|acl|mask|permission|rwx/,storage:/inode|hard link|disk|storage|snapshot/,
    route:/prefix|metric|route|packet|cidr/,status:/status|progress|where am i/,
    contact:/email|contact|linkedin/,profile:/profile|resume|about sohel/,cv:/\bcv\b/,
    projects:/project/,archive:/archive/,destination:/website|portfolio|final site/
  }))if(re.test(q)){intent=name;break}
  if(!intent&&!classify&&loading)await Promise.race([loading,new Promise(r=>setTimeout(r,1400))]);
  if(!intent&&classify){
    try{intent=await classify(q)}catch{intent=null}
  }
  if(id!==epoch)return;
  if(Object.hasOwn(links,intent)){
    if(scene==='finish')return say('Opening the handoff link takes you to the original site.',false,intent);
    return say('Complete the three checkpoints to reach '+links[intent][0]+'. I can show the solution at any stop. The website opens automatically after flag three.');
  }
  if(intent==='hint'||intent==='answer'){
    if(scene!=='task'||won)return say(scene==='menu'?'Press Start mission, then steer with the arrows. The first stop is an access-control puzzle.':won?'Flag captured. Close chat and continue to the next district.':'Hints unlock at each terminal. Close chat to continue.');
    if(intent==='answer'){assist();return say(c.explain+' Enter '+c.answer+'. This run will be marked assisted.')}
    const n=Math.min(counts[level]++,2);
    return say('Clue '+(n+1)+'/3 · '+c.hints[n]+(n===2?' Ask for “show answer” for the walkthrough.':''));
  }
  const replies={
   rules:'Press Start mission. Drive to three terminals, solve the logs and enter each result as a flag. Flag three automatically opens Sohel’s website after a short animation.',
   controls:'The car accelerates automatically. Tap ← or →, press A or D, or use the steering buttons. Move one lane per tap. Mint gates are optional bonuses.',
   settings:'Use the sliders at the top right to skip driving with Reduced motion, or reset the run. The waveform toggles sound.',
   time:'The target is two minutes of active play. Chat, settings and hidden tabs pause the timer. Overtime lets you finish.',
   access:'Count read as 4, write as 2 and execute as 1. The owner bypasses the ACL mask. Apply it to named users and the matching group permissions.',
   storage:'Each inode is counted once. Its space stays allocated while a hard link or open file descriptor remains.',
   route:'Find all matching networks, choose the largest prefix length, then use the lower metric to break a tie.',
   status:scene==='menu'?'You are on the start screen. Press Start mission.':legs[level]+' · '+flags+'/3 flags and '+gates+' bonus gates. '+(won?'Continue to the next district.':scene==='drive'?'Close chat to resume the drive.':scene==='finish'?'The website is unlocked.':'Submit the result beneath the log.')
  };
  say(replies[intent]||'I cover this mission and Sohel’s site. Try “hint”, “how do I steer?”, “status” or “projects”.');
 }
 $('radio').onclick=()=>open();$('closeChat').onclick=close;
 $('send').onsubmit=e=>{e.preventDefault();ask($('question').value);$('question').value=''};
 return {open,close,reset};
}

const search=document.querySelector('#filter');
if(search){
 const records=[...document.querySelectorAll('.library a')].map(a=>[a,a.innerText.toLowerCase()]);
 function filter(){
  const query=search.value.trim().toLowerCase();
  let count=0;
  for(const [a,title] of records){
   a.hidden=!title.includes(query);
   if(!a.hidden)count++;
  }
  document.querySelector('#count').textContent=count?count+' of '+records.length+' pages':'No matching pages. Try a different title or topic.';
 }
 search.addEventListener('input',filter);
 filter();
}
for(const title of document.querySelectorAll('.area h2,.bio h2')){
 const link=document.createElement('a');
 link.href='#main';link.className='top';link.textContent='↑';link.setAttribute('aria-label','Back to report index');
 title.append(link);
}
const featured=document.querySelector('.project-link');
if(featured?.getAttribute('href')==='#signalguard'&&!document.getElementById('signalguard'))featured.href='#projects';

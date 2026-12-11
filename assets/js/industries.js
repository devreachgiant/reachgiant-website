/* Industries (industries.html): the industry stage. A scrolling reel of industries; the one in the middle shows a link to each of its service pages on the right. Search, previous/next and arrow keys move the reel. */
(function(){
var stg=document.getElementById('stg'),rl=document.getElementById('rl'),
 opts=[].slice.call(rl.querySelectorAll('li[role=option]')),
 arts=[].slice.call(document.querySelectorAll('.dx-data article')),
 q=document.getElementById('q'),clr=document.getElementById('clr'),none=document.getElementById('rlnone'),
 catEl=document.getElementById('st-cat'),nameEl=document.getElementById('st-name'),svc=document.getElementById('st-svc'),
 prev=document.getElementById('st-prev'),next=document.getElementById('st-next'),
 bar=stg.querySelector('.rl-bar i');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var vis=opts.slice(),cur=-1,term='',raf=0,renderT=0,auto=0,interacted=false,hovering=false,inview=false;
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}

/* ---- the services of the industry in the middle: one link each to its own page ---- */
var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function render(i){
 if(i===cur)return;
 cur=i;
 var a=arts[i];
 catEl.textContent=a.getAttribute('data-cat');
 var title=a.getAttribute('data-title');nameEl.classList.toggle('lg',title.length>20);
 nameEl.innerHTML='';var sp=document.createElement('span');sp.textContent=title;nameEl.appendChild(sp);
 svc.innerHTML='';
 [].forEach.call(a.querySelectorAll('a'),function(l,k){
  var el=document.createElement('a');
  el.className='sv';el.href=l.getAttribute('href');el.style.setProperty('--k',k);
  el.innerHTML='<span class="sv-t"><b></b><small></small></span><i>'+ARROW+'</i>';
  el.querySelector('b').textContent=l.getAttribute('data-s');
  el.querySelector('small').textContent=l.textContent;
  svc.appendChild(el);
 });
}

/* ---- the reel: every item leans, fades and shrinks with its distance from the middle ---- */
function frame(){
 raf=0;
 if(!vis.length)return;
 var h=vis[0].offsetHeight||72,cy=rl.scrollTop+rl.clientHeight/2,best=null,bd=1e9;
 vis.forEach(function(li){
  var s=(li.offsetTop+li.offsetHeight/2-cy)/h,a=Math.abs(s);
  li.style.setProperty('--s',Math.max(-4,Math.min(4,s)).toFixed(3));
  li.style.setProperty('--a',Math.min(4,a).toFixed(3));
  if(a<bd){bd=a;best=li}
 });
 if(best&&!best.classList.contains('on')){
  var old=rl.querySelector('li.on');if(old){old.classList.remove('on');old.setAttribute('aria-selected','false')}
  best.classList.add('on');best.setAttribute('aria-selected','true');rl.setAttribute('aria-activedescendant',best.id);
  var i=+best.getAttribute('data-i');
  clearTimeout(renderT);
  if(cur<0||reduce)render(i);else renderT=setTimeout(function(){render(i)},110);
 }
 var track=bar.parentNode.clientHeight,th=Math.max(26,track/Math.max(vis.length,1)*2.4),max=rl.scrollHeight-rl.clientHeight;
 bar.style.setProperty('--th',th+'px');bar.style.setProperty('--y',(max>0?rl.scrollTop/max*(track-th):0)+'px');
}
function queue(){if(!raf)raf=requestAnimationFrame(frame)}
rl.addEventListener('scroll',queue,{passive:true});
function goTo(li,smooth){
 rl.scrollTo({top:li.offsetTop-(rl.clientHeight-li.offsetHeight)/2,behavior:smooth&&!reduce?'smooth':'auto'});
}
function activeLi(){return rl.querySelector('li.on')||vis[0]}
function step(d,smooth){
 if(!vis.length)return;
 var pos=vis.indexOf(activeLi());
 goTo(vis[(pos+d+vis.length)%vis.length],smooth!==false);
}
rl.addEventListener('click',function(e){var li=e.target.closest('li[role=option]');if(li){stop();goTo(li,true)}});
rl.addEventListener('keydown',function(e){
 var k=e.key,m={ArrowDown:1,ArrowUp:-1,PageDown:4,PageUp:-4};
 if(m[k]){e.preventDefault();stop();var pos=vis.indexOf(activeLi());goTo(vis[Math.max(0,Math.min(vis.length-1,pos+m[k]))],true)}
 else if(k==='Home'){e.preventDefault();stop();goTo(vis[0],true)}
 else if(k==='End'){e.preventDefault();stop();goTo(vis[vis.length-1],true)}
});
prev.addEventListener('click',function(){stop();step(-1)});
next.addEventListener('click',function(){stop();step(1)});
addEventListener('resize',queue);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queue);

/* ---- search: the reel shortens to what matches ---- */
function search(){
 var n=0;
 opts.forEach(function(li){
  var ok=!term||norm(li.getAttribute('data-name')+' '+li.getAttribute('data-cat')).indexOf(term)>-1;
  li.hidden=!ok;if(ok)n++;
 });
 vis=opts.filter(function(li){return !li.hidden});
 none.hidden=n!==0;clr.hidden=!q.value;
 prev.disabled=next.disabled=n<2;
 rl.scrollTop=0;
 var old=rl.querySelector('li.on');if(old){old.classList.remove('on');old.setAttribute('aria-selected','false')}
 frame();
}
var st;
q.addEventListener('input',function(){stop();clearTimeout(st);clr.hidden=!q.value;st=setTimeout(function(){term=norm(q.value);search()},110)});
q.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();rl.focus()}});
clr.addEventListener('click',function(){q.value='';term='';search();q.focus()});
try{var u=new URLSearchParams(location.search),q0=u.get('q');if(q0){q.value=q0;term=norm(q0);search()}}catch(e){}

/* ---- on its own until you touch it: the reel moves to the next industry every few seconds ---- */
function tick(){
 if(interacted||hovering||!inview||reduce||document.hidden||!vis.length)return;
 var pos=vis.indexOf(activeLi());
 if(pos>=vis.length-1)goTo(vis[0],false);else goTo(vis[pos+1],true);
}
function start(){if(!auto&&!reduce)auto=setInterval(tick,4200)}
function stop(){interacted=true;clearInterval(auto);auto=0}
stg.addEventListener('pointerenter',function(){hovering=true});
stg.addEventListener('pointerleave',function(){hovering=false});
['wheel','touchstart','pointerdown','keydown'].forEach(function(ev){stg.addEventListener(ev,function(){if(ev!=='keydown'||document.activeElement!==document.body)stop()},{passive:true})});

frame();
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){
  inview=e.isIntersecting;
  if(e.isIntersecting){stg.classList.add('in');start()}
 })},{threshold:.25});
 io.observe(stg);
}else{stg.classList.add('in');inview=true;start()}
})();

/* ---- hero: the search card types an industry, shows its three service pages, lights each one, then moves on ---- */
(function(){
var dm=document.querySelector('.dm');
if(!dm||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var t=dm.querySelector('.dm-t'),res=dm.querySelector('.dm-res'),arts={},inview=true,ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
[].forEach.call(document.querySelectorAll('.dx-data article'),function(a){arts[a.getAttribute('data-title')]=a});
var list=['SaaS Companies','Restaurants','Law Firms','Real Estate Agencies','Photography Studios','Clinics'].filter(function(n){return arts[n]});
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function visible(){return inview&&!document.hidden}
async function ready(){while(!visible())await sleep(400)}
function rows(name){
 res.innerHTML='';
 [].forEach.call(arts[name].querySelectorAll('a'),function(l,k){
  var li=document.createElement('li');li.style.setProperty('--k',k);
  li.innerHTML='<span><b></b><small></small></span><i>'+ARROW+'</i>';
  li.querySelector('b').textContent=l.getAttribute('data-s');li.querySelector('small').textContent=l.textContent;
  res.appendChild(li);
 });
}
async function type(s){
 dm.classList.add('typing');
 for(var k=1;k<=s.length;k++){t.textContent=s.slice(0,k);await sleep(62+Math.random()*48)}
 dm.classList.remove('typing');
}
async function erase(){
 dm.classList.add('typing');
 for(var k=t.textContent.length-1;k>=0;k--){t.textContent=t.textContent.slice(0,k);await sleep(24)}
 dm.classList.remove('typing');
}
async function hide(){res.className='dm-res out';await sleep(380)}
(async function run(){
 await sleep(2600);
 var i=0;
 while(true){
  await ready();
  await hide();await erase();await sleep(180);
  var name=list[i%list.length];i++;
  await type(name);await sleep(260);
  rows(name);res.className='dm-res in';
  await sleep(900);
  var lis=[].slice.call(res.children);
  for(var k=0;k<lis.length;k++){lis[k].classList.add('hot');await sleep(620);if(k<lis.length-1)lis[k].classList.remove('hot')}
  await sleep(1300);
 }
})();
if('IntersectionObserver' in window)new IntersectionObserver(function(es){inview=es[0].isIntersecting},{threshold:.1}).observe(dm);
})();

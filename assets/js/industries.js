/* Industries (industries.html): tiles that rise as they scroll in, the detail sheet each tile opens, and the typing search card in the hero */
(function(){
var grid=document.getElementById('cgs'),reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var tiles=[].slice.call(grid.querySelectorAll('.ic'));

/* ---- each tile rises as it scrolls into view ---- */
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
 tiles.forEach(function(c){io.observe(c)});
}else tiles.forEach(function(c){c.classList.add('in')});

/* ---- the detail sheet: a tile opens its own text (kept in a <template> inside it) ---- */
var dlg=document.getElementById('dg'),main=document.getElementById('dg-main'),
 dT=document.getElementById('dg-t'),dC=document.getElementById('dg-cat'),root=document.documentElement,from=null;
function openSheet(card){
 if(!dlg||typeof dlg.showModal!=='function')return;
 var tpl=card.querySelector('.ic-tpl');if(!tpl)return;
 from=card.querySelector('.ic-more');
 dT.textContent=card.getAttribute('data-title');dC.textContent=card.getAttribute('data-cat');
 var dIn=document.getElementById('dg-in'),ai=card.getAttribute('data-ai');
 if(dIn&&ai)dIn.textContent=ai+' We plan the ads, the search work and the website so you show up in both.';
 main.innerHTML='';main.appendChild(tpl.content.cloneNode(true));main.scrollTop=0;
 dlg.classList.remove('closing');root.classList.add('dg-open');dlg.showModal();
}
function shut(){
 dlg.classList.remove('closing');dlg.close();root.classList.remove('dg-open');
 if(from&&document.contains(from))from.focus({preventScroll:true});
}
function closeSheet(){
 if(!dlg.open||dlg.classList.contains('closing'))return;
 if(reduce){shut();return}
 dlg.classList.add('closing');
 setTimeout(shut,260);
}
if(dlg){
 grid.addEventListener('click',function(e){var b=e.target.closest('.ic-more');if(b)openSheet(b.closest('.ic'))});
 document.getElementById('dg-x').addEventListener('click',closeSheet);
 dlg.addEventListener('click',function(e){if(e.target===dlg)closeSheet()});
 dlg.addEventListener('cancel',function(e){e.preventDefault();closeSheet()});
 dlg.addEventListener('close',function(){if(!dlg.open)root.classList.remove('dg-open')});
}
})();

/* ---- hero: the search card types an industry, shows its three service pages, lights each one, then moves on ---- */
(function(){
var dm=document.querySelector('.dm');
if(!dm||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var t=dm.querySelector('.dm-t'),res=dm.querySelector('.dm-res'),meta=dm.querySelector('.dm-meta span'),cards={},inview=true,ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
[].forEach.call(document.querySelectorAll('.ic'),function(c){cards[c.getAttribute('data-title')]=c});
var list=['SaaS Companies','Restaurants','Law Firms','Real Estate Agencies','Photography Studios','Clinics'].filter(function(n){return cards[n]});
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function visible(){return inview&&!document.hidden}
async function ready(){while(!visible())await sleep(400)}
function rows(name){
 res.innerHTML='';
 var svc=[];try{svc=JSON.parse(cards[name].getAttribute('data-svc'))}catch(e){}
 if(meta)meta.textContent=svc.length+' pages for '+name;
 svc.forEach(function(s,k){
  var li=document.createElement('li');li.style.setProperty('--k',k);
  li.innerHTML='<span><b></b><small></small></span><i>'+ARROW+'</i>';
  li.querySelector('b').textContent=s[0];li.querySelector('small').textContent=s[1];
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
async function hide(){res.className='dm-res out';if(meta)meta.textContent='Searching\u2026';await sleep(380)}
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

/* ---- hero: the card tilts a little towards the pointer ---- */
(function(){
var hero=document.querySelector('.hero'),demo=document.querySelector('.demo');
if(!hero||!demo||!window.matchMedia('(hover:hover) and (min-width:1001px)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
hero.addEventListener('pointermove',function(e){
 var r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 demo.style.setProperty('--ty',(x*9).toFixed(2)+'deg');demo.style.setProperty('--tx',(-y*7).toFixed(2)+'deg');
});
hero.addEventListener('pointerleave',function(){demo.style.removeProperty('--ty');demo.style.removeProperty('--tx')});
})();

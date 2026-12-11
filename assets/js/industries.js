/* Industries (industries.html): search over the industry tiles, a circle that grows from the pointer, tiles that rise as their group scrolls in, the detail sheet each tile opens, and the typing search card in the hero */
(function(){
var cards=[].slice.call(document.querySelectorAll('.ic')),groups=[].slice.call(document.querySelectorAll('.cg')),
 q=document.getElementById('q'),clr=document.getElementById('clr'),res=document.getElementById('cres'),empty=document.getElementById('empty'),
 grid=document.getElementById('cgs');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches,term='';
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}

/* ---- search: tiles that don't match leave, the rest rise in again ---- */
function search(){
 var n=0;
 groups.forEach(function(g){
  var shown=0;
  [].forEach.call(g.querySelectorAll('.ic'),function(c){
   var ok=!term||norm(c.getAttribute('data-name')+' '+c.getAttribute('data-cat')).indexOf(term)>-1;
   c.hidden=!ok;
   if(ok){shown++;n++;c.style.setProperty('--k',Math.min(shown-1,10));if(!reduce){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}}
  });
  g.hidden=!shown;
  if(shown)g.classList.add('in');
 });
 var safe=q.value.replace(/[<>&]/g,'');
 if(!term)res.innerHTML=res.getAttribute('data-idle').replace(/^(\d+)/,'<b>$1</b>');
 else res.innerHTML=n?'<b>'+n+'</b> '+(n===1?'match':'matches')+' for “'+safe+'”':'Nothing matches “'+safe+'”';
 empty.hidden=n!==0;clr.hidden=!q.value;
}
var t;
q.addEventListener('input',function(){clr.hidden=!q.value;clearTimeout(t);t=setTimeout(function(){term=norm(q.value);search()},110)});
q.addEventListener('keydown',function(e){if(e.key==='Enter'){term=norm(q.value);search();var f=grid.querySelector('.ic:not([hidden]) .ic-open');if(f&&term)f.focus()}});
clr.addEventListener('click',function(){q.value='';term='';search();q.focus()});
try{var u=new URLSearchParams(location.search),q0=u.get('q');if(q0){q.value=q0;term=norm(q0);search()}}catch(e){}

/* ---- the dark circle on a tile grows out from where the pointer is ---- */
function aim(e){
 var c=e.target.closest&&e.target.closest('.ic');if(!c)return;
 var r=c.getBoundingClientRect();
 c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
}
grid.addEventListener('pointerenter',aim,true);
grid.addEventListener('pointermove',aim);
grid.addEventListener('pointerleave',function(e){aim(e)},true);

/* ---- each group draws its line and raises its tiles as it scrolls into view ---- */
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
 groups.forEach(function(g){io.observe(g)});
}else groups.forEach(function(g){g.classList.add('in')});

/* ---- the detail sheet: a tile opens its own text (kept in a <template> inside it) ---- */
var dlg=document.getElementById('dg'),main=document.getElementById('dg-main'),
 dT=document.getElementById('dg-t'),dC=document.getElementById('dg-cat'),root=document.documentElement,from=null;
function openSheet(card){
 if(!dlg||typeof dlg.showModal!=='function')return;
 var tpl=card.querySelector('.ic-tpl');if(!tpl)return;
 from=card.querySelector('.ic-open');
 dT.textContent=card.getAttribute('data-title');dC.textContent=card.getAttribute('data-cat');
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
 grid.addEventListener('click',function(e){var b=e.target.closest('.ic-open');if(b)openSheet(b.closest('.ic'))});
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
var t=dm.querySelector('.dm-t'),res=dm.querySelector('.dm-res'),cards={},inview=true,ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
[].forEach.call(document.querySelectorAll('.ic'),function(c){cards[c.getAttribute('data-title')]=c});
var list=['SaaS Companies','Restaurants','Law Firms','Real Estate Agencies','Photography Studios','Clinics'].filter(function(n){return cards[n]});
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function visible(){return inview&&!document.hidden}
async function ready(){while(!visible())await sleep(400)}
function rows(name){
 res.innerHTML='';
 var svc=[];try{svc=JSON.parse(cards[name].getAttribute('data-svc'))}catch(e){}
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

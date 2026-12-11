/* Industries (industries.html): search over the industry cards, a glow that follows the pointer, cards that rise as their group scrolls into view, and the typing search card in the hero */
(function(){
var cards=[].slice.call(document.querySelectorAll('.ic')),groups=[].slice.call(document.querySelectorAll('.cg')),
 q=document.getElementById('q'),clr=document.getElementById('clr'),res=document.getElementById('cres'),empty=document.getElementById('empty'),
 grid=document.getElementById('cgs');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches,term='';
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}

/* ---- search: cards that don't match leave, the rest rise in again ---- */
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
q.addEventListener('keydown',function(e){if(e.key==='Enter'){term=norm(q.value);search();var f=grid.querySelector('.ic:not([hidden]) a');if(f&&term)f.focus()}});
clr.addEventListener('click',function(){q.value='';term='';search();q.focus()});
try{var u=new URLSearchParams(location.search),q0=u.get('q');if(q0){q.value=q0;term=norm(q0);search()}}catch(e){}

/* ---- the glow inside a card follows the pointer ---- */
grid.addEventListener('pointermove',function(e){
 var c=e.target.closest('.ic');if(!c)return;
 var r=c.getBoundingClientRect();
 c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
});

/* ---- each group draws its line and raises its cards as it scrolls into view ---- */
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
 groups.forEach(function(g){io.observe(g)});
}else groups.forEach(function(g){g.classList.add('in')});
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
 [].forEach.call(cards[name].querySelectorAll('a[data-s]'),function(l,k){
  var li=document.createElement('li');li.style.setProperty('--k',k);
  li.innerHTML='<span><b></b><small></small></span><i>'+ARROW+'</i>';
  li.querySelector('b').textContent=l.getAttribute('data-s');li.querySelector('small').textContent=l.getAttribute('data-t');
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

/* Areas we serve (locations.html): search and filter the city cards, the map region buttons, the stats count-up */
(function(){
var cards=[].slice.call(document.querySelectorAll('.lc')),groups=[].slice.call(document.querySelectorAll('.rg')),
 q=document.getElementById('q'),clr=document.getElementById('clr'),rc=document.getElementById('rc'),rl=document.getElementById('rl'),empty=document.getElementById('empty'),rst=document.getElementById('rst'),
 chips=[].slice.call(document.querySelectorAll('.chip')),segs=[].slice.call(document.querySelectorAll('.seg'));
var reg='All areas',svc='All services',term='',SV={'Meta Ads':'meta','SEO':'seo','Web Design':'web'};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function mark(list,val,attr){list.forEach(function(x){var on=x.getAttribute(attr)===val;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
function apply(animate){
 var key=svc==='All services'?'all':SV[svc],shown=0;
 cards.forEach(function(c){
  var ok=(reg==='All areas'||c.getAttribute('data-region')===reg)
   &&(svc==='All services'||c.getAttribute('data-s'+key)==='1')
   &&(!term||norm(c.getAttribute('data-search')).indexOf(term)>-1);
  c.hidden=!ok;
  if(!ok)return;
  c.querySelector('.lc-p').textContent=c.getAttribute('data-t-'+key);
  c.classList.toggle('dim',svc!=='All services');
  [].forEach.call(c.querySelectorAll('.sv'),function(a){a.classList.toggle('hl',svc!=='All services'&&a.getAttribute('data-s')===svc)});
  if(animate&&!reduce){c.style.setProperty('--k',Math.min(shown,14));c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}
  shown++;
 });
 groups.forEach(function(g){
  var n=g.querySelectorAll('.lc:not([hidden])').length;g.hidden=n===0;
  if(n)g.classList.add('in');
 });
 rc.textContent=shown;rl.textContent=shown===1?'area':'areas';
 if(animate&&!reduce){rc.classList.remove('bump');void rc.offsetWidth;rc.classList.add('bump')}
 empty.hidden=shown!==0;clr.hidden=!q.value;
 rst.hidden=reg==='All areas'&&svc==='All services'&&!term;
}
chips.forEach(function(b){b.addEventListener('click',function(){reg=b.getAttribute('data-r');mark(chips,reg,'data-r');apply(true)})});
segs.forEach(function(b){b.addEventListener('click',function(){svc=b.getAttribute('data-s');mark(segs,svc,'data-s');apply(true)})});
var t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){term=norm(q.value);apply(true)},120);clr.hidden=!q.value});
clr.addEventListener('click',function(){q.value='';term='';apply(true);q.focus()});
rst.addEventListener('click',function(){reg='All areas';svc='All services';term='';q.value='';mark(chips,reg,'data-r');mark(segs,svc,'data-s');apply(true)});
/* map hubs pick a region */
[].forEach.call(document.querySelectorAll('.hub'),function(h){h.addEventListener('click',function(){reg=h.getAttribute('data-r');mark(chips,reg,'data-r');apply(true)})});
/* ?region= and ?q= from links on other pages */
try{var u=new URLSearchParams(location.search),r0=u.get('region'),q0=u.get('q');
 if(r0&&chips.some(function(x){return x.getAttribute('data-r')===r0})){reg=r0;mark(chips,reg,'data-r')}
 if(q0){q.value=q0;term=norm(q0)}
 if(r0||q0)apply(false)}catch(e){}
/* spotlight follows the pointer inside a card */
document.getElementById('groups').addEventListener('pointermove',function(e){var c=e.target.closest('.lc');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
/* regions fade up as they scroll into view */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -8% 0px'});groups.forEach(function(g){io.observe(g)})}
else groups.forEach(function(g){g.classList.add('in')});
/* hero stats count up */
if(!reduce){[].forEach.call(document.querySelectorAll('.lm-stats b'),function(el){var n=+el.getAttribute('data-n'),s=null;el.textContent='0';
 setTimeout(function(){requestAnimationFrame(function step(ts){if(!s)s=ts;var p=Math.min((ts-s)/1100,1);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)})},1800)})}
})();

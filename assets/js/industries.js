/* Industries (industries.html): search, group and service filters, per-card service switch, read more, hero numbers */
(function(){
var cards=[].slice.call(document.querySelectorAll('.ic')),
 q=document.getElementById('q'),clr=document.getElementById('clr'),rc=document.getElementById('rc'),rl=document.getElementById('rl'),empty=document.getElementById('empty'),rst=document.getElementById('rst'),
 chips=[].slice.call(document.querySelectorAll('.chip')),segs=[].slice.call(document.querySelectorAll('.seg'));
var cat='All industries',svc='All services',term='';
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}
function mark(list,val,attr){list.forEach(function(x){var on=x.getAttribute(attr)===val;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
/* show one service's text on a card and point "Learn more" at its page */
function pick(card,s){
 var tabs=card.querySelectorAll('.it'),panes=card.querySelectorAll('.ic-pane'),href='';
 [].forEach.call(tabs,function(t){var on=t.getAttribute('data-s')===s;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)});
 [].forEach.call(panes,function(p){var on=p.getAttribute('data-s')===s;p.hidden=!on;if(on)href=p.getAttribute('data-href')});
 card.querySelector('.ic-link').setAttribute('href',href);
 var tx=card.querySelector('.ic-txt');if(card.classList.contains('open'))tx.style.maxHeight=tx.scrollHeight+'px';
}
function apply(animate){
 var shown=0;
 cards.forEach(function(c){
  var has=c.getAttribute('data-svcs').split(',');
  var ok=(cat==='All industries'||c.getAttribute('data-cat')===cat)
   &&(svc==='All services'||has.indexOf(svc)>-1)
   &&(!term||norm(c.getAttribute('data-name')+' '+c.getAttribute('data-cat')).indexOf(term)>-1);
  c.hidden=!ok;
  if(!ok)return;
  if(svc!=='All services')pick(c,svc);
  c.classList.add('in');
  if(animate&&!reduce){c.style.setProperty('--k',Math.min(shown,14));c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}
  shown++;
 });
 rc.textContent=shown;rl.textContent=shown===1?'industry':'industries';
 if(animate&&!reduce){rc.classList.remove('bump');void rc.offsetWidth;rc.classList.add('bump')}
 empty.hidden=shown!==0;clr.hidden=!q.value;
 rst.hidden=cat==='All industries'&&svc==='All services'&&!term;
}
chips.forEach(function(b){b.addEventListener('click',function(){cat=b.getAttribute('data-c');mark(chips,cat,'data-c');apply(true)})});
segs.forEach(function(b){b.addEventListener('click',function(){svc=b.getAttribute('data-s');mark(segs,svc,'data-s');apply(true)})});
var t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){term=norm(q.value);apply(true)},120);clr.hidden=!q.value});
clr.addEventListener('click',function(){q.value='';term='';apply(true);q.focus()});
rst.addEventListener('click',function(){cat='All industries';svc='All services';term='';q.value='';mark(chips,cat,'data-c');mark(segs,svc,'data-s');apply(true)});
/* the service pills inside a card, and Read more */
document.getElementById('grid').addEventListener('click',function(e){
 var tab=e.target.closest('.it');
 if(tab){pick(tab.closest('.ic'),tab.getAttribute('data-s'));return}
 var more=e.target.closest('.ic-more');
 if(more){var c=more.closest('.ic'),tx=c.querySelector('.ic-txt'),open=!c.classList.contains('open');
  c.classList.toggle('open',open);more.setAttribute('aria-expanded',open);more.textContent=open?'Show less':'Read more';
  tx.style.maxHeight=open?tx.scrollHeight+'px':'';}
});
/* ?q= from links on other pages */
try{var u=new URLSearchParams(location.search),q0=u.get('q');if(q0){q.value=q0;term=norm(q0);apply(false)}}catch(e){}
/* spotlight follows the pointer inside a card */
document.getElementById('grid').addEventListener('pointermove',function(e){var c=e.target.closest('.ic');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
/* cards fade up as they scroll into view */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -6% 0px'});cards.forEach(function(c){io.observe(c)})}
else cards.forEach(function(c){c.classList.add('in')});
/* hero stats count up */
if(!reduce){[].forEach.call(document.querySelectorAll('.inv-stats b'),function(el){var n=+el.getAttribute('data-n'),s=null;
 setTimeout(function(){requestAnimationFrame(function step(ts){if(!s)s=ts;var p=Math.min((ts-s)/1100,1);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)})},1500)})}
})();

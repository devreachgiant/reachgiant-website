/* Industries (industries.html): the industry index. Search, service and group filters with a sliding marker, rows that open in place, a service switch per row */
(function(){
var rows=[].slice.call(document.querySelectorAll('.ix')),
 q=document.getElementById('q'),clr=document.getElementById('clr'),rc=document.getElementById('rc'),rl=document.getElementById('rl'),empty=document.getElementById('empty'),rst=document.getElementById('rst'),
 catBtns=[].slice.call(document.querySelectorAll('#catList .ixs-b')),svcBtns=[].slice.call(document.querySelectorAll('#svcList .ixs-b')),
 grid=document.getElementById('grid');
var cat='All industries',svc='All services',term='';
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}
/* the red marker slides to the chosen item in a list */
function place(list,btns){
 var mark=list.querySelector('.ixs-mark'),on=btns.filter(function(b){return b.classList.contains('on')})[0];
 if(!mark||!on)return;
 mark.style.height=on.offsetHeight+'px';mark.style.transform='translateY('+on.offsetTop+'px)';
}
function mark(btns,attr,val){btns.forEach(function(x){var on=x.getAttribute(attr)===val;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
function marks(){place(document.getElementById('catList'),catBtns);place(document.getElementById('svcList'),svcBtns)}
/* show one service's text in a row and point "Learn more" at its page */
function pick(row,s){
 var tabs=row.querySelectorAll('.it'),panes=row.querySelectorAll('.ic-pane'),href='';
 [].forEach.call(tabs,function(t){var on=t.getAttribute('data-s')===s;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)});
 [].forEach.call(panes,function(p){var on=p.getAttribute('data-s')===s;p.hidden=!on;if(on)href=p.getAttribute('data-href')});
 row.querySelector('.ic-link').setAttribute('href',href);
}
function setOpen(row,open){
 row.classList.toggle('open',open);
 row.querySelector('.ix-head').setAttribute('aria-expanded',open);
}
function apply(animate){
 var shown=0;
 rows.forEach(function(r){
  var has=r.getAttribute('data-svcs').split(',');
  var ok=(cat==='All industries'||r.getAttribute('data-cat')===cat)
   &&(svc==='All services'||has.indexOf(svc)>-1)
   &&(!term||norm(r.getAttribute('data-name')+' '+r.getAttribute('data-cat')).indexOf(term)>-1);
  r.hidden=!ok;
  if(!ok){setOpen(r,false);return}
  if(svc!=='All services')pick(r,svc);
  r.classList.add('in');
  if(animate&&!reduce){r.style.setProperty('--k',Math.min(shown,14));r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop')}
  shown++;
 });
 rc.textContent=shown;rl.textContent=shown===1?'industry':'industries';
 if(animate&&!reduce){rc.classList.remove('bump');void rc.offsetWidth;rc.classList.add('bump')}
 empty.hidden=shown!==0;clr.hidden=!q.value;
 rst.hidden=cat==='All industries'&&svc==='All services'&&!term;
 marks();
}
catBtns.forEach(function(b){b.addEventListener('click',function(){cat=b.getAttribute('data-c');mark(catBtns,'data-c',cat);apply(true)})});
svcBtns.forEach(function(b){b.addEventListener('click',function(){svc=b.getAttribute('data-s');mark(svcBtns,'data-s',svc);apply(true)})});
var t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){term=norm(q.value);apply(true)},120);clr.hidden=!q.value});
clr.addEventListener('click',function(){q.value='';term='';apply(true);q.focus()});
rst.addEventListener('click',function(){cat='All industries';svc='All services';term='';q.value='';mark(catBtns,'data-c',cat);mark(svcBtns,'data-s',svc);apply(true)});
/* open a row (one at a time) and switch its service */
grid.addEventListener('click',function(e){
 var tab=e.target.closest('.it');
 if(tab){pick(tab.closest('.ix'),tab.getAttribute('data-s'));return}
 var head=e.target.closest('.ix-head');
 if(head){var row=head.closest('.ix'),open=!row.classList.contains('open');
  rows.forEach(function(r){if(r!==row)setOpen(r,false)});
  setOpen(row,open);
  if(open&&!reduce)setTimeout(function(){var r=row.getBoundingClientRect();if(r.top<8||r.top>innerHeight*.6)window.scrollTo({top:scrollY+r.top-90,behavior:'smooth'})},120);}
});
/* ?q= from links on other pages */
try{var u=new URLSearchParams(location.search),q0=u.get('q');if(q0){q.value=q0;term=norm(q0);apply(false)}}catch(e){}
/* rows rise as they scroll into view */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -6% 0px'});rows.forEach(function(r){io.observe(r)})}
else rows.forEach(function(r){r.classList.add('in')});
marks();addEventListener('resize',marks);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(marks);
})();

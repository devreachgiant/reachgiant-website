/* ===== Our Work page =====
   1. PROJECTS: the case study cards (edit the list below to add, remove or reorder them)
   2. Project cards, filters, "Show all" and "Read the full review"
   3. Hero: pointer tilt on the "Giant at the center" visual
   4. Motion: ROAS chart, card light, scroll reveals (the shared ones come from scroll-motion.js)
   The page still reads fully if this script fails. */
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. PROJECTS: the case studies in our-work/ ----------
   img:   the cover picture (assets/images/our-work/...)
   tags:  service chips on the cover
   url:   the case study page */
const IMG='assets/images/our-work/';
const PROJECTS=[
{name:'Spotify',who:'Music streaming',tags:['Branding','Art direction'],img:'spotify/spotify-1.png',title:'Brand direction for music streaming',
 quote:'Design exploration for Spotify’s early brand direction, testing how color, layout and form could capture the energy of music and human connection.',url:'our-work/case-detail---spotify'},
{name:'Bulgari',who:'Luxury jewelry',tags:['Web design','Branding'],img:'bulgari/bulgari-1.png',title:'A digital experience for Italian luxury',
 quote:'Design work for Bulgari’s digital experience, made to reflect the brand’s heritage of Italian luxury and craftsmanship, with a shopping journey that mirrors the in-store experience.',url:'our-work/case-detail--bulgari'},
{name:'Porsche',who:'Automotive',tags:['UX UI','Web design'],img:'porsche/porsche-1.png',title:'A sleek, user-centered configurator',
 quote:'Design work for Porsche, focused on a sleek, user-centered configurator that combines precision and simplicity.',url:'our-work/case-detail-porsche'},
{name:'Wonderpark',who:'Outdoor and family adventure',tags:['Branding','Web development'],img:'wonderpark/wonderpark-1.jpg',title:'Brand and website for family adventure',
 quote:'Brand and responsive website for Wonderpark, helping families explore America’s National Parks through illustrated storybooks and park-inspired gear.',url:'our-work/case-detail-wonderpark'},
{name:'WizMoving',who:'Moving services',tags:['Branding','Web design'],img:'wizmoving/wizmoving-1.png',title:'Logo, brand and website for a moving company',
 quote:'We developed a new logo, branding and website for WizMoving, focused on clarity, trust and modern simplicity.',url:'our-work/case-detail--wizmoving'},
{name:'ReachGiant',who:'Our own brand',tags:['Logo design','Web design'],img:'reachgiant/reachgiant-1.png',title:'How we built our own brand',
 quote:'We built the new ReachGiant brand from the ground up, from concept and logo design to a full website and visual system.',url:'our-work/case-detail--reachgiant'}
];
const FIRST=99;/* cards shown before "Show all" */
const cover=(p,i)=>`<div class="cov cov-img" aria-hidden="true"><img src="${IMG+p.img}" alt="" loading="lazy" decoding="async"><div class="svc">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><svg class="mk" viewBox="522 320 184 156"><use href="#rmark"/></svg></div>`;

/* ---------- 2. Project cards ---------- */
const grid=$('pjGrid');
if(grid){
grid.innerHTML=PROJECTS.map((p,i)=>`<li class="pj" data-f="${(p.f||[]).join(' ')}">${cover(p,i)}
<div class="pj-body">
<p class="pj-who"><b>${esc(p.name)}</b>${p.who!==p.name?` · ${esc(p.who)}`:''}</p>
<h3>${esc(p.title)}</h3>
<blockquote>${esc(p.quote)}</blockquote>
<div class="pj-foot">${p.url
  ?`<a class="lk pj-link" href="${esc(p.url)}">View case study<svg aria-hidden="true"><use href="#arr"/></svg></a><small>Case study</small>`
  :p.quote.length>150?`<button class="lk" type="button" aria-expanded="false">Read the full review<svg aria-hidden="true"><use href="#arr"/></svg></button><small>Client review</small>`:`<span></span><small>Client review</small>`}</div>
</div></li>`).join('');

const cards=[...grid.children],btns=[...document.querySelectorAll('.fb')],more=$('pjMore'),status=$('pjStatus');
let filter='all',all=false;
btns.forEach(b=>{const f=b.dataset.f;b.querySelector('span').textContent=f==='all'?PROJECTS.length:PROJECTS.filter(p=>(p.f||[]).includes(f)).length;});
const apply=animate=>{
  const match=cards.filter(c=>filter==='all'||c.dataset.f.split(' ').includes(filter));
  const limit=filter==='all'&&!all?FIRST:Infinity,before=new Set(cards.filter(c=>!c.hidden));
  cards.forEach(c=>c.hidden=true);
  let n=0;match.forEach((c,i)=>{c.hidden=i>=limit;
    if(!c.hidden&&animate&&!reduce&&(animate==='all'||!before.has(c))){c.classList.remove('pop');void c.offsetWidth;c.style.setProperty('--pd',Math.min(n++,8)*60+'ms');c.classList.add('pop');}});
  more.parentElement.hidden=!(match.length>limit);
  more.textContent=`Show all ${match.length} projects`;
  status.textContent=`Showing ${Math.min(match.length,limit)} of ${match.length} projects`;
};
btns.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.f===filter)return;filter=b.dataset.f;all=false;btns.forEach(x=>x.setAttribute('aria-pressed',x===b));apply('all');}));
more.addEventListener('click',()=>{all=true;const first=cards.filter(c=>!c.hidden).length;apply('new');
  const next=cards.filter(c=>!c.hidden)[first];if(next){const f=next.querySelector('.lk');f&&f.focus({preventScroll:true});}});
grid.addEventListener('animationend',e=>{if(e.animationName==='rv'&&e.target.classList.contains('pop'))e.target.classList.remove('pop');});
/* read the full review inside the card, like the reviews on the homepage */
grid.addEventListener('click',e=>{const b=e.target.closest('button.lk');if(!b)return;const c=b.closest('.pj'),o=c.classList.toggle('open');
  b.setAttribute('aria-expanded',o);b.firstChild.textContent=o?'Show less':'Read the full review';});
apply(false);

/* the same soft light under the pointer as the homepage cards */
grid.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const c=e.target.closest('.pj');if(!c)return;const r=c.getBoundingClientRect();
  c.style.setProperty('--mx',Math.round(e.clientX-r.left)+'px');c.style.setProperty('--my',Math.round(e.clientY-r.top)+'px');},{passive:true});
}

/* ---------- 3. Hero: the orbit tilts a little toward the pointer, like the homepage's 3D R ---------- */
const orb=$('orb');
if(orb&&!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const hero=orb.closest('.hero');
  hero.addEventListener('pointermove',e=>{const r=orb.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/innerWidth,y=(e.clientY-(r.top+r.height/2))/innerHeight;
    orb.style.setProperty('--tx',(x*10).toFixed(2)+'deg');orb.style.setProperty('--ty',(-y*10).toFixed(2)+'deg');},{passive:true});
  hero.addEventListener('pointerleave',()=>{orb.style.setProperty('--tx','0deg');orb.style.setProperty('--ty','0deg');});
}

/* ---------- 4. Motion ---------- */
/* ROAS graph: place the growth line and its end dots between the two bars, and the gain badge above the "Before" number.
   It uses each bar's final height, so it measures right while the bars are still filling. */
const chart=$('roas'),bars=$('roasBars');
if(chart&&bars){
  const svg=bars.querySelector('.trend'),line=svg.querySelector('.tl-line'),d1=svg.querySelector('.d1'),d2=svg.querySelector('.d2'),gain=bars.querySelector('.gain');
  const layout=()=>{const W=bars.clientWidth,H=bars.clientHeight;if(!W||!H)return;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const top=cb=>{const i=cb.querySelector('i'),h=Math.max(20,+getComputedStyle(cb).getPropertyValue('--v')*.2*cb.clientHeight);return cb.offsetTop+i.offsetTop+i.offsetHeight-h;},
      pt=(cb,side)=>{const i=cb.querySelector('i');return [cb.offsetLeft+i.offsetLeft+(side?i.offsetWidth:0),top(cb)];};
    const cbs=bars.querySelectorAll('.cb'),[x1,y1]=pt(cbs[0],1),[x2,y2]=pt(cbs[1],0),dx=(x2-x1)*.5;
    line.setAttribute('d',`M${x1} ${y1} C${x1+dx} ${y1}, ${x2-dx} ${y2}, ${x2} ${y2}`);
    d1.setAttribute('cx',x1);d1.setAttribute('cy',y1);d2.setAttribute('cx',x2);d2.setAttribute('cy',y2);
    const b=cbs[0].querySelector('b'),i0=cbs[0].querySelector('i');const padL=parseFloat(getComputedStyle(bars).paddingLeft)||0,half=gain.offsetWidth/2;bars.style.setProperty('--gx',Math.min(W-half,Math.max(padL+half+4,cbs[0].offsetLeft+i0.offsetLeft+i0.offsetWidth/2))+'px');bars.style.setProperty('--gy',Math.max(18,y1-b.offsetHeight-10-34)+'px');};
  layout();addEventListener('resize',layout);if(document.fonts)document.fonts.ready.then(layout);

  /* when seen: each bar fills upward in step with its number counting up (both driven by --f each frame), the line draws, the badge pops; replays each time it comes back into view */
  if('IntersectionObserver' in window&&!reduce){
    const nums=[...chart.querySelectorAll('b[data-to]')],fmt=(n,v)=>(n.dataset.pre||'')+v+'×',
      set=(n,v,f)=>{n.textContent=fmt(n,v);n.parentNode.style.setProperty('--f',f);},   /* number + its bar's fill level, in step */
      end=()=>{chart.classList.remove('filling');nums.forEach(n=>set(n,n.dataset.show||n.dataset.to,1));};
    let run=0,timer;
    const play=()=>{const id=++run;layout();chart.classList.remove('in');chart.classList.add('arm','filling');nums.forEach(n=>set(n,'0.0',0));void chart.offsetWidth;chart.classList.add('in');
      const t0=performance.now()+150,tick=now=>{if(id!==run)return;const p=Math.max(0,Math.min(1,(now-t0)/1500)),e=1-Math.pow(1-p,3);
        if(p<1){nums.forEach(n=>set(n,(+n.dataset.to*e).toFixed(1),e));requestAnimationFrame(tick);}else end();};
      requestAnimationFrame(tick);clearTimeout(timer);timer=setTimeout(()=>{if(id===run)end();},2200);};
    let shown=false;
    new IntersectionObserver(es=>es.forEach(e=>{
      if(e.intersectionRatio>=.35&&!shown){shown=true;play();}
      else if(!e.isIntersecting&&shown){shown=false;run++;chart.classList.remove('arm','in');end();}
    }),{threshold:[0,.35]}).observe(chart);
  }
}

if('IntersectionObserver' in window&&!reduce){
  /* reveal this page's own pieces as they arrive from below, with the same timing as scroll-motion.js */
  let first=true;const rio=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,top=e.boundingClientRect.top;rio.unobserve(el);
      if((first&&top<innerHeight)||top<0)return;el.style.setProperty('--rd',Math.min(n++,8)*70+'ms');el.classList.add('wrv');
      el.addEventListener('animationend',function d(ev){if(ev.target!==el||ev.animationName!=='rv')return;el.classList.remove('wrv');el.style.removeProperty('--rd');el.removeEventListener('animationend',d);});});first=false;},{rootMargin:'0px 0px 60px 0px'});
  document.querySelectorAll('.feat-copy,.chart,.pj-bar,.pj').forEach(el=>rio.observe(el));
}
}

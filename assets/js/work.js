/* ===== Our Work page =====
   1. PROJECTS: the client cards (edit the list below to add, remove or reorder projects)
   2. Project cards, filters, "Show all" and "Read the full review"
   3. Hero: pointer tilt on the "Giant at the center" visual
   4. Motion: ROAS chart, card light, scroll reveals (the shared ones come from scroll-motion.js)
   The page still reads fully if this script fails. */
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. PROJECTS ----------
   f:     filters the card appears under (google, social, seo, web, multi)
   tags:  service chips on the cover
   ini:   the big letters on the cover
   quote: the client's review (shown in full in the dialog)
   url:   optional case-study link (shown instead of "Read the full review") */
const PROJECTS=[
{name:'SERVPRO',ini:'SP',who:'Brandon Tomlinson',f:['google'],tags:['Google Ads'],title:'The customer experience has been amazing',
 quote:'The customer experience has been amazing. I’ve worked in many positions in marketing, social media, various spots, and I’ve worked with tons of ad agencies. I have never started campaigns like this where it’s been so seamless. The customer service, the timely responses have been absolutely second to none. So if you are out there and you’re looking for a new business partner as it pertains to Google Ads, I cannot recommend ReachGiant more.'},
{name:'Performance Max client',ini:'4×',who:'Briseno Rocio',f:['google'],tags:['Google Ads','Performance Max'],title:'From 1.6 to just under 4x ROAS in month one',
 quote:'They set up a Performance Max campaign for us, and they were better than anyone we’ve used before. We went from around a 1.6 ROAS to just under a 4x in the first month.'},
{name:'Mango Vans',ini:'MV',who:'Mat, Owner',f:['multi','social'],tags:['Multi-channel','Social'],title:'More calls, inquiries, traffic and followers',
 quote:'Luke and his team have been really great for us. They have acquired deep knowledge about our industry, focusing specifically on the details of our operations and target audience. They stand out for their transparency, and we’ve observed tangible results. These include a noticeable spike in phone calls and website inquiries, increased traffic, more views on our YouTube videos, and a rise in Instagram followers. This collaboration has proven to be a great investment, characterized by constant good news like rising conversions. They are approachable, honest, and effective. We plan to continue our partnership and highly recommend them.'},
{name:'Austin Moss Creations',ini:'AM',who:'Austin Moss Creations',f:['social'],tags:['Meta Ads','Social'],title:'Social advertising for moss walls in Austin',
 quote:'I just wanted to give a shout-out to the Reach Giant team. They are fantastic to work with! We create Moss Walls in Austin, Texas, and hired Reach Giant for our social media advertising and paid ads. They’ve done a phenomenal job. What stands out is their educational approach and collaboration. They eagerly help when things don’t seem right, and they never hesitate to jump in and analyze the situation. They also consistently bring new ideas to the table.'},
{name:'Stormwater Pro',ini:'SW',who:'Andy, CEO',f:['seo','google'],tags:['SEO','Content','Google Ads'],title:'Better rankings, content and Google Ads',
 quote:'Their collaborative approach led to improved search engine rankings, engaging content, and optimized Google Ads, significantly boosting our insights and ROI.'},
{name:'Sequoia + Salt',ini:'S+S',who:'Chris Shashaty, Owner',f:['multi','seo'],tags:['Strategy','Web traffic'],title:'Website traffic up significantly',
 quote:'Luke and his team have been incredibly committed. They’ve prioritized our success, understanding that their success is directly linked to ours. They’ve always made us feel like a priority, despite having other clients. Luke regularly shows me detailed plans and strategies, explaining their approach and what they need from us. Since working with them, our website traffic has increased significantly, and Sequoia and Salt has seen substantial growth. I’m thrilled with the results and would highly recommend ReachGiant!'},
{name:'Anatati.com',ini:'AN',who:'Natasha',f:['web'],tags:['Web design'],title:'A site that captures the brand’s vision',
 quote:'Luke and his team took the time to truly understand our brand and what we were looking to achieve, translating our ideas into a beautiful, user-friendly site that perfectly captures our vision.'},
{name:'WizMoving',ini:'WM',who:'Web design and dashboard',f:['web'],tags:['Web design','Dashboard'],title:'Website and client dashboard',
 quote:'A web design and dashboard project for a moving company. Read the full case study.',url:'our-work/case-detail--wizmoving'},
{name:'Evolve-Physio.com',ini:'EP',who:'Evolve-Physio.com',f:['multi'],tags:['Multi-channel'],title:'Growing a physiotherapy business',
 quote:'Luke and his marketing team have and continue to help me grow my physiotherapy business. Their expertise have been invaluable and my business growth is now doing fantastic. Highly recommend Reach Giant.'},
{name:'Mari Telles',ini:'MT',who:'Mari Telles',f:['google'],tags:['Google Ads'],title:'Google Ads set up, bringing good leads',
 quote:'Luke set up our Google Ads perfectly. Simple, clear, and already bringing in good leads. Easy to work with and really knows what he’s doing.'},
{name:'Andrew Centea',ini:'AC',who:'Andrew Centea',f:['multi'],tags:['Strategy','Multi-channel'],title:'A tailored plan that reached the right audience',
 quote:'I have had an amazing experience working with ReachGiant! They are incredibly knowledgeable and thoughtful about what they do. From the very beginning, they took the time to understand my business goals and tailored a marketing plan. Their creative ideas and solutions were spot-on, and they helped me effectively reach my target audience. Luke and his team are friendly, responsive, and always willing to go the extra mile.'},
{name:'ReachGiant',ini:'RG',who:'Our own brand',f:['web'],tags:['Web design','Branding'],title:'Our own website and brand',
 quote:'How we designed and built the ReachGiant brand and website. Read the full case study.',url:'our-work/case-detail--reachgiant'},
{name:'Mónica',ini:'M',who:'Mónica',f:['multi'],tags:['Multi-channel'],title:'Clear communication, strong results',
 quote:'Working with ReachGiant and the team has been great. Communication is clear and consistent, and they have delivered strong results for my business. Everything has felt straightforward from start to finish, and the team has always been easy to work with and reliable.'},
{name:'Z Movers',ini:'ZM',who:'Peter Sandman, Owner CEO',f:['multi'],tags:['Multi-channel'],title:'Recommended after trying many agencies',
 quote:'It was a genuinely good experience. Having used many different companies before, we highly recommend ReachGiant!'},
{name:'Spotify',ini:'SP',who:'Brand direction',f:['web'],tags:['Branding','Art direction'],title:'Brand direction for music streaming',
 quote:'Design exploration for Spotify’s early brand direction, testing how color, layout and form could capture the energy of music and human connection.',url:'our-work/case-detail---spotify'},
{name:'Bulgari',ini:'BV',who:'Digital luxury experience',f:['web'],tags:['Web design','Branding'],title:'A digital experience for Italian luxury',
 quote:'Design work for Bulgari’s digital experience, made to reflect the brand’s heritage of Italian luxury and craftsmanship, with a shopping journey that mirrors the in-store experience.',url:'our-work/case-detail--bulgari'},
{name:'Porsche',ini:'PO',who:'Configurator design',f:['web'],tags:['UX UI','Web design'],title:'A sleek, user-centered configurator',
 quote:'Design work for Porsche, focused on a sleek, user-centered configurator that combines precision and simplicity.',url:'our-work/case-detail-porsche'},
{name:'Wonderpark',ini:'WP',who:'Brand and responsive website',f:['web'],tags:['Branding','Web development'],title:'Brand and website for family adventure',
 quote:'Brand and responsive website for Wonderpark, helping families explore America’s National Parks through illustrated storybooks and park-inspired gear.',url:'our-work/case-detail-wonderpark'}
];
const FIRST=9;/* cards shown before "Show all" */
const cover=(p,i)=>`<div class="cov v${i%3+1}" aria-hidden="true"><div class="svc">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><svg class="mk" viewBox="522 320 184 156"><use href="#rmark"/></svg><span class="ini">${esc(p.ini)}</span></div>`;

/* ---------- 2. Project cards ---------- */
const grid=$('pjGrid');
if(grid){
grid.innerHTML=PROJECTS.map((p,i)=>`<li class="pj" data-f="${p.f.join(' ')}">${cover(p,i)}
<div class="pj-body">
<p class="pj-who"><b>${esc(p.name)}</b>${p.who!==p.name?` · ${esc(p.who)}`:''}</p>
<h3>${esc(p.title)}</h3>
<blockquote>${esc(p.quote)}</blockquote>
<div class="pj-foot">${p.url
  ?`<a class="lk" href="${esc(p.url)}">View case study<svg aria-hidden="true"><use href="#arr"/></svg></a>`
  :p.quote.length>150?`<button class="lk" type="button" aria-expanded="false">Read the full review<svg aria-hidden="true"><use href="#arr"/></svg></button><small>Client review</small>`:`<span></span><small>Client review</small>`}</div>
</div></li>`).join('');

const cards=[...grid.children],btns=[...document.querySelectorAll('.fb')],more=$('pjMore'),status=$('pjStatus');
let filter='all',all=false;
btns.forEach(b=>{const f=b.dataset.f;b.querySelector('span').textContent=f==='all'?PROJECTS.length:PROJECTS.filter(p=>p.f.includes(f)).length;});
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

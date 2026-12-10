/* ===== Motion below the hero: reveal on scroll, pointer light on cards, CTA mark parallax. The page reads fully without it. ===== */
{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const main=document.getElementById('main');
if(!reduce&&main&&'IntersectionObserver' in window){
  /* reveal: elements stay visible at rest; the animation plays only as each one scrolls in from below */
  const targets=document.querySelectorAll('.stats li,.head>h2,.head>p,.head>.side,.head>.revnav,.head>.btn,.card,.side-card,.joint,.checkpoint,.tags li,.kv,.checks li,.steps li,.why li,.tli,.ally,.people li,.revs,.faq details,.cta-eye,.cta h2,.cta-lead,.cta .btn,.oncall,.fcols>*,.fbase');
  let first=true;
  const io=new IntersectionObserver(entries=>{
    let n=0;
    entries.forEach(e=>{
      if(!e.isIntersecting)return;
      const el=e.target,top=e.boundingClientRect.top;io.unobserve(el);
      if((first&&top<innerHeight)||top<0)return; /* already on screen at load, or arriving from above */
      el.style.setProperty('--rd',Math.min(n++,8)*70+'ms');
      el.classList.add('rv');
      const done=ev=>{if(ev.target!==el||ev.animationName!=='rv'||ev.pseudoElement)return;el.classList.remove('rv');el.style.removeProperty('--rd');el.removeEventListener('animationend',done);};
      el.addEventListener('animationend',done);
    });
    first=false;
  },{rootMargin:'0px 0px 60px 0px'});
  targets.forEach(t=>io.observe(t));

  /* why list: the red rule above each point draws left to right, row by row, tied to the scroll position */
  const why=[...document.querySelectorAll('.why li')];
  if(why.length){let rows=[],wt=false;
    const draw=()=>{wt=false;const vh=innerHeight;rows.forEach(r=>{const t=(vh*.88-r[0].getBoundingClientRect().top)/(vh*.4);
      r.forEach((li,c)=>li.style.setProperty('--lp',Math.max(0,Math.min(1,t*r.length-c)).toFixed(3)));});};
    const group=()=>{const m=new Map();why.forEach(li=>{const k=li.offsetTop;if(!m.has(k))m.set(k,[]);m.get(k).push(li);});rows=[...m.values()];draw();};
    addEventListener('scroll',()=>{if(!wt){wt=true;requestAnimationFrame(draw);}},{passive:true});
    addEventListener('resize',group,{passive:true});group();}

  /* decision flow: each step, then the arrow after it, fills red in order, tied to the scroll position */
  const flow=document.querySelector('.checkpoint .flow');
  if(flow){const st=[...flow.children],wts=st.map(l=>l.classList.contains('ar')?.4:1),tot=wts.reduce((a,b)=>a+b,0);let ft=false;
    const fill=()=>{ft=false;const vh=innerHeight,t=(vh*.86-flow.getBoundingClientRect().top)/(vh*.42)*tot;let a=0;
      st.forEach((l,i)=>{l.style.setProperty('--fp',Math.max(0,Math.min(1,(t-a)/wts[i])).toFixed(3));a+=wts[i];});};
    addEventListener('scroll',()=>{if(!ft){ft=true;requestAnimationFrame(fill);}},{passive:true});
    addEventListener('resize',fill,{passive:true});fill();}

  /* card icons: give every stroke a length of 1 so CSS can draw it */
  document.querySelectorAll('.card .ic').forEach(i=>{[...i.children].forEach(c=>c.setAttribute('pathLength','1'));i.classList.add('draw');});

  /* story timeline: the red line grows and each dot lights as it passes, tied to the scroll position */
  const tl=document.getElementById('tl');
  if(tl){const its=[...tl.children];tl.classList.add('live');let tt=false;
    const prog=()=>{tt=false;const r=tl.getBoundingClientRect(),at=innerHeight*.62;
      tl.style.setProperty('--p',Math.max(0,Math.min(1,(at-r.top-30)/Math.max(1,r.height-60))).toFixed(3));
      its.forEach(li=>{const b=li.getBoundingClientRect();li.classList.toggle('lit',b.top+b.height/2<=at);});};
    addEventListener('scroll',()=>{if(!tt){tt=true;requestAnimationFrame(prog);}},{passive:true});
    addEventListener('resize',prog,{passive:true});prog();}

  /* cards: a soft light follows the pointer */
  main.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const c=e.target.closest&&e.target.closest('.card,.steps li,.revs>li');if(!c)return;
    const r=c.getBoundingClientRect();
    c.style.setProperty('--mx',Math.round(e.clientX-r.left)+'px');c.style.setProperty('--my',Math.round(e.clientY-r.top)+'px');
  },{passive:true});

  /* closing section: the R mark drifts and turns a little as the section passes */
  const cta=document.querySelector('.cta'),mark=cta&&cta.querySelector('.mark');
  if(mark){let tick=false;
    const par=()=>{tick=false;const r=cta.getBoundingClientRect(),vh=innerHeight;if(r.bottom<0||r.top>vh)return;
      mark.style.setProperty('--p',((vh-r.top)/(vh+r.height)-.5).toFixed(3));};
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(par);}},{passive:true});
    addEventListener('resize',par,{passive:true});par();}
}
}

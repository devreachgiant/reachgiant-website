/* ===== Client reviews page (reviews.html)
   1. VIDEOS   the client video stories. To add one: copy an entry, put its YouTube id in "id"
               and a cover picture in assets/images/reviews/ (name it in "img", without .jpg).
   2. REVIEWS  every written review, in the order shown. To add one: copy an entry.
               Each card's topic tag (SEO, Google Ads...) is picked up from its words, so a new review is tagged by itself.
   3. Hero bento grid   4. Video player   5. Two-row review slider   6. Reveal motion
   Runs before scroll-motion.js, so the shared reveal and card light also reach the review cards. ===== */
{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Video stories (quotes are taken word for word from each client's written review) ---------- */
const VIDEOS=[
  {id:'4fsx6mWGyFw',company:'Mango Vans',name:'Mat, Owner',img:'mango-vans',quote:"They stand out for their transparency, and we've observed tangible results."},
  {id:'EZqzeg7a1Ys',company:'SERVPRO',name:'Brandon Tomlinson',img:'servpro',quote:"I have never started campaigns like this where it's been so seamless."},
  {id:'8ZYGBGAmtW8',company:'Sequoia + Salt',name:'Chris Shashaty, Owner',img:'sequoia-salt',quote:"They've always made us feel like a priority, despite having other clients."},
  {id:'pe1V3vMqm-c',company:'Austin Moss Creations',name:'Austin, Texas',img:'austin-moss',quote:"They\u2019ve done a phenomenal job."},
  {id:'vIyXgoni64Q',company:'Z Movers',name:'Peter Sandman, Owner & CEO',img:'z-movers',quote:"Having used many different companies before, we highly recommend ReachGiant!"},
  {id:'466MtnwpLRA',company:'Stormwater Pro',name:'Andy, CEO',img:'stormwater-pro',quote:"Their collaborative approach led to improved search engine rankings, engaging content, and optimized Google Ads, significantly boosting our insights and ROI."},
  {id:'BZJRK3MBEGY',company:'Emmalyn Marie Studio',name:'EmmalynMarieStudio.com',img:'emmalyn-marie',quote:''}
];

/* ---------- 2. Written reviews, word for word ---------- */
const REVIEWS=[
  {name:"Briseno Rocio",who:"ReachGiant client",text:"They set up a Performance Max campaign for us, and they were better than anyone we’ve used before. We went from around a 1.6 ROAS to just under a 4x in the first month."},
  {name:"Mat",who:"Owner, Mango Vans",text:"Luke and his team have been really great for us. They have acquired deep knowledge about our industry, focusing specifically on the details of our operations and target audience. They stand out for their transparency, and we've observed tangible results. These include a noticeable spike in phone calls and website inquiries, increased traffic, more views on our YouTube videos, and a rise in Instagram followers. This collaboration has proven to be a great investment, characterized by constant good news like rising conversions. They are approachable, honest, and effective. We plan to continue our partnership and highly recommend them."},
  {name:"Brandon Tomlinson",who:"SERVPRO",text:"The customer experience has been amazing. I've worked in many positions in marketing, social media, various spots, and I've worked with tons of ad agencies. I have never started campaigns like this where it's been so seamless. The customer service, the timely responses have been absolutely second to none. So if you are out there and you're looking for a new business partner as it pertains to Google Ads, I cannot recommend ReachGiant more"},
  {name:"Chris Shashaty",who:"Owner, Sequoia + Salt",text:"Luke and his team have been incredibly committed. They've prioritized our success, understanding that their success is directly linked to ours. They've always made us feel like a priority, despite having other clients. Luke regularly shows me detailed plans and strategies, explaining their approach and what they need from us. Since working with them, our website traffic has increased significantly, and Sequoia and Salt has seen substantial growth. I'm thrilled with the results and would highly recommend ReachGiant!"},
  {name:"Austin Moss Creations",who:"Austin, Texas",text:"I just wanted to give a shout-out to the Reach Giant team. They are fantastic to work with! We create Moss Walls in Austin, Texas, and hired Reach Giant for our social media advertising and paid ads. They’ve done a phenomenal job. What stands out is their educational approach and collaboration. They eagerly help when things don’t seem right, and they never hesitate to jump in and analyze the situation. They also consistently bring new ideas to the table."},
  {name:"Andy",who:"CEO, Stormwater Pro",text:"Their collaborative approach led to improved search engine rankings, engaging content, and optimized Google Ads, significantly boosting our insights and ROI."},
  {name:"Natasha",who:"Anatati.com",text:"Luke and his team took the time to truly understand our brand and what we were looking to achieve, translating our ideas into a beautiful, user-friendly site that perfectly captures our vision."},
  {name:"Andrew Centea",who:"ReachGiant client",text:"I have had an amazing experience working with ReachGiant! They are incredibly knowledgeable and thoughtful about what they do. From the very beginning, they took the time to understand my business goals and tailored a marketing plan. Their creative ideas and solutions were spot-on, and they helped me effectively reach my target audience. Luke and his team are friendly, responsive, and always willing to go the extra mile."},
  {name:"Mari Telles",who:"ReachGiant client",text:"Luke set up our Google Ads perfectly. Simple, clear, and already bringing in good leads. Easy to work with and really knows what he’s doing."},
  {name:"Mónica",who:"ReachGiant client",text:"Working with ReachGiant and the team has been great. Communication is clear and consistent, and they have delivered strong results for my business. Everything has felt straightforward from start to finish, and the team has always been easy to work with and reliable."},
  {name:"Paul Nash",who:"ReachGiant client",text:"Luke is a remarkable individual and embodies integrity, creativity, and intelligence. Throughout our collaborative endeavors, he consistently demonstrates his exceptional ability to grasp the broader perspective and execute the necessary steps to achieve our shared goals. His keen artistic sensibility extends to his attention to intricate details, marketing strategy, composition, and form."},
  {name:"Peter Sandman",who:"Owner & CEO, Z Movers",text:"It was a genuinely good experience. Having used many different companies before, we highly recommend ReachGiant!"},
  {name:"Talal Ash",who:"ReachGiant client",text:"Great consult call with Luke about Google Ads Performance Max. Clear advice, straight to the point, and very helpful. Highly recommend."},
  {name:"Jackson H.",who:"ReachGiant client",text:"Working with ReachGiant on a recent project was a fantastic experience. Their team brought exceptional creativity and strategic thinking to the table, which was evident in the successful campaign they executed for me. Throughout the entire process, they were incredibly responsive and worked closely with me to ensure all my needs were met."},
  {name:"Andre’ Gardens",who:"ReachGiant client",text:"Very happy I chose to work with ReachGiant. Luke and his team accelerated my clientele while enhancing my own understanding of running a small business. I learned a lot from ReachGiant, and I'm very grateful for their professionalism and expertise."},
  {name:"Evolve-Physio.com",who:"Physiotherapy practice",text:"Luke and his marketing team have and continue to help me grow my physiotherapy business. Their expertise have been invaluable and my business growth is now doing fantastic. Highly recommend Reach Giant."},
  {name:"Therese Rieber",who:"ReachGiant client",text:"I highly recommend this business, Reach Giant. I was deeply impressed by Luke’s professionalism, skills, and creativity. His communication with me was excellent, easy, and straightforward. This was exactly what I was looking for and needed to get the job done."},
  {name:"Sam Billings",who:"ReachGiant client",text:"He was fantastic to work with, demonstrating extensive knowledge and a high level of professionalism throughout the project. His expertise in Google Ads was evident from the start, and he delivered outstanding results."},
  {name:"Robert W.",who:"ReachGiant client",text:"Just worked with ReachGiant and I’m blown away, They really understood my business and came up with a killer strategy. Results were fast and amazing. I totally recommend them to anyone looking for a great marketing agency to work with."},
  {name:"Dana M.",who:"ReachGiant client",text:"I had fantastic experience working with the team at ReachGiant and I highly recommended their services to anyone in search off a good marketing company. Clear and open communication made for effective strategies."},
  {name:"Chloe Foster",who:"Coaching session",text:"Had a great session with Luke. He helped me shift into a better entrepreneurial mindset and guided me toward more effective thinking and actions for both my business and lifestyle."},
  {name:"Kate H.",who:"ReachGiant client",text:"Great experience working with the ReachGiant team. Excellent communication, great professionalism & a real asset to my business development."},
  {name:"James",who:"ReachGiant client",text:"Luke and his team showed a level of professionalism and depth not typically seen from agencies in this space."},
  {name:"Sam Billings",who:"ReachGiant client",text:"Great experience. Clear communication and solid results, very easy to work with."},
  {name:"Carol Gaus",who:"ReachGiant client",text:"Excellent work from start to finish, everything done properly and on time."},
  {name:"Kevin Gallegos",who:"ReachGiant client",text:"Great service and friendly staff. Very professional and to the point."},
  {name:"John E. Hofmann",who:"ReachGiant client",text:"Helped us with a cold email set up, highly recommended."},
  {name:"MatchFreightLines.com",who:"ReachGiant client",text:"Luke and his team are incredible!"},
  {name:"Gabriel Marchev",who:"ReachGiant client",text:"We’ve had a good experience working with ReachGiant."},
  {name:"Brian K.",who:"ReachGiant client",text:"Excellent service, will definitely use again."},
  {name:"Marten Eyferth",who:"ReachGiant client",text:"Always good to work with, and excellent work."},
  {name:"Marten Eyferth",who:"ReachGiant client",text:"Excellent team with very strong skills."},
  {name:"Arvin Behshad",who:"ReachGiant client",text:"Very professional throughout our project"},
  {name:"Noor Muhammad Khan",who:"ReachGiant client",text:"Amazing team of professional to work with"},
  {name:"Kim Guetfade",who:"ReachGiant client",text:"Superb. Great experience."},
  {name:"Gabrielle E.",who:"ReachGiant client",text:"Wonderful work."},
  {name:"Monica Klimt",who:"ReachGiant client",text:"Fab work!"}
];

/* ---------- 3. Hero: the bento grid counts up its number and tilts toward the pointer ---------- */
const bento=$('bento');
if(bento){
  const n=bento.querySelector('.bt-n');
  if(n&&!reduce){const to=+n.dataset.n;n.textContent='0';
    setTimeout(()=>{let s=null;requestAnimationFrame(function st(ts){if(s===null)s=ts;const k=Math.min((ts-s)/1300,1);n.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st);});},700);}
  if(!reduce&&matchMedia('(hover:hover)').matches){
    bento.addEventListener('pointermove',e=>{const r=bento.getBoundingClientRect();bento.style.setProperty('--rx',((e.clientX-r.left)/r.width-.5)*6+'deg');bento.style.setProperty('--ry',(.5-(e.clientY-r.top)/r.height)*6+'deg');});
    bento.addEventListener('pointerleave',()=>{bento.style.setProperty('--rx','0deg');bento.style.setProperty('--ry','0deg');});
  }
}

/* ---------- 4. Video stories: one big screen and a playlist; a story plays in place only when chosen ---------- */
const scr=$('vpScreen'),list=$('vpList');
if(scr&&list){
  const img=$('vpImg'),play=$('vpPlay'),cap=$('vpCap');let cur=0;
  list.innerHTML=VIDEOS.map((v,i)=>`<li><button class="vi" type="button" data-i="${i}" aria-current="${i===0}"><img src="assets/images/reviews/${v.img}.jpg" alt="" loading="lazy" decoding="async"><span class="vt"><b>${esc(v.company)}</b><small>${esc(v.name)}</small></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></button></li>`).join('');
  const btns=[...list.querySelectorAll('.vi')];
  const set=i=>{cur=i;const v=VIDEOS[i];scr.classList.remove('on');const f=scr.querySelector('iframe');if(f)f.remove();
    img.src=`assets/images/reviews/${v.img}.jpg`;img.alt=`${v.name}, ${v.company}`;
    cap.innerHTML=`<span class="stars" aria-label="Rated 5.0">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>'.repeat(5)}<em>5.0</em></span><h3>${esc(v.company)}</h3><small>${esc(v.name)}</small>${v.quote?`<p>“${esc(v.quote)}”</p>`:''}`;
    play.setAttribute('aria-label',`Play the ${v.company} video story`);
    btns.forEach((b,j)=>{b.setAttribute('aria-current',j===i);b.classList.remove('playing');});
    scr.classList.remove('swap');void scr.offsetWidth;scr.classList.add('swap');};
  const go=()=>{const v=VIDEOS[cur];const f=document.createElement('iframe');
    f.src=`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`;f.title=`${v.company}: video story`;
    f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
    scr.appendChild(f);scr.classList.add('on');btns[cur].classList.add('playing');f.focus();};
  set(0);
  play.addEventListener('click',go);
  list.addEventListener('click',e=>{const b=e.target.closest('.vi');if(!b)return;set(+b.dataset.i);go();});
}

/* ---------- 5. Review slider: every review once, split over two rows that drift in opposite directions.
   Hover (or keyboard focus) pauses a row; drag or flick it to browse; scrolling the page up reverses both rows
   and scrolling gives them a short burst of speed. A card that leaves one end is moved to the other end. ---------- */
const mq=$('mq');
if(mq){
  /* the clients whose written review also has a 5.0-rated video story get the stars */
  const RATED=new Set(['Mat','Brandon Tomlinson','Chris Shashaty','Austin Moss Creations','Peter Sandman','Andy']);
  /* one topic tag per review, found from its words, so a new review is tagged automatically */
  const TAGS=[['SEO',/\bseo\b|search engine|traffic|ranking/i],['Google Ads',/google ads|performance max/i],['Web design',/website|\bsite\b/i],['Meta Ads',/social media|instagram|facebook/i]];
  const tag=s=>(TAGS.find(x=>x[1].test(s))||['Strategy'])[0];
  const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.9-4.7 4.5 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4L2.8 9.6l6.4-.9z"/></svg>';
  const ini=s=>s.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const card=r=>{const L=r.text.length,l=L<90?'s':L<260?'n':L<450?'m':'l';
    return `<article class="rc" data-l="${l}"><div class="rc-top">`+
      (RATED.has(r.name)?`<span class="rc-st" role="img" aria-label="Rated 5 out of 5">${STAR.repeat(5)}</span>`:'<span class="rc-cl">Client review</span>')+
      `<span class="rc-tag">${esc(tag(r.text))}</span></div><p class="rc-q">“${esc(r.text)}”</p>`+
      `<div class="rc-who"><span class="rc-av" aria-hidden="true">${esc(ini(r.name))}</span><span><b>${esc(r.name)}</b><small>${esc(r.who)}</small></span></div></article>`;};
  const cnt=$('mqCount');if(cnt)cnt.textContent=REVIEWS.length;
  const halves=[[],[]];REVIEWS.forEach((r,k)=>halves[k%2].push(r));
  mq.innerHTML=halves.map(h=>`<div class="row"><div class="trk">${h.map(card).join('')}</div></div>`).join('');
  const rows=[...mq.querySelectorAll('.row')].map((el,i)=>({el,trk:el.firstElementChild,dir:i?1:-1,f:1,x:0,v:0,hover:false,drag:false,n:halves[i].length}));
  const measure=()=>rows.forEach(r=>{r.g=parseFloat(getComputedStyle(r.trk).columnGap)||0;r.speed=(r.trk.scrollWidth/r.n)/5.5;});
  const wrap=r=>{const t=r.trk;let guard=0,c;
    while(r.x>0&&guard++<50){c=t.lastElementChild;r.x-=c.offsetWidth+r.g;t.insertBefore(c,t.firstElementChild);}
    while(guard++<100){c=t.firstElementChild;const w=c.offsetWidth+r.g;if(r.x+w<0){t.appendChild(c);r.x+=w;}else break;}};
  const paint=r=>{r.trk.style.transform=`translate3d(${r.x.toFixed(2)}px,0,0)`;};
  rows.forEach(r=>{const el=r.el;let sx=0,lx=0,lt=0,pid=null,moved=false;
    el.addEventListener('mouseenter',()=>r.hover=true);el.addEventListener('mouseleave',()=>r.hover=false);
    el.addEventListener('focusin',()=>r.hover=true);el.addEventListener('focusout',()=>r.hover=false);
    el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;pid=e.pointerId;sx=lx=e.clientX;lt=performance.now();moved=false;r.v=0;r.drag=true;});
    el.addEventListener('pointermove',e=>{if(pid!==e.pointerId)return;const dx=e.clientX-lx,now=performance.now();
      if(!moved&&Math.abs(e.clientX-sx)>4){moved=true;el.classList.add('drag');try{el.setPointerCapture(pid);}catch(x){}}
      if(moved){r.x+=dx;wrap(r);paint(r);r.v=r.v*.6+(dx/Math.max(1,now-lt)*1000)*.4;}
      lx=e.clientX;lt=now;});
    const up=e=>{if(pid===null||(e&&e.pointerId!==pid))return;pid=null;r.drag=false;el.classList.remove('drag');
      if(!moved||performance.now()-lt>90)r.v=0;};          /* held still before letting go: no fling */
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',e=>{if(e.target===el)up(e);});
    el.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);   /* a drag is not a click */
    el.addEventListener('dragstart',e=>e.preventDefault());});
  let last=0,onScreen=true,sy=scrollY,sdir=1,boost=0;
  addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;if(!d||reduce)return;sdir=d>0?1:-1;boost=Math.min(5,boost+Math.abs(d)*.03);},{passive:true});
  const tick=t=>{const dt=last?Math.min(64,t-last)/1000:0;last=t;boost*=Math.pow(.08,dt);
    rows.forEach(r=>{r.f+=(sdir-r.f)*Math.min(1,dt*5);if(r.drag)return;
      if(Math.abs(r.v)>5){r.x+=r.v*dt;r.v*=Math.pow(.05,dt);}                               /* glide after a fling */
      else{r.v=0;if(!reduce&&!r.hover&&onScreen&&!document.hidden)r.x+=r.dir*r.f*r.speed*(1+boost)*dt;}
      wrap(r);paint(r);});
    requestAnimationFrame(tick);};
  const refit=()=>{measure();rows.forEach(r=>{wrap(r);paint(r);});};
  refit();requestAnimationFrame(tick);
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(refit,150);});
  if(document.fonts)document.fonts.ready.then(refit);
  /* a soft red light follows the pointer inside a card */
  mq.addEventListener('pointermove',e=>{const c=e.target.closest('.rc');if(!c)return;const b=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-b.left)+'px');c.style.setProperty('--my',(e.clientY-b.top)+'px');});
  const hd=document.querySelector('.mq-hd');
  if('IntersectionObserver' in window){
    new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){hd.classList.add('in');o.disconnect();}},{threshold:.2}).observe(hd);
    new IntersectionObserver(es=>{onScreen=es[0].isIntersecting;}).observe(mq);
  }else hd.classList.add('in');
}

/* ---------- 6. Motion: this page's own pieces reveal like the shared ones; the mission's key words underline ---------- */
if('IntersectionObserver' in window&&!reduce){
  let first=true;const rio=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,top=e.boundingClientRect.top;rio.unobserve(el);
      if((first&&top<innerHeight)||top<0)return;el.style.setProperty('--rd',Math.min(k++,8)*70+'ms');el.classList.add('wrv');
      el.addEventListener('animationend',function d(ev){if(ev.target!==el||ev.animationName!=='rv')return;el.classList.remove('wrv');el.style.removeProperty('--rd');el.removeEventListener('animationend',d);});});first=false;},{rootMargin:'0px 0px 60px 0px'});
  document.querySelectorAll('.vp-main,.vp-list li,.mission>*').forEach(el=>rio.observe(el));
  const ms=document.querySelector('.mission');
  if(ms){ms.classList.add('arm');new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){ms.classList.add('in');o.disconnect();}},{threshold:.5}).observe(ms);}
}
}

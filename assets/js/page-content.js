{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const ic={
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4"/>',
 chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 ads:'<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>',
 social:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
 pen:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
 web:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>',
 funnel:'<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
 node:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5l3 8M16 7.5l-3 8M8.5 6h7"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
 spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
 map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'};
const svg=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;

const pillars=[['layers','Integrated strategy','Built around your goals, budget and audience. Every channel works together, with no wasted spend.'],
['grid','Multi-channel marketing','Search, social and paid ads under one roof. One team, one plan, one point of contact.'],
['coin','ROI-driven','Every decision is tied to your return: leads, revenue and real growth, not vanity numbers.'],
['chart','Data-driven','Nothing gets guessed. It gets tested, measured and optimized until it works.']];
$('pillars').innerHTML=pillars.map(([k,t,d])=>`<li class="card">${svg(k)}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

const svc=[['search','SEO services','Technical fixes, on-page work, link building and content, starting with a full audit. Optimized for Google AI Overviews and ChatGPT too.','See our SEO services','/services/seo'],
['ads','Google Ads management','Full conversion tracking, remarketing and ongoing testing, aimed at a lower cost per lead and a steady pipeline.','Google Ads management','/services/google-ads-management'],
['social','Meta Ads and social media','Facebook and Instagram campaigns with audience research, creative testing and tracking, plus organic social.','Meta Ads management','/services/meta-ads'],
['pen','SEO content writing','Articles, website copy and long-form guides that answer what your buyers ask, written to rank and to convert.','SEO content writing services','/services/seo-content-writing'],
['web','Web design and development','Fast, mobile-first websites with clear navigation, structured to rank in search and turn visitors into customers.','Web design and development','/services/web-development'],
['funnel','Lead generation and CRO','Campaigns, landing pages and tracking connected into one system, then pages and funnels tested to convert more.','Lead generation services','/services/lead-generation-services']];
$('svc').innerHTML=svc.map(([k,t,d,l,u])=>`<li class="card">${svg(k)}<h3>${esc(t)}</h3><p>${esc(d)}</p><a class="go" href="https://www.reachgiant.com${u}">${esc(l)}<svg aria-hidden="true"><use href="#arr"/></svg></a></li>`).join('');

$('tags').innerHTML=['Small business','Startups','E-commerce brands','Firms','SaaS','Healthcare','Law','B2B companies','Real estate','Nonprofits','Local business','Fintech','Enterprise'].map(t=>`<li>${esc(t)}</li>`).join('');

const ai=[['node','Topical authority','Content clusters that make your site the most trusted source in your space.'],
['target','Entity SEO','Content built around entities, not just keywords, so search engines know exactly who you are.'],
['spark','Ready for AI search','Every page written for people and structured so AI search tools can understand and cite it.'],
['map','Semantic SEO','We map how your content relates to your audience’s intent. That is how modern rankings are built.']];
$('aiseo').innerHTML=ai.map(([k,t,d])=>`<li class="card">${svg(k)}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

const steps=[['Kickoff and audit','Your business, goals, audience and current performance. Nothing is recommended until we have the full picture.'],
['Research and strategy','Market data, competitor research and your growth targets, combined into a plan for your business alone.'],
['Campaign setup','Campaigns, tracking and creative assets set up around your brand and your audience.'],
['Launch and management','Your account manager launches and runs your campaigns, with Giant watching spend around the clock.'],
['Optimization and scaling','We test, refine and scale what performs. Anything underperforming gets fixed or cut quickly.'],
['Reporting and insights','A live dashboard and regular updates from your account manager. See where budget goes and what it returns.']];
$('steps').innerHTML=steps.map(([t,d])=>`<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

const why=[['Strategies written for your business','We never reuse one client’s campaigns for another, and your strategy belongs to you.'],
['One team across every channel','SEO, Google Ads, Meta Ads, content and web design, managed by one team from one plan.'],
['Clear, consistent communication','A dedicated point of contact, regular updates and dashboard access. No long silences.'],
['Simple, hourly pricing','You pay for the hours we work. No packages, no contracts, and you own everything we build.']];
$('why-list').innerHTML=why.map(([t,d],i)=>`<li><b>0${i+1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
const strat=[['Full-funnel marketing','One team managing every channel from awareness to conversion.'],['ROI expectations set upfront','Clear performance targets before work starts, based on your market and budget.'],['Scalable strategies','Campaigns that grow with your business without starting over.']];
$('strat').innerHTML=strat.map(([t,d])=>`<li class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

const revs=[
['The customer experience has been amazing','The customer experience has been amazing. I’ve worked in many positions in marketing, social media, various spots, and I’ve worked with tons of ad agencies. I have never started campaigns like this where it’s been so seamless. The customer service, the timely responses have been absolutely second to none. So if you are out there and you’re looking for a new business partner as it pertains to Google Ads, I cannot recommend ReachGiant more.','Brandon Tomlinson','SERVPRO'],
['Luke and his team have been really great for us','Luke and his team have been really great for us. They have acquired deep knowledge about our industry, focusing specifically on the details of our operations and target audience. They stand out for their transparency, and we’ve observed tangible results. These include a noticeable spike in phone calls and website inquiries, increased traffic, more views on our YouTube videos, and a rise in Instagram followers. This collaboration has proven to be a great investment, characterized by constant good news like rising conversions. They are approachable, honest, and effective. We plan to continue our partnership and highly recommend them.','Mat, Owner','Mango Vans'],
['Team have been incredibly committed','Luke and his team have been incredibly committed. They’ve prioritized our success, understanding that their success is directly linked to ours. They’ve always made us feel like a priority, despite having other clients. Luke regularly shows me detailed plans and strategies, explaining their approach and what they need from us. Since working with them, our website traffic has increased significantly, and Sequoia and Salt has seen substantial growth. I’m thrilled with the results and would highly recommend ReachGiant!','Chris Shashaty, Owner','Sequoia + Salt'],
['Better than anyone we’ve used before','They set up a Performance Max campaign for us, and they were better than anyone we’ve used before. We went from around a 1.6 ROAS to just under a 4x in the first month.','Briseno Rocio',''],
['A shout-out to the ReachGiant team','I just wanted to give a shout-out to the Reach Giant team. They are fantastic to work with! We create Moss Walls in Austin, Texas, and hired Reach Giant for our social media advertising and paid ads. They’ve done a phenomenal job. What stands out is their educational approach and collaboration. They eagerly help when things don’t seem right, and they never hesitate to jump in and analyze the situation. They also consistently bring new ideas to the table.','Austin Moss Creations',''],
['Significantly boosting our insights and ROI','Their collaborative approach led to improved search engine rankings, engaging content, and optimized Google Ads, significantly boosting our insights and ROI.','Andy, CEO','Stormwater Pro'],
['A site that perfectly captures our vision','Luke and his team took the time to truly understand our brand and what we were looking to achieve, translating our ideas into a beautiful, user-friendly site that perfectly captures our vision.','Natasha','Anatati.com'],
['Luke set up our Google Ads perfectly','Luke set up our Google Ads perfectly. Simple, clear, and already bringing in good leads. Easy to work with and really knows what he’s doing.','Mari Telles',''],
['Always willing to go the extra mile','I have had an amazing experience working with ReachGiant! They are incredibly knowledgeable and thoughtful about what they do. From the very beginning, they took the time to understand my business goals and tailored a marketing plan. Their creative ideas and solutions were spot-on, and they helped me effectively reach my target audience. Luke and his team are friendly, responsive, and always willing to go the extra mile.','Andrew Centea',''],
['Helping me grow my physiotherapy business','Luke and his marketing team have and continue to help me grow my physiotherapy business. Their expertise have been invaluable and my business growth is now doing fantastic. Highly recommend Reach Giant.','Evolve-Physio.com',''],
['Working with ReachGiant has been great','Working with ReachGiant and the team has been great. Communication is clear and consistent, and they have delivered strong results for my business. Everything has felt straightforward from start to finish, and the team has always been easy to work with and reliable.','Mónica',''],
['We highly recommend ReachGiant','It was a genuinely good experience. Having used many different companies before, we highly recommend ReachGiant!','Peter Sandman, Owner CEO','Z Movers']];
$('revs').innerHTML=revs.map(([h,q,n,c])=>`<li><svg class="q" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 18v-5.5C4 8.4 6.2 6 10 5.5V8c-2 .5-3 1.8-3 3.5h3V18zm10 0v-5.5c0-4.1 2.2-6.5 6-7V8c-2 .5-3 1.8-3 3.5h3V18z"/></svg><h3>${esc(h)}</h3><blockquote>${esc(q)}</blockquote>${q.length>260?'<button class="rm" type="button" aria-expanded="false">Read full review</button>':''}<footer><span class="av" aria-hidden="true">${esc(n.trim()[0])}</span><div><cite>${esc(n)}</cite>${c?`<small>${esc(c)}</small>`:''}</div></footer></li>`).join('');
$('revs').addEventListener('click',e=>{const b=e.target.closest('.rm');if(!b)return;const li=b.closest('li'),o=li.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Show less':'Read full review';});
const rv=$('revs'),stepBy=d=>{const li=rv.querySelector('li');rv.scrollBy({left:d*(li.offsetWidth+16),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
$('rprev').onclick=()=>stepBy(-1);$('rnext').onclick=()=>stepBy(1);
rv.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();stepBy(1);}if(e.key==='ArrowLeft'){e.preventDefault();stepBy(-1);}});

const faqs=[['What does a digital marketing agency do?','A digital marketing agency plans and manages your online growth through services like SEO, paid advertising, social media, content writing, and web design. We set the strategy, run the campaigns, and report the results so you can focus on running your business.'],
['How much does a digital marketing agency cost?','We bill by the hour for the work we do, with no packages and no contracts. On a free strategy call we look at your goals and estimate the hours they need, so you know the cost before we start.'],
['Is hiring a digital marketing agency worth it?','For most businesses, yes. An agency brings specialized skills, tools, and experience that would cost far more to assemble in-house. You also get a team focused on your growth while you focus on running the business.'],
['How long does digital marketing take to work?','Paid ads can generate leads within days of launch. SEO usually takes four months to a year to show meaningful gains, depending on your site, market, and competition.'],
['How do I choose a digital marketing agency?','Look for a digital marketing agency that asks about your goals before pitching services. Check its client results, ask how it reports performance, and confirm it can explain its process clearly.'],
['What does Google Ads management include?','Google Ads management covers campaign setup, keyword and audience targeting, ad copy, conversion tracking, bid management, and ongoing testing. The goal is a lower cost per lead and a growing number of qualified leads.'],
['How can Meta Ads help my business grow?','Meta Ads put your business in front of specific audiences on Facebook and Instagram based on interests, behaviors, and location. They work well for building demand, retargeting site visitors, and generating leads at a cost you can track.'],
['Why invest in professional SEO content writing?','SEO content writing answers the questions your buyers search for, which helps your pages rank and earn trust. Well-planned content keeps attracting qualified visitors long after it is published, while ads stop when the budget does.'],
['What is AI SEO?','AI SEO makes your brand easier for tools like Google AI Overviews and ChatGPT to find, interpret, and cite. It builds on strong traditional SEO with clear entity information, structured content, and trusted third-party mentions.'],
['Do you work with small businesses and startups?','Yes. We work with businesses at every stage, from local small businesses to funded startups to enterprise brands. Every strategy is shaped around your budget and growth goals rather than a one-size-fits-all package.']];
$('faqs').innerHTML=faqs.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
}

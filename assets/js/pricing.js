/* Pricing page (pricing.html): plan builder, cold email plans, website packages, how-it-works steps,
   the pricing menu, the build-process scroller, FAQ and reveal-on-scroll. Prices are set near the top (P, LOC, RANGES). */
/* ---------- EDIT PRICES HERE ---------- */
var P={g:1500,m:2000,s:2500,sAdd:1500,both:500}; /* both = discount when Google Ads and Meta Ads are both selected. Organic and AI Search: s = on its own, sAdd = when added to Google Ads or Meta Ads */
/* Extra locations: first location included. Applies to Google Ads and Organic and AI Search, per service.
   tiers = [from location #, to location #, price per location]. Above max = custom quote. */
var LOC={tiers:[[2,10,250],[11,25,200]],max:25};
var RANGES=[ // label, fee (null = custom)
  ["Up to $15k",0],["$15k – $30k",500],["$30k – $50k",1000],["$50k – $100k",2000],["$100k and up",null]
];

/* ---------- OFFICIAL LOGOS ----------
   Paste each brand's official logo file URL (or data:image/svg+xml...) below.
   Leave "" to show a brand-color dot instead. */
var LOGOS={
  card:{g:"data:image/png;base64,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",m:"",s:""},                 // big square icon on each service card
  chip:{"Search":"","YouTube":"","Gmail":"","Display":"","Maps":"","Discover":"","Facebook":"","Instagram":"",
        "Google":"","AI Overviews":"","ChatGPT":"","Perplexity":"","Claude":""}
};
/* ------------------------------------ */

var SVC={
 g:{name:"Google Ads",desc:"Get found by people who are ready to buy.",c:"#D91F0F",c2:"#a8160a",cs:"rgba(217,31,15,.12)",
    stripe:"linear-gradient(90deg,#4285F4 0 25%,#EA4335 25% 50%,#FBBC04 50% 75%,#34A853 75% 100%)",
    chips:[["Search","#4285F4"],["YouTube","#FF0000"],["Gmail","#EA4335"],["Display","#34A853"],["Maps","#FBBC04"],["Discover","#4285F4"]],
    best:"Best if your ads bring clicks but not enough real leads.",
    inc:["Search, Performance Max and YouTube","Full account setup or rebuild","Keyword and audience research","Weekly bid and budget optimization","Conversion and call tracking","Monthly performance report"],
    ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M10.5 7.5v6M7.5 10.5h6" stroke-width="1.8"/></svg>'},
 m:{name:"Meta Ads",desc:"Steady leads from Facebook and Instagram.",c:"#D91F0F",c2:"#a8160a",cs:"rgba(217,31,15,.12)",
    stripe:"linear-gradient(90deg,#0866FF,#1877F2 40%,#E1306C 70%,#F77737)",
    chips:[["Facebook","#1877F2"],["Instagram","linear-gradient(135deg,#FEDA75,#F77737 35%,#E1306C 70%,#C13584)"]],
    best:"Best if you want to put your offer in front of people before they start searching.",
    inc:["Facebook and Instagram campaigns","Audience and retargeting setup","Ad copy testing","Up to 8 new ad creatives a month","Short video ad edits included","Ongoing creative refreshes","Monthly performance report"],
    ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10v4a1 1 0 0 0 1 1h3l7 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M18 9a4 4 0 0 1 0 6"/></svg>'},
 s:{name:"Organic and AI Search",desc:"Ongoing website and content work to get you found on Google and in AI answers.",c:"#D91F0F",c2:"#a8160a",cs:"rgba(217,31,15,.12)",
    stripe:"linear-gradient(90deg,#4285F4 0 20%,#10A37F 20% 40%,#20808D 40% 60%,#D97757 60% 80%,#E8743B 80% 100%)",
    chips:[["Google","#4285F4"],["AI Overviews","#FBBC04"],["Gemini","#8E75B2"],["ChatGPT","#10A37F"],["Perplexity","#20808D"],["Claude","#D97757"]],
    best:"Best if you want more qualified enquiries without paying for every click.",
    inc:["Technical fixes to your website","On-page and content improvements","New content on a regular schedule","Keyword and topic planning","Schema and structured data","Work to be found in Google, Gemini and AI answers","Search tracking and reporting","Monthly performance report"],
    ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>'}
};

/* ---------- EDIT THE "WHAT'S INCLUDED" TEXT HERE ----------
   Each service opens a floating window. Change any text, add or remove lines. */
var INFO={
 g:{intro:"We fully manage your Google Ads from setup to weekly optimization, so your budget goes toward relevant leads from people actively searching for what you sell.",
    best:"Your ads bring clicks but not enough real leads, and you want clear tracking so you know what is working.",
    groups:[
     ["Campaigns and management",["Search, Performance Max and YouTube campaigns","Full account setup or rebuild","Keyword and audience research","Ongoing bid and budget management","Continuous optimization and testing"]],
     ["Ads and creative",["Ad copy creation and testing"]],
     ["Tracking",["Conversion tracking setup","Form, call and event tracking","Google Ads and Analytics integration","Landing page performance analysis"]],
     ["Reporting",["Monthly performance reporting","Clear insights and next steps"]]],
    note:"Your price covers ad spend up to $15k a month. Higher spend adds the fixed fee shown in step 2. Extra locations are added in step 3."},
 m:{intro:"Meta ads interrupt people while they scroll Facebook and Instagram, so you reach buyers before they ever search. We run it end to end, with fresh creative every month so ads do not go stale.",
    best:"You want to create demand, not just catch it, and put your offer in front of the right people before they search.",
    groups:[
     ["Campaigns and management",["Facebook and Instagram campaigns","Full funnel campaign structure","Retargeting and audience layering","Ongoing budget management and testing"]],
     ["Ads and creative",["Ad copy creation and testing","Up to 8 new ad creatives a month, images and short videos","Creative edits for Meta ads","Ongoing creative refreshes based on performance"]],
     ["Tracking",["Conversion tracking setup","Form and event tracking"]],
     ["Reporting",["Monthly performance reporting","Clear insights and next steps"]]],
    note:"Your price covers ad spend up to $15k a month. Higher spend adds the fixed fee shown in step 2. Choose Google Ads and Meta Ads together and save $500 a month. Creative beyond 8 a month and big video production are quoted separately."},
 s:{intro:"Ongoing work on your website and content to help your business get found in Google, Google Gemini and AI answers like ChatGPT, Perplexity and Claude, and bring in qualified enquiries.",
    best:"You want a steady stream of qualified enquiries without paying for every click, and you are happy to build over time.",
    groups:[
     ["Website",["Technical audits and fixes","Site health and crawl fixes","Sitemap and indexing control","Core Web Vitals review"]],
     ["Content",["On-page improvements","Keyword and topic planning","New content and updates","Internal linking"]],
     ["Search and AI visibility",["Schema markup","Entity and topical clarity","Work to be found in Google AI Overviews and Gemini","Work to be cited in ChatGPT, Perplexity and Claude","Local and directory listings"]],
     ["Tracking and reporting",["Search Console and Analytics setup","Search performance tracking","Monthly performance reporting"]]],
    note:"$2,500 a month on its own, or $1,500 a month when added to Google Ads or Meta Ads. This is ongoing work, so we do not promise rankings or a set number of leads. Extra locations are added in step 3."}
};
var lastFocus=null;
function openInfo(k,trigger){
  var s=SVC[k],I=INFO[k],sh=$("sheet");lastFocus=trigger||null;
  sh.style.setProperty("--c",s.c);sh.style.setProperty("--c2",s.c2);sh.style.setProperty("--cs",s.cs);
  var lg=LOGOS.card[k],icon=lg?'<div class="pico"><img src="'+lg+'" alt=""></div>':'<div class="pico">'+s.ico+'</div>';
  var price=k==="s"?fmt(addOn()?P.sAdd:P.s):fmt(P[k]);
  sh.innerHTML=''
   +'<div class="sh-top"><button class="x" id="xbtn" aria-label="Close">×</button><div class="sh-head">'+icon+'<div><h2 id="mtitle">'+s.name+'</h2><div class="pr"><b>'+price+'</b> /month'+(k==="s"?' <span style="color:#77746d;font-weight:500">\u00b7 '+(addOn()?'add-on price, '+fmt(P.s)+' on its own':fmt(P.sAdd)+' when added to Google or Meta Ads')+'</span>':'')+'</div></div></div></div>'
   +'<div class="sh-body"><p class="intro">'+I.intro+'</p>'
   +'<div class="bestfor"><small>Best if</small>'+I.best+'</div>'
   +I.groups.map(function(g){return '<div class="grp"><h4>'+g[0]+'</h4><ul>'+g[1].map(function(x){return '<li>'+x+'</li>'}).join("")+'</ul></div>'}).join("")
   +'<div class="note2">'+I.note+'</div></div>'
   +'<div class="sh-foot"><button class="btn-close" id="cbtn">Close</button><button class="btn-add'+(st.sel[k]?' rm':'')+'" id="abtn">'+(st.sel[k]?'Remove from my plan':'Add to my plan')+'</button></div>';
  $("mod").hidden=false;document.body.style.overflow="hidden";sh.scrollTop=0;
  $("xbtn").onclick=closeInfo;$("cbtn").onclick=closeInfo;
  $("abtn").onclick=function(){st.sel[k]=!st.sel[k];render();closeInfo()};
  $("xbtn").focus();
}
function closeInfo(){$("mod").hidden=true;document.body.style.overflow="";if(lastFocus&&lastFocus.focus)lastFocus.focus()}
/* -------------------------------------- */
var ORDER=["g","m","s"];
var st={sel:{g:true,m:false,s:false},t:"std",r:0,loc:2,locOn:false,bd:false,rf:null};
var $=function(i){return document.getElementById(i)};
var fmt=function(n){return "$"+n.toLocaleString("en-US")};
var pct=function(x){return Math.round(x*100)+"%"};
var addOn=function(){return !!(st.sel.s&&(st.sel.g||st.sel.m))};
var seoPrice=function(){return addOn()?P.sAdd:P.s};
var count=function(){return ORDER.filter(function(k){return st.sel[k]}).length};
function locFee(n){var e=0,parts=[];LOC.tiers.forEach(function(t){var c=Math.max(0,Math.min(n,t[1])-t[0]+1);if(c>0){e+=c*t[2];parts.push(c+" × $"+t[2])}});return{fee:e,parts:parts}}

// service cells
ORDER.forEach(function(k){
  var s=SVC[k],d=document.createElement("div");d.className="svc";d.id="svc_"+k;d.tabIndex=0;d.setAttribute("role","button");
  var lg=LOGOS.card[k];
  var icon=lg?'<div class="pico"><img src="'+lg+'" alt=""></div>':'<div class="pico">'+s.ico+'</div>';
  d.innerHTML=icon+'<span class="chk" aria-hidden="true"></span><div class="n">'+s.name+'<small class="inc">'+({g:"Leads from people actively searching",m:"Fresh ad creatives every month",s:"Found in Google and AI answers"})[k]+'</small>'+'</div><div class="p" id="p_'+k+'"></div><div class="plat">'+s.chips.slice(0,k==="g"?4:k==="m"?2:6).map(function(c){return '<span><i style="background:'+c[1]+'"></i>'+c[0]+'</span>'}).join("")+'</div>'
   +'<button class="pmore" aria-haspopup="dialog" aria-label="What\'s included" title="What\'s included">What\'s included<span>→</span></button>';
  d.onclick=function(){st.sel[k]=!st.sel[k];render()};
  d.onkeydown=function(e){if(e.target===d&&(e.key==="Enter"||e.key===" ")){e.preventDefault();st.sel[k]=!st.sel[k];render()}};
  d.querySelector(".pmore").onclick=function(e){e.stopPropagation();openInfo(k,this)};
  $("svcs").appendChild(d);
});

// ad spend slider
var STOPLBL=["Up to $15k","$15–30k","$30–50k","$50–100k","$100k+"];
var BARH=[8,16,26,36,46];
RANGES.forEach(function(r,i){
  var b=document.createElement("button");b.className="bar"+(r[1]===0?" free":r[1]===null?" cu":"");b.dataset.i=i;
  b.style.setProperty("--i",i);b.style.setProperty("--h",BARH[i]+"px");b.setAttribute("aria-label","Ad spend up to "+STOPLBL[i]);
  b.innerHTML='<span class="bt">'+(r[1]===null?"Custom":r[1]===0?"Included":"+"+fmt(r[1]))+'</span><i></i>';
  b.onclick=function(){st.r=i;render()};$("bars").appendChild(b);
});
var feeShown=0,feeRaf;
function setFee(adsOn,r){
  var el=$("adfee");cancelAnimationFrame(feeRaf);
  if(!adsOn){el.textContent="—";el.className="";return}
  if(r[1]===null){el.textContent="Custom";el.className="";return}
  if(r[1]===0){el.textContent="Included";el.className="free";feeShown=0;return}
  el.className="";var from=feeShown,to=r[1],t0=performance.now();
  (function f(t){var k=Math.min(1,(t-t0)/320),e=1-Math.pow(1-k,3),v=Math.round((from+(to-from)*e)/10)*10;
    el.textContent="+"+fmt(v)+"/mo";if(k<1)feeRaf=requestAnimationFrame(f);else feeShown=to})(t0);
}
RANGES.forEach(function(r,i){
  var b=document.createElement("button");b.className="stp2";b.dataset.i=i;b.style.setProperty("--i",i);b.textContent=STOPLBL[i];
  b.onclick=function(){st.r=i;render()};$("stops").appendChild(b);
});
$("adrng").oninput=function(){st.r=+this.value;render()};
$("bd").onclick=function(){st.bd=!st.bd;render()};
$("mod").addEventListener("click",function(e){if(e.target===$("mod"))closeInfo()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("mod").hidden)closeInfo()});

var shown=0,raf;
function tween(to){
  cancelAnimationFrame(raf);var from=shown,t0=performance.now();
  (function f(t){var k=Math.min(1,(t-t0)/350),e=1-Math.pow(1-k,3);shown=Math.round(from+(to-from)*e);
    $("amt").innerHTML=fmt(shown)+"<small> /month</small>";if(k<1)raf=requestAnimationFrame(f)})(t0);
}

function renderLoc(locAvail,effLoc){
  var over=effLoc>LOC.max,lf=locFee(effLoc),svcN=(st.sel.g?1:0)+(st.sel.s?1:0),lr=$("lr");
  $("locrow").className="locrow"+(locAvail?"":" off");
  if(!st.locOn){
    $("loctxt").textContent="1 location included";
    $("locdef").textContent=locAvail?"Only if you have more than one physical store or office.":"Applies to Google Ads and Organic and AI Search.";
    lr.innerHTML='<button class="bd" id="locadd">+ Add locations</button>';
    $("locadd").onclick=function(){st.locOn=true;if(st.loc<2)st.loc=2;st.rf="lplus";render()};
  }else{
    $("loctxt").textContent=over?LOC.max+"+ locations":st.loc+" locations";
    $("locdef").textContent="A location is a physical store or office customers can visit. Each extra one is "+fmt(LOC.tiers[0][2])+" per service.";
    lr.innerHTML='<span class="lfee">'+(over?"Custom quote":"+"+fmt(lf.fee*svcN)+"/mo")+'</span>'
      +'<div class="pre"><button data-v="5">5</button><button data-v="10">10</button><button data-v="25">25</button></div>'
      +'<div class="stl"><button id="lminus" aria-label="Fewer locations">−</button><span>'+(over?LOC.max+"+":st.loc)+'</span><button id="lplus" aria-label="More locations">+</button></div>'
      +'<button class="lnk" id="locrm">Remove</button>';
    $("lminus").onclick=function(){st.loc=Math.max(2,st.loc-1);st.rf="lminus";render()};
    $("lplus").onclick=function(){st.loc=Math.min(LOC.max+1,st.loc+1);st.rf="lplus";render()};
    $("locrm").onclick=function(){st.locOn=false;st.loc=2;st.rf="locadd";render()};
    lr.querySelectorAll(".pre button").forEach(function(b){b.onclick=function(){st.loc=+b.dataset.v;st.rf=null;render()}});
  }
}

var CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var TAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/></svg>';
var LINK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
function deal(st2,t,sub,r,ic){return '<span class="deal'+(st2?' '+st2:'')+'">'+(ic===false?'':'<i>'+(ic||(st2==='on'?CHK:TAG))+'</i>')+'<span class="dt"><b>'+t+'</b></span></span>'}
var MAXSAVE=P.both+(P.s-P.sAdd);
function comboSave(c){var g=c.indexOf("g")>=0,m=c.indexOf("m")>=0,x=c.indexOf("s")>=0;return (g&&m?P.both:0)+(x&&(g||m)?P.s-P.sAdd:0)}
function pickN(n){
  var C={1:[["g"],["m"],["s"]],2:[["g","s"],["m","s"],["g","m"]],3:[["g","m","s"]]}[n],best=null,bs=-1;
  C.forEach(function(c){var ov=c.filter(function(k){return st.sel[k]}).length,sc=ov*100000+comboSave(c);if(sc>bs){bs=sc;best=c}});
  ORDER.forEach(function(k){st.sel[k]=best.indexOf(k)>=0});render();
}
var bsvShown=0,bsvRaf;
function updBsv(n,saved){
  var max2=Math.max(comboSave(["g","s"]),comboSave(["m","s"]),comboSave(["g","m"]));
  $("bsv2").innerHTML="2 services<em>\u2212"+fmt(max2)+"</em>";$("bsv3").innerHTML="3 services<em>\u2212"+fmt(MAXSAVE)+"</em>";
  document.querySelectorAll(".bsv-n").forEach(function(b){var k=+b.dataset.n;b.className="bsv-n"+(k<=n?" reach":"")+(k===n?" cur":"");b.setAttribute("aria-pressed",k===n?"true":"false");b.setAttribute("aria-label",k+" service"+(k>1?"s":"")+": select")});
  $("bsvf").style.width=(n<=1?0:(n-1)/2*100)+"%";
  $("bsvt").textContent=!n?"Pick a service to start":n===1?"Add a second service to unlock bundle pricing":n===2?(saved<MAXSAVE?"Add the third for the best price":"Best price unlocked"):"Best price unlocked";
  $("bsvr").className="bsv-r"+(saved?" has":"");
  cancelAnimationFrame(bsvRaf);var from=bsvShown,t0=performance.now();
  (function f(t){var k=Math.min(1,(t-t0)/450),e=1-Math.pow(1-k,3);bsvShown=Math.round(from+(saved-from)*e);$("bsva").textContent=(bsvShown?"\u2212":"")+fmt(bsvShown);if(k<1)bsvRaf=requestAnimationFrame(f)})(t0);
}
document.querySelectorAll(".bsv-n").forEach(function(b){b.onclick=function(){pickN(+b.dataset.n)}});
var lastAO=null,lastBO=null;
function render(){
  var n=count(),adsOn=st.sel.g||st.sel.m,locAvail=st.sel.g||st.sel.s,bundle=false;
  ORDER.forEach(function(k){
    var e=$("svc_"+k);e.className="svc"+(st.sel[k]?" on":"");
    e.querySelector(".chk").textContent=st.sel[k]?"✓":"";
    if(k==="s"){
      var ao=addOn(),p=$("p_s");
      p.innerHTML='<span class="n2">'+fmt(seoPrice())+'</span><small> /mo</small>'+(ao?'<s class="wasp">'+fmt(P.s)+'</s>':'')
        +(ao?deal('on','Bundle price, <strong>saving '+fmt(P.s-P.sAdd)+'</strong>'):(st.sel.g||st.sel.m)?deal('ready','Add for '+fmt(P.sAdd)+', <strong>save '+fmt(P.s-P.sAdd)+'</strong>'):deal('',fmt(P.sAdd)+' with Google or Meta'));
      if(lastAO!==ao){p.classList.remove("flip");void p.offsetWidth;p.classList.add("flip");lastAO=ao}
    }else if(k==="m"){
      var bo=st.sel.g&&st.sel.m,pm=$("p_m");
      pm.innerHTML='<span class="n2">'+fmt(P.m-(bo?P.both:0))+'</span><small> /mo</small>'+(bo?'<s class="wasp">'+fmt(P.m)+'</s>':'')
        +(bo?deal('on','Bundle price, <strong>saving '+fmt(P.both)+'</strong>'):st.sel.g?deal('ready','Add for '+fmt(P.m-P.both)+', <strong>save '+fmt(P.both)+'</strong>'):deal('',fmt(P.m-P.both)+' with Google Ads'));
      if(lastBO!==bo){pm.classList.remove("flip");void pm.offsetWidth;pm.classList.add("flip");lastBO=bo}
    }else $("p_"+k).innerHTML=fmt(P[k])+"<small> /mo</small>"+deal('','Plus ad spend','','',false);
  });

  var r=RANGES[st.r];
  var fee=r[1]===null?"Custom":r[1]===0?"Included":"+"+fmt(r[1])+"/mo";
  $("adrow").className="adrow"+(adsOn?"":" off");
  $("adrng").value=st.r;$("sl").style.setProperty("--p",st.r/4);$("sl").className="sl"+(r[1]===0?" free":"");
  $("adrange").textContent=r[0];setFee(adsOn,r);
  $("adnote").innerHTML=!adsOn?"":r[1]===0?"Up to <b>$15k</b> a month is included. Above that, an <em>ad spend fee</em> is added.":r[1]===null?"Over <b>$100k</b> a month is priced to your account on a call.":"Spending <b>"+r[0].replace("$15k – ","$15k–").replace(" – ","–")+"</b> a month adds <em>+"+fmt(r[1])+"/mo</em> on top of your services.";
  document.querySelectorAll(".stp2").forEach(function(b){var i=+b.dataset.i;b.className="stp2"+(i<=st.r?" reach":"")+(i===st.r?" on":"")});
  document.querySelectorAll(".bar").forEach(function(b){var i=+b.dataset.i;b.className="bar"+(i===0?" free":"")+(i===4?" cu":"")+(i<=st.r?" reach":"")+(i===st.r?" on":"")});

  var effLoc=st.locOn&&locAvail?st.loc:1;
  renderLoc(locAvail,effLoc);

  // totals
  var L=[],sum=0,custom=false,names=[];
  ORDER.forEach(function(k){
    if(!st.sel[k])return;
    if(k==="s"){sum+=seoPrice();L.push([SVC[k].name+(addOn()?" (add-on price)":""),fmt(seoPrice()),""]);names.push("Organic and AI Search");if(addOn())L.push(["Add-on saving vs "+fmt(P.s)+" on its own","−"+fmt(P.s-P.sAdd),"save2"])}
    else{var pk2=(k==="m"&&st.sel.g)?P.m-P.both:P[k];sum+=pk2;L.push([SVC[k].name+(pk2!==P[k]?" (add-on price)":""),fmt(pk2),""]);names.push(SVC[k].name)}
  });
  var saveAO=addOn()?P.s-P.sAdd:0,both=(st.sel.g&&st.sel.m)?P.both:0,regular=sum+saveAO+both;bundle=!!(saveAO||both);
  if(both)L.push(["Add-on saving vs "+fmt(P.m)+" on its own","−"+fmt(both),"save2"]);
  if(adsOn&&n){
    if(r[1]===null){custom=true;L.push(["Ad spend "+r[0],"Custom",""])}
    else if(r[1]>0){sum+=r[1];regular+=r[1];L.push(["Ad spend fee ("+r[0]+")","+"+fmt(r[1]),""]);names.push("+"+fmt(r[1])+" ad spend")}
  }
  if(n&&locAvail&&st.locOn&&effLoc>1){
    if(effLoc>LOC.max){custom=true;L.push(["Locations ("+effLoc+"+)","Custom",""])}
    else{
      var lf2=locFee(effLoc),tot2=0;
      ["g","s"].forEach(function(k){
        if(!st.sel[k])return;
        sum+=lf2.fee;regular+=lf2.fee;tot2+=lf2.fee;
        L.push(["Extra locations · "+SVC[k].name+" ("+lf2.parts.join(" + ")+")","+"+fmt(lf2.fee),""]);
      });
      if(tot2)names.push("+"+fmt(tot2)+" locations");
    }
  }
  var key=ORDER.filter(function(k){return st.sel[k]}).join("");
  var pk={gm:"Paid Ads Volt",gs:"Google Powerhouse",gms:"Rocket Fuel"}[key];
    $("sum").innerHTML=!n?"Pick a service to see your price":(pk?"<b>"+pk+"</b> · ":"")+names.join(" · ");
  $("unit").className="unit"+(bundle?" bundle":"");$("dock").className="dock"+(bundle?" bundle":"")+(st.bd?" open":"");
  $("bd").setAttribute("aria-expanded",st.bd?"true":"false");
  if(!n){cancelAnimationFrame(raf);shown=0;$("amt").innerHTML="$0<small> /month</small>";$("panel").innerHTML="";$("was").textContent="";$("sv").textContent="";}
  else{
    $("was").textContent=bundle&&!custom?fmt(regular):"";
    $("sv").textContent=bundle?"You save "+fmt(saveAO+both)+"/mo":"";
    L.push(["Total per month",custom?"From "+fmt(sum)+" + custom":fmt(sum),"tot"]);
    $("panel").innerHTML=L.map(function(x){return '<div class="ln '+x[2]+'"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join("");
    if(custom){cancelAnimationFrame(raf);shown=sum;$("amt").innerHTML="From "+fmt(sum)+"<small> /mo + custom</small>"}
    else tween(sum);
  }
  updBsv(n,saveAO+both);
  if(st.rf){var el=$(st.rf);if(el)el.focus();st.rf=null}
}
render();

/* cold email plans */
(function(){
  var CE=[
    {n:"Spark",acc:50,price:3500,best:"Testing one offer or one market"},
    {n:"Amplify",acc:200,price:4500,best:"Running several audiences or offers",rec:true},
    {n:"Avalanche",acc:400,price:8500,best:"Reaching several markets at once"}
  ];
  var cur=1,row=$("cerow");
  function money(n){return "$"+n.toLocaleString("en-US")}
  CE.forEach(function(p,i){
    var b=document.createElement("button");b.type="button";b.className="ce-plan";b.setAttribute("aria-pressed","false");b.dataset.i=i;
    b.innerHTML=(p.rec?'<span class="ce-tag">Recommended</span>':'<span class="ce-tag ph">&nbsp;</span>')
      +'<span class="chk">\u2713</span><div class="n">'+p.n+'</div>'
      +'<div class="p">'+money(p.price)+'<small> /mo</small></div>'
      +'<div class="ce-acc"><span>Sending accounts</span><b>Up to '+p.acc+'</b><div class="ce-m"><i style="width:'+(p.acc/400*100)+'%"></i></div></div>'
      +'<div class="ce-best"><b>Best for:</b> '+p.best+'</div>';
    b.onclick=function(){cur=i;draw()};
    row.appendChild(b);
  });
  function draw(){
    var p=CE[cur];
    row.querySelectorAll(".ce-plan").forEach(function(b,i){b.className="ce-plan"+(i===cur?" on":"");b.setAttribute("aria-pressed",i===cur?"true":"false")});
    $("ce-pn").textContent=p.n+" plan";
    $("ce-amt").innerHTML=money(p.price)+"<small> /month</small>";
    $("ce-s").textContent="Up to "+p.acc+" sending accounts \u00b7 No setup fee \u00b7 3 month minimum";
  }
  draw();
  document.querySelectorAll(".ce-custom,.ce-cta .go").forEach(function(b){b.setAttribute("data-intent","custom-cold-email")});
})();
/* ---------- booking ---------- */
var BOOK_EMAIL="big@reachgiant.com";
var EDON=false;
function tabLabel(){var t=document.querySelector('.pmenu [aria-selected="true"] span');return t?t.textContent:"Pricing"}
function ctxOf(el){
  if(el.dataset&&el.dataset.ctx)return el.dataset.ctx;
  var k=document.body.dataset.tab;
  if(k==="ads"){var a=$("amt");return "Growth Marketing: "+(a?a.textContent.replace(/\s+/g," "):"")}
  if(k==="cold"){var p=$("ce-pn");return "Cold email: "+(p?p.textContent:"")}
  return tabLabel();
}
function bookUrl(ctx){return "mailto:"+BOOK_EMAIL+"?subject="+encodeURIComponent("Book a call: "+ctx)}
function openBook(ctx){
  var u=bookUrl(ctx);window.__lastBook=u;
  var a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener";a.style.display="none";
  document.body.appendChild(a);a.click();a.remove();
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest(".book,.pill,.ce-custom,.ce-cta .go,.cb-cta .go,.tbar .go,[data-book]");
  if(!el)return;
  e.preventDefault();
  if(EDON)return;
  openBook(ctxOf(el));
});

/* ---------- websites ---------- */
(function(){
  function money(n){return "$"+n.toLocaleString("en-US")}
  var BUILD=["Page list agreed before work begins","Two revision rounds included","You provide your core text and photos"];
  var MOBILE=["Mobile design","Every page is designed to work well on phones."];
  var WS=[
    {n:"Custom Website",p:4500,tl:"2 to 3 weeks",sum:"Up to 5 custom-designed pages",
     who:"A business that already has a brand and needs a custom-designed website.",
     g:[["Design",[["Up to 5 custom-designed pages","Designed around your business and your customers."],["Matches your existing brand","Your logo, colors and fonts carry through every page."],MOBILE]],
        ["Features",[["Contact forms","Visitors can reach you straight from the site."],["Basic search setup","The basics that help search engines understand your pages."]]]]},
    {n:"Brand + Website",p:8500,rec:true,tl:"4 to 6 weeks",sum:"A new identity and up to 10 pages",
     who:"A business that needs a new look and a website designed together.",
     g:[["Brand",[["A new visual identity","A new look for your business, defined once and used everywhere."],["A design system","The colors, type and layouts used the same way on every page."]]],
        ["Website",[["Up to 10 custom-designed pages","Designed around your business and your customers."],MOBILE]]]},
    {n:"Growth Website",p:14800,tl:"6 to 8 weeks",sum:"Up to 20 pages with a content editor",
     who:"A business with a larger site that its team will edit and measure.",
     g:[["Website",[["Up to 20 pages","Room for every service, location or topic you need."],["Reusable page layouts","Set layouts for adding new pages without starting over."],["Forms","Visitors can contact you or send requests from the site."],MOBILE]],
        ["Manage",[["A content editor","Update the text and images on your pages yourself."]]],
        ["Measure and connect",[["Analytics","See how many people visit and where they come from."],["Conversion tracking","Track the actions that matter, such as form submissions."],["Agreed integrations","Connections to your other tools, agreed before we build."]]]]},
    {n:"Online Store",p:18000,store:true,tl:"8 to 10 weeks",sum:"Storefront, checkout and orders",
     who:"A business that is ready to sell products online.",
     g:[["Storefront",[["A designed storefront","A shop that looks and feels like your business."],MOBILE]],
        ["Catalog",[["A defined initial product catalog","Your starting products, agreed before work begins."]]],
        ["Selling",[["Checkout","Customers can pay for their orders."],["Order management","See and manage your orders in one place."]]]],
     fine:"Store platform and payment processing fees are separate."}
  ];
  var CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var INFO_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.2"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/></svg>';
  var cur=1,row=$("wsrow"),det=$("wsdet");
  WS.forEach(function(p,i){
    var c=document.createElement("div");c.className="ws-card";c.dataset.i=i;
    c.innerHTML='<button type="button" class="ws-sel" aria-pressed="false">'
      +(p.rec?'<span class="ce-tag">Recommended</span>':'<span class="ce-tag ph">&nbsp;</span>')
      +'<span class="n">'+p.n+'</span>'
      +'<span class="p px">'+money(p.p)+'<small> one-time</small></span>'
      +'<span class="ws-s">'+p.sum+'</span><span class="ws-t">'+CLOCK+p.tl+'</span></button>'
      +'<button type="button" class="ws-info" aria-haspopup="dialog" aria-label="Everything included in '+p.n+'">'+INFO_SVG+'<span>Details</span></button>'
      +'';
    c.querySelector(".ws-sel").onclick=function(){cur=i;draw(true)};
    c.querySelector(".ws-info").onclick=function(e){e.stopPropagation();openWeb(i,e.currentTarget)};
    row.appendChild(c);
  });
  function draw(anim){
    var p=WS[cur];
    row.querySelectorAll(".ws-card").forEach(function(c,i){c.className="ws-card"+(i===cur?" on":"");c.querySelector(".ws-sel").setAttribute("aria-pressed",i===cur?"true":"false")});
    det.className="ws-panel"+(anim?" sw":"");
    det.innerHTML='<div class="wp-l"><div class="wp-k">Your selection</div><h3 class="wp-n">'+p.n+'</h3>'
      +'<div class="wp-p px">'+money(p.p)+'<small> one-time</small></div>'
      +'<div class="wp-plus px"><b>+ $59</b> /month per website for hosting and monitoring (optional)'+(p.store?'. Online stores may need a separate hosting quote.':'')+'</div>'
      +'<p class="wp-who">'+p.who+'</p>'
      +'<dl class="wp-meta"><div><dt>Typical timeline</dt><dd class="px">'+p.tl+'</dd></div><div><dt>Payment</dt><dd>50% to start, 50% at launch</dd></div></dl>'
      +'<div class="wp-b">'
      +'<button type="button" class="wp-more" aria-haspopup="dialog">See everything included</button></div></div>'
      +'<div class="wp-r"><div class="wp-k">What is included</div><div class="wp-groups">'
      +p.g.map(function(g){return '<div class="wp-g"><h5>'+g[0]+'</h5><ul>'+g[1].map(function(x){return "<li>"+x[0]+"</li>"}).join("")+'</ul></div>'}).join("")
      +'</div>'+(p.fine?'<p class="wp-fine">'+p.fine+'</p>':'')+'</div>';
    det.querySelector(".wp-more").onclick=function(e){openWeb(cur,e.currentTarget)};
    window.__wsPick={n:p.n,tl:p.tl};document.dispatchEvent(new CustomEvent("wspick"));
    var hs=$("hm-sum");
    if(hs)hs.innerHTML='<small>With your '+p.n+'</small><div class="hm-eq px"><b>'+money(p.p)+'</b><span>one-time</span><i>+</i><b>$59</b><span>/month per website</span></div>'+(p.store?'<em>Online stores may need a separate hosting quote.</em>':'');
  }
  draw(false);
  /* info window: reuses the page's floating window */
  function openWeb(i,trigger){
    var p=WS[i],sh=$("sheet");lastFocus=trigger||null;
    sh.style.setProperty("--c","#D91F0F");sh.style.setProperty("--c2","#a8160a");sh.style.setProperty("--cs","rgba(217,31,15,.08)");
    var li=function(a){return a.map(function(x){return "<li>"+x+"</li>"}).join("")};
    var notIn=["Hosting and monitoring, optional at $59 a month per website.","Edits after launch, $125 an hour with a one-hour minimum and your approval first.","Ongoing SEO or marketing."];
    if(p.fine)notIn.unshift(p.fine);
    sh.innerHTML=''
     +'<div class="sh-top"><button class="x" id="xbtn" aria-label="Close">×</button><div class="sh-head"><div class="pico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 14h5M8 17h8"/></svg></div><div><h2 id="mtitle">'+p.n+'</h2><div class="pr"><b>'+money(p.p)+'</b> one-time \u00b7 '+p.tl+'</div></div></div></div>'
     +'<div class="sh-body"><div class="bestfor"><small>Best for</small>'+p.who+'</div>'
     +p.g.map(function(g){return '<div class="grp"><h4>'+g[0]+'</h4><ul>'+g[1].map(function(x){return '<li><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div></li>'}).join("")+'</ul></div>'}).join("")
     +'<div class="grp"><h4>How every build works</h4><ul>'+li(BUILD)+'</ul></div>'
     +'<div class="grp"><h4>Time and payment</h4><ul>'+li(["Typical timeline: "+p.tl,"50% to start, 50% at launch","You own your website after launch","Optional hosting and monitoring: $59 a month per website"])+'</ul></div>'
     +'<div class="grp"><h4>Not included</h4><ul class="no">'+li(notIn)+'</ul></div></div>'
     +'<div class="sh-foot"><button class="btn-close" id="cbtn">Close</button></div>';
    $("mod").hidden=false;document.body.style.overflow="hidden";sh.scrollTop=0;
    $("xbtn").onclick=closeInfo;$("cbtn").onclick=closeInfo;
    $("xbtn").focus();
  }
  /* monthly option */
  var mo=$("wsmo"),mt=$("wsmot"),mp=$("wsmop");
  mt.onclick=function(){var o=mp.hidden;mp.hidden=!o;mo.classList.toggle("open",o);mt.setAttribute("aria-expanded",o?"true":"false")};
})();

/* ---------- how it works (cold email) ---------- */
(function(){
  var DATA=[
    {b:"Month one",t:"We agree on the audience, the roles and the problem you solve for them.",l:["Who you want to reach","The offer and the problem you solve for them","Targeting comes before volume"]},
    {b:"Month one",t:"We build and clean the list, then research each segment so the message fits.",l:["Audience and lead preparation","AI-supported research on each segment","Lists cleaned before anything is sent"]},
    {b:"Month one",t:"Short, plain emails with follow ups, written for the people you want to reach.",l:["Email writing","Follow up sequences","Messages are tested and improved each month"]},
    {b:"Month one",t:"Domains, accounts and authentication are set up and warmed up. Sending starts small and grows.",l:["Sending domains and accounts","SPF, DKIM and DMARC","Warmup","A gradual start to sending"]},
    {b:"Every month",t:"We manage replies and hand interested people to you. You see everything in your client login.",l:["Reply handling","Meeting handoff","Deliverability monitoring","Reporting and a client login"]}
  ];
  var nodes=[].slice.call(document.querySelectorAll(".hw-n")),card=$("hwin"),prog=$("hwprog"),fill=$("hwfill"),dot=$("hwdot"),host=$("hw");
  if(!nodes.length)return;
  var cur=0,timer=null,auto=true,visible=false,paused=false,STEP=5200;
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function title(i){var sp=nodes[i].querySelector("span");return sp?sp.textContent:""}
  function go(i,anim){
    cur=i;var d=DATA[i];
    nodes.forEach(function(n,j){n.setAttribute("aria-selected",j===i?"true":"false");n.tabIndex=j===i?0:-1;n.classList.toggle("done",j<i)});
    var pct=i/(DATA.length-1)*100;fill.style.width=pct+"%";dot.style.left=pct+"%";
    card.className="hw-in"+(anim?" sw":"");
    card.innerHTML='<div class="hw-l"><span class="hw-big" aria-hidden="true">'+(i+1)+'</span><span class="hw-badge">'+d.b+'</span><h4>'+title(i)+'</h4><p>'+d.t+'</p></div>'
      +'<div class="hw-r"><small>What happens here</small><ul>'+d.l.map(function(x,k){return '<li style="--i:'+k+'">'+x+'</li>'}).join("")+'</ul></div>';
    run();
  }
  function run(){
    clearTimeout(timer);prog.classList.remove("run");void prog.offsetWidth;
    if(!auto||reduce||!visible||paused){prog.style.width="0";return}
    prog.style.setProperty("--d",STEP+"ms");prog.classList.add("run");
    timer=setTimeout(function(){go((cur+1)%DATA.length,true)},STEP);
  }
  function stop(){auto=false;clearTimeout(timer);prog.classList.remove("run");prog.style.width="0"}
  nodes.forEach(function(n,i){
    n.onclick=function(){stop();go(i,true)};
    n.onkeydown=function(e){
      var j=null;
      if(e.key==="ArrowRight"||e.key==="ArrowDown")j=(i+1)%nodes.length;
      else if(e.key==="ArrowLeft"||e.key==="ArrowUp")j=(i-1+nodes.length)%nodes.length;
      else if(e.key==="Home")j=0;else if(e.key==="End")j=nodes.length-1;
      if(j!==null){e.preventDefault();stop();nodes[j].focus();go(j,true)}
    };
  });
  host.addEventListener("mouseenter",function(){paused=true;clearTimeout(timer);prog.classList.remove("run");prog.style.width="0"});
  host.addEventListener("mouseleave",function(){paused=false;run()});
  go(0,false);
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(es){es.forEach(function(e){var v=e.isIntersecting&&!!e.target.offsetParent;if(v!==visible){visible=v;if(v&&auto&&cur===0&&!reduce){go(0,true)}else run()}})},{threshold:.35}).observe(host);
  }
  window.__hw={go:go,stop:stop,get cur(){return cur}};
})();

/* ---------- menu ---------- */
(function(){
  var tabs=[].slice.call(document.querySelectorAll(".pmenu [role=tab]")),ind=document.querySelector(".menu-ind"),menu=document.querySelector(".pmenu");
  var names={ads:1,cold:1,websites:1,platforms:1};
  function pos(){var a=document.querySelector('.pmenu [aria-selected="true"]');if(!a||!ind)return;ind.style.width=a.offsetWidth+"px";ind.style.transform="translateX("+a.offsetLeft+"px)"}
  function show(k,o){
    o=o||{};
    tabs.forEach(function(t){var on=t.dataset.t===k;t.setAttribute("aria-selected",on?"true":"false");t.tabIndex=on?0:-1;var p=document.getElementById("p-"+t.dataset.t);if(p)p.hidden=!on});
    document.body.dataset.tab=k;pos();
    var mi=menu.querySelector(".menu-in"),act=document.querySelector('.pmenu [aria-selected="true"]');
    if(mi&&act&&mi.scrollWidth>mi.clientWidth+2&&mi.scrollTo)mi.scrollTo({left:act.offsetLeft-(mi.clientWidth-act.offsetWidth)/2,behavior:"smooth"});
    if(!o.silent){try{history.replaceState(null,"","#"+k)}catch(e){}}
    if(o.scroll&&menu.getBoundingClientRect().top<=14){var p=document.getElementById("p-"+k);if(p&&p.scrollIntoView)p.scrollIntoView({behavior:"smooth",block:"start"})}
  }
  tabs.forEach(function(t,i){
    t.onclick=function(){show(t.dataset.t,{scroll:true})};
    t.onkeydown=function(e){
      var j=null;
      if(e.key==="ArrowRight"||e.key==="ArrowDown")j=(i+1)%tabs.length;
      else if(e.key==="ArrowLeft"||e.key==="ArrowUp")j=(i-1+tabs.length)%tabs.length;
      else if(e.key==="Home")j=0;else if(e.key==="End")j=tabs.length-1;
      if(j!==null){e.preventDefault();tabs[j].focus();show(tabs[j].dataset.t,{scroll:false})}
    };
  });
  function fromHash(){var h=(location.hash||"").replace("#","").split("&")[0];return names[h]?h:"ads"}
  show(fromHash(),{silent:true});
  window.addEventListener("hashchange",function(){show(fromHash(),{silent:true})});
  window.__menu={pos:pos,show:show,tabs:tabs};
  window.addEventListener("resize",pos);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pos);
  setTimeout(pos,150);
})();

/* ---------- text editor ---------- */
var ED={on:false,saved:{},pend:{},gone:{},gp:{},sel:null,ref:null,canSave:false};
(function(){
  var ROOTS=".hero,.pmenu,.ce,.cb,.trust,.h2,.pfaq,.end";
  var SKIP="#unit,#dock,.px,.ce-plan .p,.ce-amt,.ce-s,#ce-pn,.edbar,script,style,svg";
  var REM=".blk,.ce-eyebrow,.ce-sub,.ce-fine,.ce-note,.ce-why,.ce-why>div,.ce-steps>li,.ce-inc,.ce-col li,.ce-cta,.ws-chips li,.pfaq,.ws-host,.ws-mo,.mo-card li,.cmp-r:not(.cmp-h),.bp-do>li,.bp-inc>div,.trust,.tc,.tbar,.pfaq details,.end,.pmenu [role=tab]";
  var KO={},busy=false,obs=null,tm=null,armed=false,remSeen={};
  function hash(s){var x=5381;for(var i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return (x>>>0).toString(36)}
  function roots(){return [].slice.call(document.querySelectorAll(ROOTS))}
  function wrap(){
    roots().forEach(function(r){
      [].slice.call(r.querySelectorAll("*")).forEach(function(el){
        if(!el.childElementCount||el.closest(SKIP))return;
        [].slice.call(el.childNodes).forEach(function(n){
          if(n.nodeType===3&&n.nodeValue.trim()){var s=document.createElement("span");s.className="ew";n.parentNode.replaceChild(s,n);s.appendChild(n)}
        });
      });
    });
  }
  function mark(el){
    if(el.hasAttribute("data-ed"))return;
    el.setAttribute("data-ed","");
    try{el.contentEditable="plaintext-only"}catch(e){}
    if(el.contentEditable!=="plaintext-only")el.contentEditable="true";
    el.spellcheck=true;
  }
  function unmark(){[].slice.call(document.querySelectorAll("[data-ed]")).forEach(function(el){el.removeAttribute("data-ed");el.removeAttribute("contenteditable");el.classList.remove("dirty")})}
  function process(){
    if(busy)return;busy=true;if(obs)obs.disconnect();
    wrap();
    roots().forEach(function(r){
      [].slice.call(r.querySelectorAll(REM)).forEach(function(el){
        if(el.dataset.rk)return;
        var t=el.textContent.trim().replace(/\s+/g," ").slice(0,100),h="r"+hash(el.tagName+t);
        remSeen[h]=(remSeen[h]||0)+1;el.dataset.rk=h+"."+remSeen[h];
      });
    });
    var seen={};
    roots().forEach(function(r){
      [].slice.call(r.querySelectorAll("*")).forEach(function(el){
        if(el.childElementCount||el.closest(SKIP)||!el.textContent.trim())return;
        var o=el.dataset.o;if(o==null){o=el.textContent;el.dataset.o=o}
        var h=hash(o);seen[h]=(seen[h]||0)+1;var key=h+"."+seen[h];
        el.dataset.k=key;KO[key]=o;
        var v=(key in ED.pend)?ED.pend[key]:ED.saved[key];
        if(v!=null&&el.textContent!==v)el.textContent=v;
        if(ED.on){mark(el);el.classList.toggle("dirty",key in ED.pend&&ED.pend[key]!==o)}
      });
    });
    applyGone();
    watch();busy=false;
  }
  function isGone(k){return (k in ED.gp)?ED.gp[k]:!!ED.gone[k]}
  function applyGone(){
    [].slice.call(document.querySelectorAll("[data-rk]")).forEach(function(el){
      var g=isGone(el.dataset.rk);
      el.classList.toggle("rg-gone",g&&!ED.on);el.classList.toggle("rg-ghost",g&&ED.on);
      if(el.getAttribute("role")==="tab"){var p=document.getElementById("p-"+el.dataset.t);if(p){p.classList.toggle("rg-gone",g&&!ED.on)}}
    });
    if(window.__menu){
      var m=window.__menu,cur=document.querySelector('.pmenu [aria-selected="true"]');
      if(cur&&cur.classList.contains("rg-gone")){var f=m.tabs.filter(function(t){return !t.classList.contains("rg-gone")})[0];if(f)m.show(f.dataset.t,{silent:true})}
      m.pos();
    }
  }
  function watch(){
    if(!window.MutationObserver)return;
    if(!obs)obs=new MutationObserver(function(){if(busy)return;clearTimeout(tm);tm=setTimeout(process,40)});
    roots().forEach(function(r){obs.observe(r,{childList:true,subtree:true})});
  }
  function dirtyCount(){var n=0;for(var k in ED.pend)if(ED.pend[k]!==KO[k])n++;for(var g in ED.gp)if(ED.gp[g]!==!!ED.gone[g])n++;return n}
  var bar=$("edbar"),msg=$("edmsg"),bs=$("edsave"),bd=$("eddisc"),br=$("edreset"),bx=$("edexit");
  var confirmReset=false,confirmExit=false;
  function ui(){
    var n=dirtyCount();
    $("edn").textContent=n?(n+" unsaved change"+(n>1?"s":"")):"No changes yet";
    bs.disabled=!n||!ED.canSave;bd.disabled=!n;
    $("edrm").disabled=!ED.sel;$("edup").disabled=!(ED.sel&&parentOf(ED.sel));
    if(ED.sel)$("edrm").textContent=isGone(ED.sel.dataset.rk)?"Restore":"Remove";
    bx.textContent=confirmExit?"Leave without saving?":"Exit";
    br.textContent=confirmReset?"Really reset all?":"Reset all";
    br.style.display=ED.canSave?"":"none";
  }
  function say(t){msg.textContent=t||""}
  function enter(){
    if(ED.on)return;ED.on=true;EDON=true;document.body.classList.add("ed-on");bar.hidden=false;
    say(ED.canSave?"":"Preview only. Saving works once the page is published.");
    process();applyGone();ui();
  }
  function exit(){
    ED.on=false;EDON=false;document.body.classList.remove("ed-on");bar.hidden=true;unmark();if(ED.sel){ED.sel.classList.remove("rg-sel");ED.sel=null}rb.hidden=true;applyGone();confirmExit=false;confirmReset=false;
  }
  function revert(){
    ED.pend={};ED.gp={};
    [].slice.call(document.querySelectorAll("[data-k]")).forEach(function(el){
      var k=el.dataset.k,v=(k in ED.saved)?ED.saved[k]:el.dataset.o;
      if(el.textContent!==v)el.textContent=v;el.classList.remove("dirty");
    });
    applyGone();
  }
  function merged(){
    var m={};
    for(var k in ED.saved)m[k]=ED.saved[k];
    for(var k2 in ED.pend)m[k2]=ED.pend[k2];
    for(var k3 in m)if(KO[k3]!=null&&m[k3]===KO[k3])delete m[k3];
    return m;
  }
  function goneMerged(){var g={};for(var k in ED.gone)g[k]=true;for(var k2 in ED.gp){if(ED.gp[k2])g[k2]=true;else delete g[k2]}return g}
  async function save(map,gone){
    if(!ED.ref){say("Saving needs the published page and edit access. Use Copy changes to send me your edits.");return false}
    try{await ED.ref.set({map:map,gone:gone||{},updated:Date.now()});return true}catch(e){say("Could not save. You need edit access to this page.");return false}
  }
  document.addEventListener("input",function(e){
    if(!ED.on)return;
    var el=e.target.closest&&e.target.closest("[data-ed]");
    if(!el||!el.dataset.k)return;
    ED.pend[el.dataset.k]=el.textContent;
    el.classList.toggle("dirty",el.textContent!==KO[el.dataset.k]);
    confirmExit=false;ui();
  },true);
  document.addEventListener("keydown",function(e){
    if(!ED.on)return;
    var el=e.target.closest&&e.target.closest("[data-ed]");
    if(!el)return;
    if(e.key==="Enter"){e.preventDefault();el.blur()}
    else if(e.key===" "&&el.closest("button,a")){e.preventDefault();document.execCommand("insertText",false," ")}
  },true);
  $("edcopy").onclick=function(){
    var out={text:{},removed:[]};
    var m=merged(),gm=goneMerged();
    Object.keys(m).forEach(function(k){out.text[k]={was:KO[k]||"",now:m[k]}});
    Object.keys(gm).forEach(function(k){var el=document.querySelector('[data-rk="'+k+'"]');out.removed.push(el?el.textContent.trim().replace(/\s+/g," ").slice(0,80):k)});
    var t=JSON.stringify(out,null,2);
    function done(ok){say(ok?"Copied. Paste it into the chat and I will apply it.":"Could not copy. Select and copy manually.")}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)});else done(false);
  };
  bs.onclick=async function(){
    var m=merged(),gm=goneMerged();say("Saving…");
    if(await save(m,gm)){ED.saved=m;ED.gone=gm;ED.gp={};ED.pend={};[].slice.call(document.querySelectorAll(".dirty")).forEach(function(x){x.classList.remove("dirty")});say("Saved. Everyone sees the new text.")}
    ui();
  };
  bd.onclick=function(){revert();say("Changes discarded.");ui()};
  br.onclick=async function(){
    if(!confirmReset){confirmReset=true;ui();setTimeout(function(){confirmReset=false;ui()},4000);return}
    confirmReset=false;revert();ED.pend={};
    if(await save({},{})){ED.saved={};ED.gone={};revert();say("Everything reset to the original.")}
    ui();
  };
  bx.onclick=function(){
    if(dirtyCount()&&!confirmExit){confirmExit=true;ui();setTimeout(function(){confirmExit=false;ui()},4000);return}
    if(dirtyCount())revert();exit();
  };
  var rb=$("rmbtn");
  function parentOf(el){var p=el.parentElement;return p?p.closest(REM):null}
  function place(){
    if(!ED.on||!ED.sel||!document.body.contains(ED.sel)){rb.hidden=true;return}
    var r=ED.sel.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight||r.width===0){rb.hidden=true;return}
    rb.hidden=false;var g=isGone(ED.sel.dataset.rk);rb.textContent=g?"\u21ba Restore":"\u2715 Remove";rb.classList.toggle("rs",g);
    var w=rb.offsetWidth||88;
    rb.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w-8))+"px";
    rb.style.top=Math.max(12,Math.min(innerHeight-120,r.top+8))+"px";
  }
  function setSel(el){
    if(ED.sel===el){place();return}
    if(ED.sel)ED.sel.classList.remove("rg-sel");
    ED.sel=el;if(el)el.classList.add("rg-sel");place();ui();
  }
  function toggleSel(){
    if(!ED.sel)return;var k=ED.sel.dataset.rk,g=!isGone(k);
    if(g===!!ED.gone[k])delete ED.gp[k];else ED.gp[k]=g;
    applyGone();place();confirmExit=false;ui();
  }
  rb.onclick=toggleSel;$("edrm").onclick=toggleSel;
  $("edup").onclick=function(){var p=ED.sel&&parentOf(ED.sel);if(p)setSel(p)};
  document.addEventListener("mouseover",function(e){
    if(!ED.on||e.target.closest("#rmbtn,#edbar"))return;
    var t=e.target.closest&&e.target.closest(REM);if(t)setSel(t);
  });
  document.addEventListener("focusin",function(e){
    if(!ED.on||e.target.closest("#edbar,#rmbtn"))return;
    var t=e.target.closest&&e.target.closest(REM);if(t)setSel(t);
  });
  window.addEventListener("scroll",place,true);window.addEventListener("resize",place);
  var ne=document.querySelector(".navedit");
  if(ne)ne.onclick=enter;
  function showEntry(){if(ne)ne.classList.add("show");var f=$("edfab");f.classList.add("show");f.onclick=enter}
  if(!(window.claude&&claude.use)||/(^|[#&])edit(&|$)/.test(location.hash))showEntry();
  /* capabilities, when published */
  (async function(){
    try{
      if(!(window.claude&&claude.use))return;
      var u=await claude.use("user");
      if(u&&u.canEdit&&u.canEdit()){showEntry();ED.canSave=true}
      var db=await claude.use("db");
      if(db){
        ED.ref=db.doc("content/overrides");
        var apply=function(s){var d=s&&(typeof s.data==="function"?s.data():s.data);ED.saved=(d&&d.map)||{};ED.gone=(d&&d.gone)||{};process();ui()};
        if(ED.ref.onSnapshot)ED.ref.onSnapshot(apply,function(){});
        else apply(await ED.ref.get());
      }
    }catch(e){}
  })();
  process();
  window.__RG={ED:ED,process:process,enter:enter,exit:exit,KO:KO,dirty:dirtyCount};
})();

/* build process reveal */
(function(){
  var el=document.querySelector(".pr-steps");if(!el)return;
  [].forEach.call(el.children,function(li,i){li.style.setProperty("--k",i)});
  el.classList.add("rv");
  if(!("IntersectionObserver" in window)){el.classList.add("in");return}
  new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting&&e.target.offsetParent){e.target.classList.add("in");o.disconnect()}})},{threshold:.3}).observe(el);
})();

/* ---------- scroll-driven build process ---------- */
(function(){
  var track=$("bwtrack"),stage=$("bwstage");if(!track)return;
  var N=6,cur=-1;
  var STEPS=[
    {t:"Kickoff",d:"We meet, talk through your goals and learn who your customers are.",we:["Meet with you on a call","Learn your goals and your customers"],you:["Share what you want the site to do","Send your core text and photos"],pay:"50% to start"},
    {t:"Agree the page list",d:"We decide together which pages your site needs. Nothing is designed until the list is agreed.",we:["Suggest the pages your site needs","Agree the final page list with you"],you:["Approve the page list before work begins"]},
    {t:"Design, part 1: first designs",d:"We design your pages. With Brand + Website, we create your new visual identity and design system first.",we:["Design your pages","Create your new visual identity, if you chose Brand + Website"],you:["Review the first designs"]},
    {t:"Design, part 2: refine",d:"You tell us what to change and we refine the designs. Two revision rounds are included.",we:["Refine the designs from your feedback"],you:["Tell us what to change","Approve the final designs"]},
    {t:"Build",d:"We turn the approved designs into your working website, on the platform that suits your project.",we:["Build your approved pages","Set up forms, tracking and other features in your package"],you:["Review the finished site"]},
    {t:"Launch",d:"Your site goes live and you own it. Optional hosting and monitoring keeps it running.",we:["Launch your website","Hand the site over to you"],you:["Pay the second 50%","Start using your new site"],pay:"50% at launch"}
  ];
  var nodes=[].slice.call(document.querySelectorAll(".bw-n")),card=$("bwcard"),fill=$("bwfill"),num=$("bwnum"),hint=$("bwhint"),tm=$("bwtime");
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce)track.classList.add("static");
  function setTime(){var p=window.__wsPick;tm.textContent=p?("Typical timeline for "+p.n+": "+p.tl):""}
  document.addEventListener("wspick",setTime);setTime();
  function show(i,anim){
    cur=i;var d=STEPS[i];
    nodes.forEach(function(n,j){n.classList.toggle("on",j===i);n.classList.toggle("done",j<i);n.setAttribute("aria-current",j===i?"step":"false")});
    num.textContent="0"+(i+1);
    card.className="bw-card"+(anim?" sw":"");
    card.innerHTML='<span class="bw-big" aria-hidden="true">'+(i+1)+'</span>'
      +'<div class="bwc-top"><span class="bwc-tag">Step '+(i+1)+' of '+N+'</span>'+(d.pay?'<em class="pay">'+d.pay+'</em>':'')+'</div>'
      +'<h4>'+d.t+'</h4><p class="bwc-t">'+d.d+'</p>'
      +'<div class="bwc-cols"><div><small>What we do</small><ul>'+d.we.map(function(x,k){return '<li style="--i:'+k+'">'+x+'</li>'}).join("")+'</ul></div>'
      +'<div><small>What you do</small><ul>'+d.you.map(function(x,k){return '<li style="--i:'+(k+2)+'">'+x+'</li>'}).join("")+'</ul></div></div>';
  }
  var tick=false;
  function geom(){
    var r=track.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top)||90,total=r.height-stage.offsetHeight;
    return {r:r,top:top,total:total};
  }
  function update(){
    tick=false;
    if(!track.offsetParent||track.classList.contains("static"))return;
    var g=geom(),p=g.total>0?Math.max(0,Math.min(1,(g.top-g.r.top)/g.total)):0;
    fill.style.transform=(window.innerWidth<=860?"scale("+p.toFixed(4)+",1)":"scale(1,"+p.toFixed(4)+")");
    track.style.setProperty("--p",p);
    var i=Math.min(N-1,Math.floor(p*N));
    if(i!==cur)show(i,true);
    hint.classList.toggle("gone",p>.04);
  }
  function req(){if(!tick){tick=true;requestAnimationFrame(update)}}
  window.addEventListener("scroll",req,{passive:true});window.addEventListener("resize",req);
  nodes.forEach(function(n,i){
    n.onclick=function(){
      if(track.classList.contains("static")){show(i,true);fill.style.transform=(window.innerWidth<=860?"scale("+(i/(N-1))+",1)":"scale(1,"+(i/(N-1))+")");return}
      var g=geom(),y=window.scrollY+g.r.top-g.top+((i+.5)/N)*g.total;
      window.scrollTo({top:y,behavior:"smooth"});
    };
  });
  show(0,false);update();
  setTimeout(update,200);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(update);
  window.__bw={show:show,update:update,get cur(){return cur}};
})();
(function(){
  [].slice.call(document.querySelectorAll(".phx .px-go")).forEach(function(a){
    a.addEventListener("click",function(){setTimeout(function(){var m=document.querySelector("nav.pmenu");if(m)m.scrollIntoView({behavior:"smooth",block:"start"})},0)});
  });
})();
(function(){
  /* FAQ: one answer open at a time, like the contact page */
  [].slice.call(document.querySelectorAll("#wrap .pfaq")).forEach(function(g){
    g.addEventListener("toggle",function(e){var d=e.target;if(d.tagName!=="DETAILS"||!d.open)return;
      [].slice.call(g.querySelectorAll("details[open]")).forEach(function(o){if(o!==d)o.open=false})},true);
  });
  /* reveal on scroll */
  if((window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||!("IntersectionObserver" in window))return;
  var SEL="#wrap>.pmenu,.unit,.trust .tc,.ce-eyebrow,.ce>h2,.ce-sub,.ce-unit,.ce-why,.ws-chips,.hm2,.ws-mo,.blk,.ce-cta,.pnl>.h2,.pfaq details,.end>h2,.end>p,.end>.acts";
  var io=new IntersectionObserver(function(es){var n=0;es.forEach(function(x){
    if(!x.isIntersecting)return;io.unobserve(x.target);
    if(x.boundingClientRect.top<0)return;
    var t=x.target;t.style.setProperty("--rd",Math.min(n++,6)*70+"ms");t.classList.add("prv");
    t.addEventListener("animationend",function f(ev){if(ev.target!==t||ev.animationName!=="prv")return;t.classList.remove("prv");t.style.removeProperty("--rd");t.removeEventListener("animationend",f)});
  })},{rootMargin:"0px 0px 60px 0px"});
  [].slice.call(document.querySelectorAll(SEL)).forEach(function(el){io.observe(el)});
})();

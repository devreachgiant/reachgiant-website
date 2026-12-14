{
/* split hero headline into masked words/letters (screen readers read the h1 label); words keep .w so they never break mid-word */
/* inside the admin panel's page preview the heading stays whole, so its text can be edited */
const inAdmin=(()=>{try{return !!(window.frameElement&&window.frameElement.hasAttribute('data-fr'))}catch(e){return false}})();
const h=document.getElementById('h1');if(h&&!inAdmin){h.setAttribute('aria-label',[...h.children].map(l=>l.textContent).join(' '));
let n=0;
[...h.children].forEach((line,li)=>{const txt=line.textContent;line.setAttribute('aria-hidden','true');
  line.innerHTML=txt.split(' ').map(w=>'<span class="w">'+[...w].map(c=>`<span class="ch" style="--i:${n++};--d:${li*120}ms"><span>${c}</span></span>`).join('')+'</span>').join(' ');});
}
}

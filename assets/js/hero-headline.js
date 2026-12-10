{
/* split hero headline into masked words/letters (screen readers read the h1 label); words keep .w so they never break mid-word */
const h=document.getElementById('h1');h.setAttribute('aria-label',[...h.children].map(l=>l.textContent).join(' '));
let n=0;
[...h.children].forEach((line,li)=>{const txt=line.textContent;line.setAttribute('aria-hidden','true');
  line.innerHTML=txt.split(' ').map(w=>'<span class="w">'+[...w].map(c=>`<span class="ch" style="--i:${n++};--d:${li*120}ms"><span>${c}</span></span>`).join('')+'</span>').join(' ');});
}

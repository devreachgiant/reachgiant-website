/* ===== Edit text: page editors can change any text in place; saved for everyone viewing this page ===== */
{
const ALLOWED=new Set(['P','H2','H3','LI','SMALL','SPAN','B','CITE','BLOCKQUOTE','SUMMARY','DT','DD','EM']);
const roots=[document.querySelector('.hero .copy'),document.getElementById('main'),document.querySelector('.site-foot')].filter(Boolean);
const els=[];
const pureText=el=>el.childNodes.length&&[...el.childNodes].every(n=>n.nodeType===3)&&el.textContent.trim().length>1;
roots.forEach(r=>r.querySelectorAll('*').forEach(el=>{if(ALLOWED.has(el.tagName)&&pureText(el)&&!el.closest('[aria-hidden="true"],.marq,.ch,#h1'))els.push(el);}));
const keyOf=el=>{const s=el.closest('section[id],section[class],.hero,footer');const base=(s&&(s.id||(s.classList[0])))||'page';return base;};
const counts={};els.forEach(el=>{const b=keyOf(el).replace(/[^a-z0-9]/gi,'');counts[b]=(counts[b]||0)+1;el.dataset.ek=b+'-'+counts[b];el.dataset.orig=el.textContent;});
const byKey=Object.fromEntries(els.map(e=>[e.dataset.ek,e]));

/* UI */
const css=document.createElement('style');css.textContent=`
.ed-toggle{position:fixed;left:20px;bottom:20px;z-index:95;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:999px;border:1px solid #2A2826;background:#1A1917;color:#fff;font:600 14px/1 var(--font-body);cursor:pointer;box-shadow:0 12px 24px -12px rgba(0,0,0,.5);transition:background .16s}
.ed-toggle:hover{background:#2A2826}.ed-toggle svg{width:16px;height:16px}
.ed-bar{position:fixed;left:50%;top:14px;transform:translate(-50%,-140%);z-index:96;display:flex;align-items:center;gap:14px;padding:8px 8px 8px 18px;border-radius:999px;background:#fff;color:#0F0E0C;box-shadow:0 28px 56px -20px rgba(15,14,12,.45);font:500 14px/1.3 var(--font-body);transition:transform .4s cubic-bezier(.2,.75,.2,1);max-width:calc(100vw - 28px)}
.ed-bar.on{transform:translate(-50%,0)}
.ed-bar b{font-weight:600}.ed-bar .st{color:#55534E;white-space:nowrap}
.ed-bar button{height:40px;padding:0 16px;border-radius:999px;border:0;font:600 14px/1 var(--font-body);cursor:pointer}
.ed-bar .undo{background:#F3F1EC;color:#0F0E0C}.ed-bar .undo:disabled{opacity:.4;cursor:default}
.ed-bar .done{background:#D91F0F;color:#fff}.ed-bar .done:hover{background:#B0180B}
body.editing [data-ek]{outline:1px dashed rgba(217,31,15,.55);outline-offset:3px;border-radius:4px;cursor:text}
body.editing [data-ek]:hover{outline-style:solid}
body.editing [data-ek]:focus{outline:2px solid #EF3B2A;background:rgba(217,31,15,.08)}
body.editing [data-ek].saved{animation:edsaved 1.2s ease}
@keyframes edsaved{0%{background:rgba(29,94,43,.35)}100%{background:transparent}}
body.editing .ed-toggle{display:none}
@media (max-width:640px){.ed-bar .msg{display:none}}`;document.head.appendChild(css);
const tog=document.createElement('button');tog.className='ed-toggle';tog.type='button';tog.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>Edit text';
const bar=document.createElement('div');bar.className='ed-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Text editing');
bar.innerHTML='<span class="msg"><b>Editing text.</b> Click any outlined text to change it.</span><span class="st" aria-live="polite"></span><button class="undo" type="button" disabled>Undo</button><button class="done" type="button">Done</button>';
document.body.append(tog,bar);
const st=bar.querySelector('.st'),undoB=bar.querySelector('.undo');
let db=null,ready=false;const saved={};const history=[];
/* Local fallback: outside Claude there is no shared database, so edits are kept in this browser (localStorage) */
const localDb=()=>{const KEY='rg-copy-edits',read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}},write=o=>localStorage.setItem(KEY,JSON.stringify(o));
  return {collection:()=>({onSnapshot:cb=>cb({docs:Object.entries(read()).map(([id,v])=>({id,data:()=>v}))})}),
    doc:p=>{const id=p.split('/')[1];return {set:async v=>{const o=read();o[id]=v;write(o);},delete:async()=>{const o=read();delete o[id];write(o);}};}};};
(async()=>{try{if(window.claude&&claude.use)db=await claude.use('db');}catch(e){}
  if(!db){try{localStorage.setItem('rg-test','1');localStorage.removeItem('rg-test');db=localDb();}catch(e){}}
  if(!db){st.textContent='Not saved in this view';return;}
  const t=setTimeout(()=>{if(!ready)st.textContent='Couldn’t load saved text';},10000);
  try{db.collection('copy').onSnapshot(snap=>{ready=true;clearTimeout(t);snap.docs.forEach(d=>{const v=d.data();const el=byKey[d.id];if(!el||!v||typeof v.text!=='string')return;
      if(v.from===el.dataset.orig){saved[d.id]=v.text;if(document.activeElement!==el)el.textContent=v.text;}});},()=>{clearTimeout(t);st.textContent='Couldn’t load saved text';});}catch(e){}
})();
const current=el=>saved[el.dataset.ek]!=null?saved[el.dataset.ek]:el.dataset.orig;
async function save(el,text,record=true){const k=el.dataset.ek,prev=current(el);if(text===prev)return;
  if(record){history.push([el,prev]);undoB.disabled=false;}
  if(!db){st.textContent='Not saved in this view';return;}
  st.textContent='Saving…';
  try{if(text===el.dataset.orig){await db.doc('copy/'+k).delete();delete saved[k];}else{await db.doc('copy/'+k).set({from:el.dataset.orig,text});saved[k]=text;}
    st.textContent='Saved';el.classList.remove('saved');void el.offsetWidth;el.classList.add('saved');}
  catch(e){st.textContent='Couldn’t save. Only editors of this page can change text.';el.textContent=prev;}}
function setMode(on){document.body.classList.toggle('editing',on);bar.classList.toggle('on',on);
  els.forEach(el=>{if(on){el.setAttribute('contenteditable','plaintext-only');if(el.contentEditable!=='plaintext-only')el.setAttribute('contenteditable','true');el.spellcheck=true;}else{el.removeAttribute('contenteditable');}});
  if(on){st.textContent=db?'':'Not saved in this view';tog.setAttribute('aria-expanded','true');}else{tog.setAttribute('aria-expanded','false');tog.focus();}}
tog.addEventListener('click',()=>setMode(true));
bar.querySelector('.done').addEventListener('click',()=>{if(document.activeElement&&document.activeElement.dataset.ek)document.activeElement.blur();setMode(false);});
undoB.addEventListener('click',()=>{const last=history.pop();if(!last)return;const [el,prev]=last;el.textContent=prev;save(el,prev,false);undoB.disabled=!history.length;});
els.forEach(el=>{
  el.addEventListener('focus',()=>{el.dataset.before=el.textContent;});
  el.addEventListener('keydown',e=>{if(!document.body.classList.contains('editing'))return;if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();el.blur();}if(e.key==='Escape'){el.textContent=el.dataset.before;el.blur();}});
  el.addEventListener('blur',()=>{if(!document.body.classList.contains('editing'))return;const t=el.textContent.replace(/\s+/g,' ').trim();if(!t){el.textContent=el.dataset.before;return;}el.textContent=t;save(el,t);});
});
/* while editing, links and toggles don't fire */
document.addEventListener('click',e=>{if(!document.body.classList.contains('editing'))return;const a=e.target.closest('a,summary');if(a&&!e.target.closest('.ed-bar')){e.preventDefault();}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('editing')&&!(document.activeElement&&document.activeElement.dataset.ek))setMode(false);});
}

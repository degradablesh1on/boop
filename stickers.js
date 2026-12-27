(function stickers(){
const CAM='button[aria-label="Send a photo or video"]';
if(typeof messages!=='function'||!document.querySelector('#sf>'+CAM)||!document.querySelector('#room form>'+CAM))return setTimeout(stickers,100);
const KEY='e2pjSEhGgJfJ8QCpwVJWUYDVquoyUOvL';
let room=null;
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};
document.head.append(el('style',`#sf>${CAM},#room form>${CAM}{display:none}`));

// boop's own doodles
const face=(eyes,mouth)=>`<g fill="#161616">${eyes}</g><g fill="none" stroke="#161616" stroke-width="4" stroke-linecap="round">${mouth}</g>`;
const dots='<circle cx="47" cy="55" r="5"/><circle cx="73" cy="55" r="5"/>';
const blob=fill=>`<path d="M60 14C92 12 108 40 104 66 101 92 82 104 58 102 30 101 14 86 16 60 18 34 34 16 60 14Z" fill="${fill}" stroke="#161616" stroke-width="4"/>`;
const word=t=>`<text x="60" y="117" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="700" fill="#161616" stroke="#fff" stroke-width="5" paint-order="stroke">${t}</text>`;
const art={
 'boop':blob('#fff')+face(dots,'<path d="M50 70q10 10 20 0"/><path d="M100 14l9-9M106 26l11-4M88 9l2-9"/>')+word('boop!'),
 'love':'<path d="M60 100C-6 58 24 2 60 34 96 2 126 58 60 100Z" fill="#ffb3cb" stroke="#161616" stroke-width="4"/>'+face(dots,'<path d="M52 68q8 8 16 0"/>')+word('luv u'),
 'cry':blob('#bfe0ff')+face('<path d="M43 62q4 20-3 28-7-8 3-28M77 62q-4 20 3 28 7-8-3-28" fill="#4a90e2"/>','<path d="M38 55l16-4M66 51l16 4M50 80q10-10 20 0"/>')+word('nooo'),
 'sleepy':blob('#e4dcff')+face('','<path d="M40 55q7 6 14 0M66 55q7 6 14 0"/><circle cx="60" cy="75" r="6"/><path d="M92 8h14L92 22h14"/>')+word('gn'),
 'star':'<path d="M60 6l15 33 36 4-27 24 8 35-32-18-32 18 8-35L9 43l36-4Z" fill="#ffe27a" stroke="#161616" stroke-width="4" stroke-linejoin="round"/>'+face(dots,'<path d="M50 68q10 9 20 0"/>')+word('slay'),
 'hi':blob('#c9f2d2')+face(dots,'<path d="M48 68q12 18 24 0Z"/><path d="M108 40q9 6 6 18M104 24q14 6 14 16"/>')+word('haii')};
const src=n=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 122">${art[n]}</svg>`);
const fromGiphy=u=>{try{const x=new URL(u);return x.protocol==='https:'&&x.hostname.endsWith('.giphy.com')}catch{return false}};

async function send(kind,extra){const table=kind==='dm'?'messages':'room_messages';
 const to=kind==='dm'?peer&&{to_id:peer.id}:room&&{room_id:room};if(!to)return;
 const r=await sb.from(table).insert({...to,...extra});if(r.error)alert('Not sent: '+r.error.message);else if(kind==='dm')messages();else dispatchEvent(new Event('hashchange'))}
const close=()=>document.getElementById('stk')?.remove();

// open the hidden file picker for just photos or just videos
function choose(cam,accept){const click=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){this.accept=accept;click.call(this)};try{cam.click()}finally{HTMLInputElement.prototype.click=click}}
// the + menu: photo, video, then stickers
function menu(kind,cam){close();const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='stk';o.onclick=e=>{if(e.target===o)close()};
 const s=el('div','','width:100%;max-width:400px;max-height:70%;overflow-y:auto;display:flex;flex-direction:column;gap:10px;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:16px');
 const up=el('div','','display:flex;gap:10px');const pick=(label,accept)=>{const b=btn(label,()=>{choose(cam,accept);close()});b.style.flex='1';up.append(b)};
 pick('\ud83d\uddbc\ufe0f Photo','image/*');pick('\ud83c\udfac Video','video/mp4,video/webm,video/quicktime');
 const grid=el('div','','display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:#fff;border-radius:20px;padding:10px');
 for(const n in art){const b=el('button','','border:0;background:none;padding:0');b.type='button';const i=el('img','','width:100%');i.src=src(n);i.alt=n+' sticker';b.append(i);b.onclick=()=>{close();send(kind,{body:'\ud83c\udf80 Sticker: '+n})};grid.append(b)}
 s.append(up,el('b','Stickers'),grid);o.append(s);document.body.append(o)}

// GIF strip above the message box, searching as you type while GIF is on
const cache={};const strips=[];
function gifs(kind,form,input){const wrap=el('div'),row=el('div','','display:flex;gap:6px;overflow-x:auto;height:96px;align-items:center');wrap.hidden=true;
 wrap.append(row,el('small','Powered by GIPHY','margin:0;color:var(--mute)'));form.before(wrap);let timer=null,on=false,wanted='';
 const toggle=btn('GIF',()=>set(!on));toggle.type='button';toggle.onpointerdown=e=>e.preventDefault();
 function set(v){on=v;wrap.hidden=!v;toggle.style.background=v?'var(--ink)':'var(--soft)';toggle.style.color=v?'var(--bg)':'var(--ink)';if(v)load(input.value.trim())}
 async function load(term){wanted=term;if(!cache[term]){row.textContent='Searching\u2026';try{const res=await fetch(`https://api.giphy.com/v1/gifs/${term?'search':'trending'}?api_key=${KEY}&limit=15&rating=g${term?'&q='+encodeURIComponent(term.slice(0,50)):''}`);if(!res.ok)throw new Error(res.status===429?'GIF limit reached, try later':'GIFs didn\u2019t load');cache[term]=(await res.json()).data}catch(e){row.textContent=e.message;return}}
  if(wanted!==term)return;row.textContent=cache[term].length?'':'No GIFs found';row.scrollLeft=0;
  cache[term].forEach(x=>{const i=el('img','','height:90px;border-radius:12px;cursor:pointer;flex:none');i.src=x.images.fixed_height.url;i.alt=x.title||'GIF';i.onclick=()=>{input.value='';set(false);send(kind,{body:'\ud83c\udf9e\ufe0f GIF',gif:x.images.fixed_height.url})};row.append(i)})}
 input.addEventListener('input',()=>{if(!on)return;clearTimeout(timer);timer=setTimeout(()=>load(input.value.trim()),700)});
 form.addEventListener('submit',()=>set(false));strips.push(()=>set(false));return toggle}
addEventListener('hashchange',()=>{if(location.hash!=='#dm'&&location.hash!=='#room'){close();strips.forEach(f=>f())}});

for(const [kind,form] of [['dm',g('sf')],['room',g('room').querySelector('form')]]){const cam=form.querySelector(':scope>'+CAM),input=form.querySelector('input:not([type=file])');
 const plus=btn('\uff0b',()=>menu(kind,cam));plus.type='button';plus.setAttribute('aria-label','Add photo, video or sticker');plus.onpointerdown=e=>e.preventDefault();
 new MutationObserver(()=>plus.textContent=cam.textContent==='\u2026'?'\u2026':'\uff0b').observe(cam,{childList:true});
 form.prepend(plus,gifs(kind,form,input))}

// draw sticker and GIF messages as pictures
function picture(box,b,url,alt,width){const i=el('img','',`display:block;width:${width}px;max-width:100%;border-radius:16px;pointer-events:none`);const keep=el('span',b.textContent,'display:none');i.alt=alt;
 i.onload=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<300)box.scrollTop=box.scrollHeight};i.src=url;b.style.cssText='';b.textContent='';b.append(keep,i)}
function watch(box,table,bubble){async function draw(){const rows=[...box.querySelectorAll('[data-id]:not([data-stk])')];if(!rows.length)return;const found=[];
  rows.forEach(row=>{row.dataset.stk=1;const b=bubble(row),text=b.textContent,m=text.match(/^\ud83c\udf80 Sticker: (\w+)$/);if(m&&art[m[1]])picture(box,b,src(m[1]),m[1]+' sticker',140);else if(text==='\ud83c\udf9e\ufe0f GIF')found.push(row)});
  if(!found.length)return;const r=await sb.from(table).select('id,gif').in('id',found.map(x=>x.dataset.id));if(r.error)return;
  for(const m of r.data){const row=found.find(x=>x.dataset.id==m.id);if(row&&fromGiphy(m.gif))picture(box,bubble(row),m.gif,'GIF',220)}}
 new MutationObserver(draw).observe(box,{childList:true});draw()}
watch(g('ms'),'messages',r=>r.lastChild.lastChild);
watch(g('rm'),'room_messages',r=>r.lastChild);
})();

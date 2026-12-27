(function stickers(){
if(typeof messages!=='function'||!document.getElementById('rm'))return setTimeout(stickers,100);
let room=null;
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};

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
const label=n=>'\ud83c\udf80 Sticker: '+n;

async function send(kind,name){const body=label(name);
 if(kind==='dm'){if(!peer)return;const r=await sb.from('messages').insert({to_id:peer.id,body});if(r.error)alert('Not sent: '+r.error.message);else messages()}
 else{if(!room)return;const r=await sb.from('room_messages').insert({room_id:room,body});if(r.error)alert('Not sent: '+r.error.message);else dispatchEvent(new Event('hashchange'))}}
const close=()=>document.getElementById('stk')?.remove();
addEventListener('hashchange',e=>{if(location.hash!=='#dm'&&location.hash!=='#room')close()});
function tray(kind){close();const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='stk';o.onclick=e=>{if(e.target===o)close()};
 const s=el('div','','width:100%;max-width:400px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:#fff;border-radius:28px 28px 0 0;padding:18px');
 for(const n in art){const b=el('button','','border:0;background:none;padding:0');b.type='button';const i=el('img','','width:100%');i.src=src(n);i.alt=n+' sticker';b.append(i);b.onclick=()=>{close();send(kind,n)};s.append(b)}o.append(s);document.body.append(o)}

for(const [kind,form] of [['dm',g('sf')],['room',g('room').querySelector('form')]]){const b=btn('\ud83c\udf80',()=>tray(kind));b.type='button';b.setAttribute('aria-label','Stickers');b.onpointerdown=e=>e.preventDefault();form.prepend(b)}

// draw sticker messages as stickers
function draw(box,bubble){box.querySelectorAll('[data-id]:not([data-stk])').forEach(row=>{row.dataset.stk=1;const b=bubble(row),m=b.textContent.match(/^\ud83c\udf80 Sticker: (\w+)$/);if(!m||!art[m[1]])return;
 const i=el('img','','display:block;width:140px;pointer-events:none');i.src=src(m[1]);i.alt=m[1]+' sticker';const keep=el('span',b.textContent,'display:none');
 b.style.cssText='';b.textContent='';b.append(keep,i);if(box.scrollHeight-box.scrollTop-box.clientHeight<250)box.scrollTop=box.scrollHeight})}
for(const [box,bubble] of [[g('ms'),r=>r.lastChild.lastChild],[g('rm'),r=>r.lastChild]]){new MutationObserver(()=>draw(box,bubble)).observe(box,{childList:true});draw(box,bubble)}
})();

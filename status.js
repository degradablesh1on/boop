(function status(){
if(typeof chatList!=='function'||!g('rm'))return setTimeout(status,100);
if(!me)return setTimeout(status,500);
const setting=k=>localStorage.getItem(k)!=='off';
let online=new Set(),room=null,busy=false;
document.head.append(el('style','.boop-on{position:relative}.boop-on::after{content:"";position:absolute;right:-1px;bottom:-1px;width:24%;height:24%;min-width:8px;min-height:8px;border-radius:50%;background:#2ecc55;border:2px solid var(--bg)}'));
// note which room is open whenever its messages are loaded
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};

// green dot on the pfps of people who are active
function dots(){document.querySelectorAll('#chats span,#dm span,#room #rm span').forEach(a=>{const id=a.style.backgroundImage.match(/\/([0-9a-f-]{36})\/av\.jpg/)?.[1];if(id)a.classList.toggle('boop-on',id!==me&&online.has(id))});
 if(peer)g('dt').querySelector('span')?.classList.toggle('boop-on',online.has(peer.id))}
const ch=sb.channel('online',{config:{presence:{key:me}}});
ch.on('presence',{event:'sync'},()=>{online=new Set(Object.keys(ch.presenceState()));dots();tick()});
ch.subscribe(s=>{if(s==='SUBSCRIBED'&&setting('boop-active'))ch.track({on:true})});
// paint the dots again when a screen redraws
for(const box of [g('cl'),g('ms'),g('rm'),g('dt'),notes])new MutationObserver(dots).observe(box,{childList:true});

// what sits under your last message
function under(box,key,build){const old=box.querySelector('[data-seenby]');
 const mine_=[...box.querySelectorAll('[data-id]')].filter(r=>!r.dataset.them&&!r.dataset.from).pop();
 if(!key||!mine_){old?.remove();return}
 if(old&&old.dataset.seenby===key&&old.previousElementSibling===mine_)return;
 old?.remove();const s=el('div','','display:flex;flex-wrap:wrap;justify-content:flex-end;align-self:flex-end;gap:3px;margin:0 6px;font-size:12px;color:var(--mute)');s.dataset.seenby=key;build(s);
 const atEnd=box.scrollHeight-box.scrollTop-box.clientHeight<60;mine_.after(s);if(atEnd)box.scrollTop=box.scrollHeight}

const lastId=box=>Math.max(0,...[...box.querySelectorAll('[data-id]')].map(r=>+r.dataset.id));
const myLast=box=>Math.max(0,...[...box.querySelectorAll('[data-id]')].filter(r=>!r.dataset.them&&!r.dataset.from).map(r=>+r.dataset.id));
const marked={};
async function mark(chat,id){if(!id||!setting('boop-read')||marked[chat]===id)return;const r=await sb.from('reads').upsert({user_id:me,chat,last_id:id});if(!r.error)marked[chat]=id}

async function tick(){if(busy||document.hidden||!me)return;busy=true;try{
 const h=location.hash;
 if(h==='#dm'&&peer){const box=g('ms');await mark('dm:'+peer.id,lastId(box));
  const r=await sb.from('reads').select('last_id').eq('user_id',peer.id).eq('chat','dm:'+me).maybeSingle();
  const word=r.data?.last_id>=myLast(box)?'Seen':'Sent';
  if(location.hash==='#dm')under(box,myLast(box)?word:'',s=>s.textContent=word)}
 if(h==='#room'&&room){const box=g('rm'),chat='room:'+room;await mark(chat,lastId(box));
  const m=await sb.from('room_members').select('user_id').eq('room_id',room);
  g('room').querySelector('b span')?.classList.toggle('boop-on',(m.data||[]).some(x=>x.user_id!==me&&online.has(x.user_id)));
  const r=await sb.from('reads').select('user_id,last_id').eq('chat',chat).neq('user_id',me);
  const ids=myLast(box)?(r.data||[]).filter(x=>x.last_id>=myLast(box)).map(x=>x.user_id):[];
  const who=await people_(ids);
  if(location.hash==='#room')under(box,who.map(p=>p.id).join(),s=>who.forEach(p=>{const a=pfp(p,18);a.setAttribute('role','img');a.setAttribute('aria-label','Seen by @'+p.username);s.append(a)}))}
 dots();
}finally{busy=false}}
addEventListener('hashchange',()=>setTimeout(tick,600));setInterval(tick,3000);

// privacy switches in the gear menu
function toggle(key,label,changed){const b=el('button');b.type='button';b.className='btn ghost';const show_=()=>b.textContent=label+': '+(setting(key)?'On':'Off');
 b.onclick=()=>{localStorage.setItem(key,setting(key)?'off':'on');show_();changed?.()};show_();g('box').append(b)}
toggle('boop-active','Active status',()=>setting('boop-active')?ch.track({on:true}):ch.untrack());
toggle('boop-read','Read receipts');
})();

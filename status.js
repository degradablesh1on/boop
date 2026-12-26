(function status(){
if(typeof chatList!=='function'||!g('rm'))return setTimeout(status,100);
if(!me)return setTimeout(status,500);
const setting=k=>localStorage.getItem(k)!=='off';
let online=new Set(),room=null,busy=false;
// note which room is open whenever its messages are loaded
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};

// who is active right now
const ch=sb.channel('online',{config:{presence:{key:me}}});
ch.on('presence',{event:'sync'},()=>{online=new Set(Object.keys(ch.presenceState()));tick()});
ch.subscribe(s=>{if(s==='SUBSCRIBED'&&setting('boop-active'))ch.track({on:true})});

const activeBar=el('div','','color:var(--mute);margin:6px 0;overflow-wrap:anywhere');search.after(activeBar);
const note=el('small','','margin:0;color:var(--mute);text-align:center');
g('room').querySelector('#rm').before(note);

// little pfps of whoever has seen your last message
function seen(box,who){const old=box.querySelector('[data-seenby]');
 const mine_=[...box.querySelectorAll('[data-id]')].filter(r=>!r.dataset.them&&!r.dataset.from).pop();
 if(!who.length||!mine_){old?.remove();return}
 const key=who.map(p=>p.id+p.avatar_url).join();
 if(old&&old.dataset.seenby===key&&old.previousElementSibling===mine_)return;
 old?.remove();const s=el('div','','display:flex;flex-wrap:wrap;justify-content:flex-end;align-self:flex-end;gap:3px;margin:0 6px');s.dataset.seenby=key;
 who.forEach(p=>{const a=pfp(p,18);a.title='Seen by @'+p.username;a.setAttribute('role','img');a.setAttribute('aria-label',a.title);s.append(a)});
 const atEnd=box.scrollHeight-box.scrollTop-box.clientHeight<60;mine_.after(s);if(atEnd)box.scrollTop=box.scrollHeight}

const lastId=box=>Math.max(0,...[...box.querySelectorAll('[data-id]')].map(r=>+r.dataset.id));
const myLast=box=>Math.max(0,...[...box.querySelectorAll('[data-id]')].filter(r=>!r.dataset.them&&!r.dataset.from).map(r=>+r.dataset.id));
const marked={};
async function mark(chat,id){if(!id||!setting('boop-read')||marked[chat]===id)return;const r=await sb.from('reads').upsert({user_id:me,chat,last_id:id});if(!r.error)marked[chat]=id}

async function tick(){if(busy||document.hidden||!me)return;busy=true;try{
 const h=location.hash;
 if(h==='#dm'&&peer){const box=g('ms'),name=g('dt').querySelector('span:nth-of-type(2)');
  if(name){let a=name.querySelector('small');if(!a){a=el('small','','display:block;margin:0;font-weight:400;color:var(--mute)');name.append(a)}const t=online.has(peer.id)?'\ud83d\udfe2 Active now':'';if(a.textContent!==t)a.textContent=t}
  await mark('dm:'+peer.id,lastId(box));
  const r=await sb.from('reads').select('last_id').eq('user_id',peer.id).eq('chat','dm:'+me).maybeSingle();
  if(location.hash==='#dm')seen(box,myLast(box)&&r.data?.last_id>=myLast(box)?[peer]:[])}
 if(h==='#room'&&room){const box=g('rm'),chat='room:'+room;
  await mark(chat,lastId(box));
  const m=await sb.from('room_members').select('user_id').eq('room_id',room);
  const n=(m.data||[]).filter(x=>x.user_id!==me&&online.has(x.user_id)).length;note.textContent=n?'\ud83d\udfe2 '+n+' active now':'';
  const r=await sb.from('reads').select('user_id,last_id').eq('chat',chat).neq('user_id',me);
  const ids=myLast(box)?(r.data||[]).filter(x=>x.last_id>=myLast(box)).map(x=>x.user_id):[];
  const who=await people_(ids);
  if(location.hash==='#room')seen(box,who)}
 if(h==='#chats'){const f=await sb.from('friends').select('*').eq('accepted',true);
  const ids=(f.data||[]).map(x=>x.from_id===me?x.to_id:x.from_id).filter(id=>online.has(id));
  const names=(await people_(ids)).map(p=>'@'+p.username);activeBar.textContent=names.length?'\ud83d\udfe2 Active: '+names.join(', '):''}
}finally{busy=false}}
addEventListener('hashchange',()=>setTimeout(tick,600));setInterval(tick,3000);

// privacy switches in the gear menu
function toggle(key,label,changed){const b=el('button');b.type='button';b.className='btn ghost';const show_=()=>b.textContent=label+': '+(setting(key)?'On':'Off');
 b.onclick=()=>{localStorage.setItem(key,setting(key)?'off':'on');show_();changed?.()};show_();g('box').append(b)}
toggle('boop-active','Active status',()=>setting('boop-active')?ch.track({on:true}):ch.untrack());
toggle('boop-read','Read receipts');
})();

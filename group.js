(function group(){
const dots=g('room')?.firstChild?.lastChild;
const create=[...g('chats').querySelectorAll('button')].find(b=>b.textContent==='+ New room');
if(!dots||!create)return setTimeout(group,100);
let id=null,shown=null,nicks={};
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')id=v;return eq(c,v)};return f}}return q};

const close=()=>document.getElementById('gs')?.remove();
addEventListener('hashchange',close);
function screen(title){close();const o=el('div','','position:fixed;inset:0;z-index:22;background:var(--bg);color:var(--ink);overflow-y:auto');o.id='gs';
 const c=el('div','','max-width:400px;margin:auto;padding:20px;display:flex;flex-direction:column;gap:12px');
 const top_=el('div','','display:flex;align-items:center;gap:12px');top_.append(btn('\u2039',close),el('b',title,'font-size:22px'));c.append(top_);o.append(c);document.body.append(o);return c}
const field=ph=>{const i=el('input','','flex:none;height:48px;border:1.5px solid var(--line);border-radius:99px;padding:0 18px;background:none;color:var(--ink)');i.placeholder=ph;i.maxLength=30;return i};
function person(p,sub,...extra){const r=el('div','','display:flex;align-items:center;gap:12px;cursor:pointer'),t=el('div','','flex:1;min-width:0;overflow-wrap:anywhere');
 t.append(el('b',p.display_name||p.username,'display:block'),el('small',sub||'@'+p.username,'margin:0;color:var(--mute)'));r.append(pfp(p,48),t,...extra);return r}
async function friends(){const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];return people_(f.map(x=>x.from_id===me?x.to_id:x.from_id))}

// pick friends, used for a new room and for adding people
async function picker(c,label,done){const chosen=new Map(),search_=field('Search friends'),chips=el('div','','display:flex;gap:10px;overflow-x:auto'),list=el('div','','display:flex;flex-direction:column;gap:12px');
 const go=btn(label,async()=>{if(!chosen.size)return alert('Pick at least one friend');go.disabled=true;await done([...chosen.values()]);go.disabled=false},true);go.style.cssText+=';position:sticky;bottom:12px;flex:none';
 c.append(search_,chips,list,go);
 return async skip=>{const ps=(await friends()).filter(p=>!skip.includes(p.id));if(!ps.length)list.textContent='No friends left to add \u2661';
  ps.forEach(p=>{const tick_=el('span','\u25cb','font-size:24px');const row=person(p,'',tick_);list.append(row);
   row.onclick=()=>{chosen.has(p.id)?chosen.delete(p.id):chosen.set(p.id,p);tick_.textContent=chosen.has(p.id)?'\u25cf':'\u25cb';chips.textContent='';chosen.forEach(x=>chips.append(pfp(x,52)))}});
  search_.oninput=()=>[...list.children].forEach(r=>r.style.display=r.textContent.toLowerCase().includes(search_.value.toLowerCase())?'flex':'none')}}

create.onclick=async()=>{const c=screen('New room \u2661'),name=field('Room name (optional)');c.append(name);
 const load=await picker(c,'Create room',async ps=>{const r=check(await sb.from('rooms').insert({name:(name.value.trim()||ps.map(p=>p.username).join(', ')).slice(0,30)}).select().single());if(!r)return;
  const m=await sb.from('room_members').insert(ps.map(p=>({room_id:r.id,user_id:p.id})));if(m.error)alert(m.error.message);close();dispatchEvent(new Event('hashchange'));setTimeout(()=>create.parentElement.nextSibling.firstChild?.click(),900)});
 load([])};

const themes={Classic:'',Grape:'#7b4fd6',Berry:'#d6457a',Ocean:'#2374c6',Leaf:'#2e8b57'};
const style=el('style');document.head.append(style);
function paint_(){g('rm').querySelectorAll('[data-from]').forEach(d=>{const n=d.querySelector('small'),nick=nicks[d.dataset.from];if(n&&nick&&n.textContent!==nick)n.textContent=nick})}
new MutationObserver(paint_).observe(g('rm'),{childList:true});
async function refresh(){if(location.hash!=='#room'||!id)return;const now=id;
 const [r,m]=await Promise.all([sb.from('rooms').select('theme').eq('id',now).single(),sb.from('room_members').select('user_id,nickname').eq('room_id',now)]);if(now!==id)return;
 const color=themes[r.data?.theme];style.textContent=color?`#rm [data-id]:not([data-from])>div:last-child,#rm [data-tmp]>div:last-child{background:${color}!important;color:#fff!important}`:'';
 nicks=Object.fromEntries((m.data||[]).filter(x=>x.nickname).map(x=>[x.user_id,x.nickname]));paint_()}
addEventListener('hashchange',()=>{style.textContent='';setTimeout(refresh,500)});setInterval(()=>{if(!document.hidden)refresh()},5000);

// room details, opened from the dots
const old=dots.onclick;
dots.onclick=async()=>{const room=check(await sb.from('rooms').select('*').eq('id',id).single());if(!room)return;const owner=room.owner===me;
 const c=screen('Room details');const mem=check(await sb.from('room_members').select('user_id,nickname').eq('room_id',room.id))||[];const ps=await people_(mem.map(m=>m.user_id));
 const icon=pfp({avatar_url:room.avatar_url},96);icon.style.alignSelf='center';c.append(icon,el('b',room.name,'font-size:22px;text-align:center'));
 const save=async(table,values,key,val)=>{const q=sb.from(table).update(values).eq(key,val);const r=await(table==='room_members'?q.eq('room_id',room.id):q);if(r.error)alert(r.error.message);else{refresh();dots.onclick()}};
 if(owner){c.append(btn('Rename room',()=>{const n=(prompt('Room name',room.name)||'').trim().slice(0,30);if(n)save('rooms',{name:n},'id',room.id)}),
   btn('Picture and more',()=>{close();old()}),
   btn('+ Add people',async()=>{const a=screen('Add people');const load=await picker(a,'Add',async add=>{check(await sb.from('room_members').insert(add.map(p=>({room_id:room.id,user_id:p.id}))));dots.onclick()});load(mem.map(m=>m.user_id))},true));
  const row=el('div','','display:flex;justify-content:center;gap:12px');for(const [name,color] of Object.entries(themes)){const b=btn('',()=>save('rooms',{theme:name},'id',room.id));b.style.cssText=`width:40px;height:40px;border-radius:50%;background:${color||'var(--ink)'};border:3px solid ${(room.theme||'Classic')===name?'var(--line)':'var(--bg)'}`;b.setAttribute('aria-label',name+' theme');row.append(b)}c.append(el('b','Theme'),row)}
 c.append(el('b','People ('+ps.length+') \u00b7 tap to set a nickname'));
 ps.forEach(p=>{const nick=mem.find(m=>m.user_id===p.id)?.nickname;const extra=[];
  if(owner&&p.id!==me){const x=btn('Remove',async e=>{if(!confirm('Remove @'+p.username+'?'))return;check(await sb.from('room_members').delete().eq('room_id',room.id).eq('user_id',p.id));dots.onclick()});x.addEventListener('click',e=>e.stopPropagation());extra.push(x)}
  const row=person(p,[p.id===room.owner?'Admin':'',nick?'aka '+nick:'','@'+p.username].filter(Boolean).join(' \u00b7 '),...extra);
  row.onclick=()=>{const n=prompt('Nickname for @'+p.username+' in this room (empty to remove)',nick||'');if(n!==null)save('room_members',{nickname:n.trim().slice(0,30)||null},'user_id',p.id)};c.append(row)});
 c.append(btn(owner?'Delete room':'Leave room',async()=>{if(!confirm(owner?'Delete this room for everyone?':'Leave this room?'))return;check(owner?await sb.from('rooms').delete().eq('id',room.id):await sb.from('room_members').delete().eq('room_id',room.id).eq('user_id',me));close();location.hash='chats'},true))};
})();

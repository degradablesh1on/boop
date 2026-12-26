(function group(){
const dots=g('room')?.firstChild?.lastChild;
const create=[...g('chats').querySelectorAll('button')].find(b=>b.textContent==='+ New room');
if(!dots||!create)return setTimeout(group,100);
let id=null,nicks={};
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')id=v;return eq(c,v)};return f}}return q};
document.head.append(el('style','#gs .row{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;color:var(--ink);text-align:left;padding:8px 0;cursor:pointer;flex:none}#gs .t{flex:1;min-width:0;overflow-wrap:anywhere}#gs .t b{display:block}#gs .t small{margin:0;color:var(--mute)}'));

const close=()=>document.getElementById('gs')?.remove();
addEventListener('hashchange',close);
function screen(title,back=close){close();const o=el('div','','position:fixed;inset:0;z-index:22;background:var(--bg);color:var(--ink);overflow-y:auto');o.id='gs';
 const c=el('div','','max-width:400px;min-height:100%;margin:auto;padding:16px 20px;display:flex;flex-direction:column;gap:10px');
 const top_=el('div','','display:flex;align-items:center;gap:18px'),b=el('button','\u2190','border:0;background:none;color:var(--ink);font-size:28px;padding:0');b.type='button';b.onclick=back;b.setAttribute('aria-label','Back');
 top_.append(b,el('b',title,'font-size:22px;flex:1'));c.append(top_);o.append(c);document.body.append(o);c.top=top_;return c}
const field=(ph,max=30)=>{const i=el('input','','flex:none;height:52px;border:1.5px solid var(--line);border-radius:18px;padding:0 18px;background:none;color:var(--ink)');i.placeholder=ph;i.maxLength=max;return i};
function row(lead,title,sub,end,fn){const r=el('div');r.className='row';const t=el('div');t.className='t';t.append(el('b',title));if(sub)t.append(el('small',sub));r.append(lead,t);if(end)r.append(end);if(fn)r.onclick=fn;return r}
const person=(p,sub,end,fn)=>row(pfp(p,52),p.display_name||p.username,sub,end,fn);
const circle=t=>el('span',t,'flex:none;width:44px;height:44px;border-radius:50%;background:var(--soft);display:grid;place-items:center;font-size:20px');
async function friends(){const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];return people_(f.map(x=>x.from_id===me?x.to_id:x.from_id))}

// new room and add people: chips on top, checkboxes on the right
async function picker(c,label,skip,done){const chosen=new Map(),search_=field('Search',40),chips=el('div','','display:flex;gap:16px;overflow-x:auto;flex:none;padding-top:6px'),list=el('div');
 const go=btn(label,async()=>{go.disabled=true;await done([...chosen.values()]);go.disabled=false},true);go.style.cssText+=';position:sticky;bottom:12px;margin-top:auto;flex:none;border-radius:16px;padding:16px';go.hidden=true;
 c.append(search_,chips,el('b','Suggested'),list,go);
 const ps=(await friends()).filter(p=>!skip.includes(p.id)),ticks={};if(!ps.length)list.textContent='No friends left to add \u2661';
 const toggle=p=>{chosen.has(p.id)?chosen.delete(p.id):chosen.set(p.id,p);ticks[p.id].textContent=chosen.has(p.id)?'\u2611':'\u2610';go.hidden=!chosen.size;chips.textContent='';
  chosen.forEach(x=>{const chip=el('button','','position:relative;border:0;background:none;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;flex:none');chip.type='button';chip.onclick=()=>toggle(x);chip.append(pfp(x,64),el('span','\u2715','position:absolute;top:-4px;right:-4px;background:var(--ink);color:var(--bg);border-radius:50%;width:22px;height:22px;font-size:12px;display:grid;place-items:center'),el('small',x.username,'margin:0'));chips.append(chip)})};
 ps.forEach(p=>{ticks[p.id]=el('span','\u2610','font-size:28px');list.append(person(p,'@'+p.username,ticks[p.id],()=>toggle(p)))});
 search_.oninput=()=>[...list.children].forEach(r=>r.style.display=r.textContent.toLowerCase().includes(search_.value.toLowerCase())?'flex':'none')}

create.onclick=()=>{const c=screen('New room'),name=field('Room name (optional)');c.append(name);
 picker(c,'Create room',[],async ps=>{const r=check(await sb.from('rooms').insert({name:(name.value.trim()||ps.map(p=>p.username).join(', ')).slice(0,30)}).select().single());if(!r)return;
  check(await sb.from('room_members').insert(ps.map(p=>({room_id:r.id,user_id:p.id}))));close();dispatchEvent(new Event('hashchange'));setTimeout(()=>create.parentElement.nextSibling.firstChild?.click(),900)})};

const themes={Classic:'',Grape:'#7b4fd6',Berry:'#d6457a',Ocean:'#2374c6',Leaf:'#2e8b57'};
const style=el('style');document.head.append(style);
function names_(){g('rm').querySelectorAll('[data-from]').forEach(d=>{const n=d.querySelector('small'),nick=nicks[d.dataset.from];if(n&&nick&&n.textContent!==nick)n.textContent=nick})}
new MutationObserver(names_).observe(g('rm'),{childList:true});
async function refresh(){if(location.hash!=='#room'||!id)return;const now=id;
 const [r,m]=await Promise.all([sb.from('rooms').select('theme').eq('id',now).single(),sb.from('room_members').select('user_id,nickname').eq('room_id',now)]);if(now!==id)return;
 const color=themes[r.data?.theme];style.textContent=color?`#rm [data-id]:not([data-from])>div:last-child,#rm [data-tmp]>div:last-child{background:${color}!important;color:#fff!important}`:'';
 nicks=Object.fromEntries((m.data||[]).filter(x=>x.nickname).map(x=>[x.user_id,x.nickname]));names_()}
addEventListener('hashchange',()=>{style.textContent='';setTimeout(refresh,500)});setInterval(()=>{if(!document.hidden)refresh()},5000);

// room details
async function load(){const room=check(await sb.from('rooms').select('*').eq('id',id).single());const mem=check(await sb.from('room_members').select('user_id,nickname').eq('room_id',id))||[];if(!room)return;
 const ps=await people_(mem.map(m=>m.user_id));return{room,ps,owner:room.owner===me,nick:p=>mem.find(m=>m.user_id===p.id)?.nickname}}
function icon(d){if(d.room.avatar_url)return pfp(d.room,110);const s=el('div','','position:relative;width:110px;height:110px;flex:none');d.ps.slice(0,2).forEach((p,i)=>{const a=pfp(p,74);a.style.position='absolute';a.style.left=a.style.top=i?'36px':'0';a.style.backgroundSize='cover';s.append(a)});return s}
const update=async(values)=>{check(await sb.from('rooms').update(values).eq('id',id));refresh()};

async function details(){const d=await load();if(!d)return;const c=screen('');const art=icon(d);art.style.alignSelf='center';c.append(art,el('b',d.room.name,'font-size:24px;text-align:center'));
 if(d.owner){const e=btn('Change name and image',()=>edit());e.style.cssText+=';background:none;align-self:center;text-decoration:underline';c.append(e)}
 const bar=el('div','','display:flex;justify-content:space-evenly;margin:8px 0');
 const act=(sym,label,fn)=>{const b=el('button','','border:0;background:none;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:6px');b.type='button';b.onclick=fn;b.append(circle(sym),el('span',label,'font-size:13px'));bar.append(b)};
 if(d.owner)act('\u2795','Add',()=>add(d));act('\ud83d\udd0d','Search',search);act('\ud83d\udc65','People',people);c.append(bar);
 if(d.owner)c.append(row(circle('\ud83c\udfa8'),'Customize','Theme',null,theme));
 c.append(row(circle('\ud83d\udc65'),'People',d.ps.map(p=>p.username).join(', '),null,people),row(circle('\ud83c\udd70\ufe0f'),'Nicknames','',null,nicknames),row(circle('\ud83d\uddbc\ufe0f'),'Shared media','',null,media),
  row(circle('\ud83d\udeaa'),d.owner?'Delete room':'Leave room','',null,async()=>{if(!confirm(d.owner?'Delete this room for everyone?':'Leave this room?'))return;check(d.owner?await sb.from('rooms').delete().eq('id',id):await sb.from('room_members').delete().eq('room_id',id).eq('user_id',me));close();location.hash='chats'}))}
dots.onclick=details;

async function add(d){const c=screen('Add people',details);picker(c,'Add',d.ps.map(p=>p.id),async list=>{check(await sb.from('room_members').insert(list.map(p=>({room_id:id,user_id:p.id}))));details()})}

async function people(){const d=await load();if(!d)return;const c=screen('People',details);
 if(d.owner){const a=el('button','\u2795','border:0;background:none;font-size:22px');a.type='button';a.setAttribute('aria-label','Add people');a.onclick=()=>add(d);c.top.append(a)}
 const sub=p=>(p.id===d.room.owner?'Admin \u00b7 ':'')+'@'+p.username;
 c.append(el('b','You'));d.ps.filter(p=>p.id===me).forEach(p=>c.append(person(p,sub(p))));
 c.append(el('b','Members ('+(d.ps.length-1)+')'));
 for(const p of d.ps.filter(p=>p.id!==me)){const end=el('div','','display:flex;gap:6px');
  if(d.owner){const x=btn('\u22ee',async()=>{if(!confirm('Remove @'+p.username+' from the room?'))return;check(await sb.from('room_members').delete().eq('room_id',id).eq('user_id',p.id));people()});x.style.background='none';x.setAttribute('aria-label','Remove');end.append(x)}
  end.append(btn('Message',async()=>{const f=await friends();if(!f.some(x=>x.id===p.id))return alert('Add them as a friend first');close();openDM(p)}));c.append(person(p,sub(p),end))}}

async function nicknames(){const d=await load();if(!d)return;const c=screen('Nicknames',details);c.append(el('div','Nicknames only show in this room.','text-align:center;color:var(--mute);border-bottom:1px solid var(--line);padding-bottom:10px'));
 d.ps.forEach(p=>c.append(row(pfp(p,52),d.nick(p)||p.display_name||p.username,(p.id===d.room.owner?'Admin \u00b7 ':'')+'@'+p.username,el('span','\u203a','font-size:28px'),async()=>{const n=prompt('Nickname for @'+p.username+' (empty to remove)',d.nick(p)||'');if(n===null)return;check(await sb.from('room_members').update({nickname:n.trim().slice(0,30)||null}).eq('room_id',id).eq('user_id',p.id));refresh();nicknames()})))}

function theme(){const c=screen('Theme',details);for(const [name,color] of Object.entries(themes))c.append(row(el('span','',`width:44px;height:44px;border-radius:50%;background:${color||'var(--ink)'}`),name,'',null,async()=>{await update({theme:name});details()}))}

function edit(){const c=screen('Name and image',details),name=field('Room name'),file=el('input');file.type='file';file.accept='image/*';
 c.append(name,btn('Choose a picture',()=>file.click()),btn('Save name',async()=>{const n=name.value.trim();if(n){await update({name:n});details()}},true));
 file.onchange=()=>{const f=file.files[0];if(!f)return;const im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height),k=el('canvas');k.width=k.height=Math.min(512,s);k.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,k.width,k.height);
   k.toBlob(async blob=>{const path=`${me}/room-${id}.jpg`;const up=await sb.storage.from('media').upload(path,blob,{upsert:true,contentType:'image/jpeg'});if(up.error)return alert(up.error.message);await update({avatar_url:sb.storage.from('media').getPublicUrl(path).data.publicUrl+'?v='+Date.now()});details()},'image/jpeg',.82)};im.src=URL.createObjectURL(f)}}

function search(){const word=(prompt('Search this chat')||'').trim().toLowerCase();if(!word)return;const hit=[...g('rm').querySelectorAll('[data-id]')].filter(r=>r.lastChild.textContent.toLowerCase().includes(word)).pop();
 if(!hit)return alert('Nothing found in the latest 100 messages');close();hit.scrollIntoView({block:'center'});hit.animate([{opacity:.2},{opacity:1}],{duration:700,iterations:2})}

async function media(){const c=screen('Shared media',details),grid=el('div','','display:grid;grid-template-columns:repeat(3,1fr);gap:4px');c.append(grid);
 const rows=check(await sb.from('room_messages').select('image').eq('room_id',id).not('image','is',null).order('id',{ascending:false}).limit(60))||[];if(!rows.length)return grid.append(el('div','No photos yet \u2661'));
 for(const m of rows){const s=await sb.storage.from('chat').createSignedUrl(m.image,3600);if(s.error)continue;const a=el('a');a.href=s.data.signedUrl;a.target='_blank';a.rel='noopener';const img=el('img','','width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px');img.src=a.href;img.alt='Shared photo';a.append(img);grid.append(a)}}
})();

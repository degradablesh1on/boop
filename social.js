let peer=null,live=null;
const el=(tag,text,css)=>{const e=document.createElement(tag);e.textContent=text||'';if(css)e.style.cssText=css;return e};
const btn=(text,fn)=>{const b=el('button',text,'border:0;border-radius:99px;background:var(--soft);padding:10px 14px');b.type='button';b.onclick=fn;return b};
const check=r=>{if(r.error)say(r.error.message);return r.data};
const mine=id=>`and(from_id.eq.${me},to_id.eq.${id}),and(from_id.eq.${id},to_id.eq.${me})`;
const drop=id=>sb.from('friends').delete().or(mine(id)).then(check);
const accept=id=>sb.from('friends').update({accepted:true}).eq('from_id',id).eq('to_id',me).then(check);
const ask=id=>sb.from('friends').insert({to_id:id}).then(check);
function openDM(p){peer=p;g('dt').textContent='@'+p.username;g('ms').textContent='';location.hash='dm'}

async function chatList(){
 const rows=check(await sb.from('friends').select('*'));if(!rows)return;
 const ids=rows.map(r=>r.from_id===me?r.to_id:r.from_id);
 const ps=ids.length?check(await sb.from('profiles').select('id,username').in('id',ids))||[]:[];
 const c=g('cl');c.textContent='';
 rows.forEach(r=>{const id=r.from_id===me?r.to_id:r.from_id,p=ps.find(x=>x.id===id);if(!p)return;
  const row=el('div','','display:flex;align-items:center;gap:8px;border:1.5px solid var(--line);border-radius:20px;padding:10px 14px;margin-bottom:10px');
  row.append(el('b','@'+p.username,'flex:1;min-width:0;overflow-wrap:anywhere'));
  if(r.accepted)row.append(btn('Chat',()=>openDM(p)));
  else if(r.to_id===me)row.append(btn('Accept',()=>accept(id).then(chatList)),btn('Decline',()=>drop(id).then(chatList)));
  else row.append(el('span','Request sent'),btn('Cancel',()=>drop(id).then(chatList)));
  c.append(row)});
 if(!rows.length)c.textContent='No friends yet. Tap Find to add some.'}

async function viewState(){
 const b=g('add'),m=g('msg1');b.disabled=true;m.hidden=true;
 const p=check(await sb.from('profiles').select('id,username').eq('username',g('vu').textContent.slice(1)).single());if(!p)return;
 const r=(check(await sb.from('friends').select('*').or(mine(p.id)))||[])[0];
 b.disabled=false;
 b.textContent=!r?'Add friend':r.accepted?'Remove friend':r.to_id===me?'Accept request':'Cancel request';
 b.onclick=async()=>{if(r&&r.accepted&&!confirm('Remove this friend?'))return;b.disabled=true;
  await(!r?ask(p.id):r.accepted||r.from_id===me?drop(p.id):accept(p.id));viewState()};
 m.hidden=!(r&&r.accepted);m.onclick=()=>openDM(p)}

async function messages(){
 if(!peer)return;const id=peer.id;
 const list=check(await sb.from('messages').select('*').or(mine(id)).order('id',{ascending:false}).limit(100));
 if(!list||peer.id!==id)return;
 const box=g('ms');box.textContent='';
 list.reverse().forEach(x=>box.append(el('div',x.body,`max-width:80%;padding:10px 16px;border-radius:20px;white-space:pre-wrap;overflow-wrap:anywhere;`+(x.from_id===me?'align-self:flex-end;background:var(--ink);color:var(--bg)':'align-self:flex-start;background:var(--soft)'))));
 if(!list.length)box.textContent='No messages yet. Say hi ♡';
 scrollTo(0,document.body.scrollHeight)}

g('mi').maxLength=1000;
g('sf').onsubmit=async e=>{e.preventDefault();const t=g('mi').value.trim();if(!t||!peer)return;g('mi').value='';
 const r=await sb.from('messages').insert({to_id:peer.id,body:t});
 if(r.error){g('mi').value=t;say('Not sent. You can only message friends.')}else messages()};
g('ch').onclick=()=>{location.hash='chats'};
addEventListener('hashchange',()=>{if(!me)return;
 if(location.hash==='#chats'){g('cl').textContent='Loading…';chatList()}
 if(location.hash==='#view')viewState();
 if(location.hash==='#dm'){messages();
  if(!live)live=sb.channel('dm').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},()=>{if(location.hash==='#dm')messages()}).subscribe()}});

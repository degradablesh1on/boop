let peer=null,live=null;
const el=(tag,text,css)=>{const e=document.createElement(tag);e.textContent=text||'';if(css)e.style.cssText=css;return e};
const btn=(text,fn,dark)=>{const b=el('button',text,'border:0;border-radius:99px;padding:10px 16px;font-weight:700;'+(dark?'background:var(--ink);color:var(--bg)':'background:var(--soft)'));b.type='button';b.onclick=fn;return b};
const pfp=(p,size)=>{const a=el('span',p.avatar_url?'':'🙂',`flex:none;display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:50%;background:var(--soft) center/cover;font-size:${size/2}px`);if(p.avatar_url)a.style.backgroundImage=bg(p.avatar_url);return a};
const check=r=>{if(r.error)say(r.error.message);return r.data};
const mine=id=>`and(from_id.eq.${me},to_id.eq.${id}),and(from_id.eq.${id},to_id.eq.${me})`;
const drop=id=>sb.from('friends').delete().or(mine(id)).then(check);
const accept=id=>sb.from('friends').update({accepted:true}).eq('from_id',id).eq('to_id',me).then(check);
const ago=t=>{const m=Math.floor((Date.now()-new Date(t))/60000);return m<1?'now':m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d'};
const people_=async ids=>ids.length?check(await sb.from('profiles').select('id,username,display_name,avatar_url').in('id',ids))||[]:[];
function openDM(p){peer=p;g('ms').textContent='';location.hash='dm'}
async function share(username,out){const text=`Add me on boop: @${username}`,url=location.origin+location.pathname;
 try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);out('Link copied ♡')}}catch(e){if(e.name!=='AbortError')out(text+' '+url)}}

// DM layout: header and composer stay put, only messages scroll
document.head.append(el('style'));
document.head.lastChild.textContent='#dm.on{height:100vh;height:100dvh;min-height:0;padding:12px 16px;overflow:hidden}#dm>*{flex:none}#dm #ms{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}#ms>*{flex:none}#ms>:first-child{margin-top:auto}@keyframes up{from{opacity:0;transform:translateY(14px)}}';
document.querySelector('meta[name=viewport]').content+=',interactive-widget=resizes-content';
addEventListener('resize',()=>{g('ms').scrollTop=g('ms').scrollHeight});
const dmBack=g('dm').querySelector('.back');dmBack.style.alignSelf='center';

// profile: inbox + share under the song box
const bar=el('div','','display:flex;gap:8px;margin-bottom:12px');
const inboxBtn=btn('Inbox',()=>{location.hash='inbox'});const shareBtn=btn('Share',()=>share(prof.username,say));
inboxBtn.style.flex=shareBtn.style.flex='1';bar.append(inboxBtn,shareBtn);g('pl').parentElement.after(bar);
async function badge(){if(!me)return;const r=await sb.from('friends').select('from_id',{count:'exact',head:true}).eq('to_id',me).eq('accepted',false);inboxBtn.textContent=r.count?`Inbox • ${r.count}`:'Inbox';inboxBtn.style.background=r.count?'var(--ink)':'var(--soft)';inboxBtn.style.color=r.count?'var(--bg)':'var(--ink)'}

// inbox screen
const inbox=el('main','','text-align:left');inbox.id='inbox';
const back=el('a','‹');back.className='back';back.href='#profile';const reqs=el('div');
inbox.append(back,el('h1','Inbox'),reqs);g('chats').after(inbox);
async function requests(){reqs.textContent='Loading…';
 const rows=check(await sb.from('friends').select('from_id').eq('to_id',me).eq('accepted',false));if(!rows)return;
 const ps=await people_(rows.map(r=>r.from_id));reqs.textContent=ps.length?'':'No friend requests right now ♡';
 ps.forEach(p=>{const row=el('div','','display:flex;align-items:center;gap:10px;margin-bottom:14px');
  row.append(pfp(p,52),el('b','@'+p.username,'flex:1;min-width:0;overflow-wrap:anywhere'),btn('Accept',()=>accept(p.id).then(requests),true),btn('Decline',()=>drop(p.id).then(requests)));reqs.append(row)})}
const route=onhashchange;
onhashchange=()=>{if(location.hash==='#inbox'&&me){g('box').hidden=true;document.querySelectorAll('main').forEach(m=>m.classList.toggle('on',m===inbox));scrollTo(0,0)}else route()};

// someone else's profile: add friend becomes send message
g('msg1').remove();
async function viewState(){const b=g('add');b.disabled=true;b.textContent='…';
 const name=g('vu').textContent.slice(1);g('sh').textContent='Share profile';g('sh').onclick=()=>share(name,t=>g('vm').textContent=t);
 const p=check(await sb.from('profiles').select('id,username,avatar_url').eq('username',name).single());if(!p)return;
 const r=(check(await sb.from('friends').select('*').or(mine(p.id)))||[])[0];b.disabled=false;
 b.textContent=!r?'Add friend':r.accepted?'Send message':r.to_id===me?'Reply in inbox':'Request sent ✓';
 b.onclick=async()=>{if(r&&r.accepted)return openDM(p);if(r&&r.to_id===me){location.hash='inbox';return}b.disabled=true;
  if(r)await drop(p.id);else check(await sb.from('friends').insert({to_id:p.id}));viewState()}}

// chat list + 24 hour notes
const search=el('input','','flex:none;width:100%;height:44px;border:0;border-radius:99px;background:var(--soft);color:var(--ink);padding:0 20px;margin-bottom:12px');search.type='search';search.placeholder='Search friends';search.setAttribute('aria-label','Search friends');
const notes=el('div','','display:flex;flex:none;align-items:flex-end;gap:14px;overflow-x:auto;padding-bottom:8px');
const head=el('div','','display:flex;justify-content:space-between;align-items:center;margin:8px 0');const reqLink=el('a','Requests');reqLink.href='#inbox';head.append(el('b','Messages'),reqLink);
g('cl').before(search,notes,head);
search.oninput=()=>[...g('cl').children].forEach(c=>c.style.display=c.textContent.toLowerCase().includes(search.value.trim().toLowerCase())?'flex':'none');
function noteItem(p,text,label,fn){const n=el('button','','flex:none;width:88px;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:4px');n.type='button';n.onclick=fn;
 n.append(el('span',text,'max-width:88px;max-height:52px;overflow:hidden;overflow-wrap:anywhere;border:1px solid var(--line);border-radius:14px;padding:4px 8px;font-size:12px'),pfp(p,62),el('small',label,'margin:0;max-width:88px;overflow:hidden;text-overflow:ellipsis'));notes.append(n)}
async function editNote(old){const t=prompt('Your note (stays 24 hours). Leave empty to delete.',old);if(t===null)return;const body=t.trim().slice(0,60);
 check(body?await sb.from('notes').upsert({user_id:me,body}):await sb.from('notes').delete().eq('user_id',me));chatList()}
async function chatList(){
 const rows=check(await sb.from('friends').select('*').eq('accepted',true));if(!rows)return;
 const ps=await people_(rows.map(r=>r.from_id===me?r.to_id:r.from_id));
 const msgs=check(await sb.from('messages').select('*').or(`from_id.eq.${me},to_id.eq.${me}`).order('id',{ascending:false}).limit(200))||[];
 const active=(await sb.from('notes').select('*').gt('created_at',new Date(Date.now()-864e5).toISOString())).data||[];
 const last=p=>msgs.find(m=>m.from_id===p.id||m.to_id===p.id);
 ps.sort((a,b)=>(last(b)?.id||0)-(last(a)?.id||0));
 const c=g('cl');c.textContent=ps.length?'':'No friends yet. Tap Find to add some.';notes.textContent='';
 const own=active.find(n=>n.user_id===me);noteItem(prof,own?own.body:'Add note…','Your note',()=>editNote(own?own.body:''));
 active.forEach(n=>{const p=ps.find(x=>x.id===n.user_id);if(p)noteItem(p,n.body,p.username,()=>openDM(p))});
 ps.forEach(p=>{const m=last(p),row=el('button','','display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:8px 0;text-align:left');row.type='button';row.onclick=()=>openDM(p);
  const t=el('span','','flex:1;min-width:0');t.append(el('b',p.display_name||p.username,'display:block'),el('span',m?`${m.from_id===me?'You: ':''}${m.body.slice(0,28)} · ${ago(m.created_at)}`:'Say hi ♡','display:block;color:var(--mute);overflow:hidden;white-space:nowrap;text-overflow:ellipsis'));
  row.append(pfp(p,56),t);c.append(row)});search.oninput()}

// DM screen
function header(){const h=g('dt');h.textContent='';h.style.cssText='display:flex;align-items:center;gap:10px;font-size:19px;margin:0;padding-bottom:10px;border-bottom:1px solid var(--line)';
 h.append(dmBack,pfp(peer,42),el('span',peer.username,'flex:1;text-align:left;overflow-wrap:anywhere'),btn('⋯',async()=>{if(confirm('Remove this friend?')){await drop(peer.id);location.hash='chats'}}))}
let shown=0;
async function messages(){
 if(!peer)return;const id=peer.id;
 const list=check(await sb.from('messages').select('*').or(mine(id)).order('id',{ascending:false}).limit(100));
 if(!list||peer.id!==id)return;
 const box=g('ms'),first=!box.children.length,was=box.scrollTop;if(first)shown=0;box.textContent='';list.reverse();
 list.forEach((x,i)=>{const own=x.from_id===me,row=el('div','','display:flex;align-items:flex-end;gap:8px;'+(own?'justify-content:flex-end':''));
  if(!first&&x.id>shown)row.style.animation='up .25s ease-out';
  if(!own){const a=pfp(peer,28);if(list[i+1]&&list[i+1].from_id===x.from_id)a.style.visibility='hidden';row.append(a)}
  row.append(el('div',x.body,'max-width:75%;padding:10px 16px;border-radius:22px;white-space:pre-wrap;overflow-wrap:anywhere;'+(own?'background:var(--ink);color:var(--bg)':'background:var(--soft)')));box.append(row)});
 if(!list.length)box.append(el('div','No messages yet. Say hi ♡'));
 shown=list.length?list[list.length-1].id:0;
 if(first)box.scrollTop=box.scrollHeight;else{box.scrollTop=was;box.scrollTo({top:box.scrollHeight,behavior:'smooth'})}}
g('mi').maxLength=1000;g('mi').placeholder='Message…';
g('sf').onsubmit=async e=>{e.preventDefault();const t=g('mi').value.trim();if(!t||!peer)return;g('mi').value='';g('mi').focus();
 const r=await sb.from('messages').insert({to_id:peer.id,body:t});
 if(r.error){g('mi').value=t;say('Not sent. You can only message friends.')}else messages()};

g('ch').onclick=()=>{location.hash='chats'};
function listen(){if(live||!me)return;live=sb.channel('dm').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},()=>{if(location.hash==='#dm')messages();if(location.hash==='#chats')chatList()}).subscribe()}
function refresh(){if(!me)return;listen();const h=location.hash;
 if(h==='#profile')badge();
 if(h==='#inbox'){onhashchange();requests()}
 if(h==='#chats'){g('cl').textContent='Loading…';chatList()}
 if(h==='#view')viewState();
 if(h==='#dm'){if(!peer){location.hash='chats';return}header();messages()}}
addEventListener('hashchange',refresh);
setTimeout(refresh,1500);setInterval(()=>{if(me&&location.hash==='#profile')badge()},15000);

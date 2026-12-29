(function more(){
const create=[...g('chats').querySelectorAll('button')].find(b=>b.textContent==='+ New room');
if(!create||typeof header!=='function'||!g('room'))return setTimeout(more,200);
if(!me)return setTimeout(more,500);
let room=null;
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};
const close=()=>document.getElementById('more')?.remove();
addEventListener('hashchange',close);
function sheet(title){close();const o=el('div','','position:fixed;inset:0;z-index:26;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='more';o.onclick=e=>{if(e.target===o)close()};
 const s=el('div','','width:100%;max-width:400px;max-height:75%;overflow-y:auto;display:flex;flex-direction:column;gap:8px;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:20px;text-align:center');s.append(el('b',title,'font-size:19px'));o.append(s);document.body.append(o);return s}
const item=(s,t,fn,dark)=>{const b=btn(t,fn,dark);b.style.flex='none';s.append(b)};

// muted chats live on this phone, marked and moved to the bottom
const muted=()=>{try{return JSON.parse(localStorage.getItem('boop-muted'))||{}}catch{return{}}};
function toggleMute(key,name){const m=muted();if(m[key])delete m[key];else m[key]=name;localStorage.setItem('boop-muted',JSON.stringify(m));close();mark()}
const roomList=create.parentElement.nextElementSibling;
function mark(){const names=Object.values(muted());for(const box of [g('cl'),roomList])for(const row of [...box.children]){const b=row.querySelector('b');if(!b)continue;const name=b.textContent.replace(' \ud83d\udd15',''),on=names.includes(name);const text=on?name+' \ud83d\udd15':name;if(b.textContent!==text){b.textContent=text;if(on)box.append(row)}}}
for(const box of [g('cl'),roomList])new MutationObserver(mark).observe(box,{childList:true});

// DM themes and nicknames are shared by the two of you
const themes={Classic:'',Grape:'#7b4fd6',Berry:'#d6457a',Ocean:'#2374c6',Leaf:'#2e8b57'};
const style=el('style');document.head.append(style);
const pair=()=>{const [a,b]=[me,peer.id].sort();return{a,b}};
let look={};
async function refresh(){if(location.hash!=='#dm'||!peer){style.textContent='';return}const id=peer.id,{a,b}=pair();const r=await sb.from('dm_styles').select('*').eq('a',a).eq('b',b).maybeSingle();if(r.error||peer.id!==id)return;look=r.data||{};
 const c=themes[look.theme];style.textContent=c?`#ms [data-id]:not([data-them])>div>div:last-child{background:${c}!important;color:#fff!important}`:'';
 const nick=(id===a?look.nick_a:look.nick_b)||peer.username,name=g('dt').querySelector('span:nth-of-type(2)')?.firstChild;if(name&&name.textContent!==nick)name.textContent=nick}
async function save(values){const r=await sb.from('dm_styles').upsert({...pair(),theme:look.theme||null,nick_a:look.nick_a||null,nick_b:look.nick_b||null,...values});if(r.error)alert(r.error.message);close();refresh()}
function dmMenu(){const s=sheet('@'+peer.username),row=el('div','','display:flex;justify-content:center;gap:12px');
 for(const [n,c] of Object.entries(themes)){const b=el('button','',`width:40px;height:40px;border-radius:50%;border:3px solid var(--line);background:${c||'var(--ink)'}`);b.type='button';b.setAttribute('aria-label',n+' theme');b.onclick=()=>save({theme:n});row.append(b)}s.append(row);
 const nick=(who,label)=>item(s,label,()=>{const col=who===pair().a?'nick_a':'nick_b',v=prompt('Nickname (empty to remove)',look[col]||'');if(v!==null)save({[col]:v.trim().slice(0,30)||null})});
 nick(peer.id,'Nickname for @'+peer.username);nick(me,'My nickname');
 item(s,muted()[peer.id]?'Unmute':'\ud83d\udd15 Mute',()=>toggleMute(peer.id,peer.display_name||peer.username));item(s,'Close',close,true)}
const base=header;header=()=>{base();const b=btn('\ud83c\udfa8',dmMenu);b.setAttribute('aria-label','Chat options');const h=g('dt');h.insertBefore(b,h.lastChild);setTimeout(refresh)};
if(location.hash==='#dm'&&peer)header();
setInterval(()=>{if(!document.hidden)refresh()},5000);addEventListener('hashchange',()=>setTimeout(refresh,300));

// watch parties: reuse the Join button that watch.js draws for DM invites
async function join(text){const row=el('div'),col=el('div');row.dataset.id='0';row.hidden=true;col.append(el('div',text));row.append(col);g('ms').append(row);await new Promise(r=>setTimeout(r,50));const b=row.querySelector('button');row.remove();if(b)b.click();else alert('Watch isn\u2019t ready yet. Try again.')}
async function party(){const link=(prompt('Paste a YouTube or video link')||'').trim();if(!link)return;
 const src=/^https:\/\/\S+\.(mp4|webm|ogg)(\?\S*)?$/i.test(link)?link:link.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/)?.[1];if(!src)return alert('That link can\u2019t be played');
 const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>(n%36).toString(36)).join(''),text='\ud83c\udf7f Watch party: '+src+'.'+code;
 const r=await sb.from('room_messages').insert({room_id:room,body:text});if(r.error)return alert(r.error.message);join(text)}
function cards(){g('rm').querySelectorAll('[data-id]:not([data-wp])').forEach(row=>{row.dataset.wp=1;const b=row.lastChild,text=b.textContent;if(!/^\ud83c\udf7f Watch party: \S+\.[a-z0-9]{8,}$/.test(text))return;
 const card=btn('\ud83c\udf7f Join watch party',e=>{e.stopPropagation();join(text)},true);b.style.cssText='';b.textContent='';b.append(el('span',text,'display:none'),card)})}
new MutationObserver(cards).observe(g('rm'),{childList:true});cards();

// invite links
async function invite(){const r=await sb.from('rooms').select('*').eq('id',room).single();if(r.error)return alert(r.error.message);const x=r.data;if(x.owner!==me)return alert('Only the room\u2019s creator can share an invite link');
 const set=async v=>{const u=await sb.from('rooms').update({invite:v}).eq('id',x.id);if(u.error)alert(u.error.message);return !u.error};
 let code=x.invite;if(!code){code=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>(n%36).toString(36)).join('');if(!await set(code))return}
 const url=location.origin+location.pathname+'?join='+code,s=sheet('Invite link');s.append(el('div',url,'overflow-wrap:anywhere;color:var(--mute)'),el('small','Anyone with this link and a boop account can join.','margin:0'));
 item(s,'Copy link',()=>navigator.clipboard.writeText(url).then(close,()=>alert(url)),true);item(s,'Turn link off',async()=>{if(await set(null))close()});item(s,'Close',close)}
const dots=g('room').firstChild.lastChild,extra=btn('\u2728',()=>{const s=sheet('Room');item(s,'\ud83c\udf7f Watch together',()=>{close();party()},true);item(s,'\ud83d\udd17 Invite link',invite);const name=g('room').querySelector('b span:last-child')?.textContent;item(s,muted()['room'+room]?'Unmute':'\ud83d\udd15 Mute',()=>toggleMute('room'+room,name));item(s,'Close',close)});
extra.setAttribute('aria-label','Room extras');dots.before(extra);

// someone opened an invite link
const code=new URLSearchParams(location.search).get('join');
if(code){history.replaceState(null,'',location.pathname+location.hash);if(confirm('Join the room you were invited to?'))sb.rpc('join_room',{code}).then(r=>{if(r.error)return alert(r.error.message);alert('You joined '+r.data+' \u2661');g('ch').click()})}
})();

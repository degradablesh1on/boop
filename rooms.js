(function rooms(){
if(typeof header!=='function'||typeof head==='undefined')return setTimeout(rooms,100);
let cur=null,live=null;const names={};
document.head.append(el('style','#room.on{position:fixed;inset:0;height:auto;min-height:0;margin:0 auto;padding:12px 16px;overflow:hidden}#room>*{flex:none}#room #rm{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px;padding:10px 0}#rm>*{flex:none}#rm>:first-child{margin-top:auto}#sf,#room form{gap:6px!important}#sf>label,#sf input,#room form input{min-width:0}#sf>button,#room form>button{flex:none;padding:0 14px!important;min-height:48px}'));

// room picture, or a sparkle if there is none
function icon(r,size){const a=el('span',r.avatar_url?'':'\u2728',`flex:none;display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:35%;background:var(--soft) center/cover;font-size:${size/2}px`);if(r.avatar_url)a.style.backgroundImage=bg(r.avatar_url);return a}
function changePic(r,done){const f=el('input');f.type='file';f.accept='image/*';f.onchange=()=>{const file=f.files[0];if(!file)return;const im=new Image();
 im.onload=()=>{const s=Math.min(im.width,im.height),c=el('canvas');c.width=c.height=Math.min(512,s);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,c.width,c.height);URL.revokeObjectURL(im.src);
  c.toBlob(async blob=>{const path=`${me}/room-${r.id}.jpg`;const up=await sb.storage.from('media').upload(path,blob,{upsert:true,contentType:'image/jpeg'});if(up.error)return alert(up.error.message);
   const url=sb.storage.from('media').getPublicUrl(path).data.publicUrl+'?v='+Date.now();const res=await sb.from('rooms').update({avatar_url:url}).eq('id',r.id);if(res.error)return alert(res.error.message);r.avatar_url=url;done()},'image/jpeg',.82)};
 im.src=URL.createObjectURL(file)};f.click()}
function showTitle(){title.textContent='';title.append(icon(cur,40),el('span',cur.name,'min-width:0;overflow-wrap:anywhere'))}

// rooms list on the chats screen
const bar=el('div','','display:flex;justify-content:space-between;align-items:center;margin:8px 0'),list=el('div');
bar.append(el('b','Rooms'),btn('+ New room',async()=>{const name=(prompt('Name your room')||'').trim().slice(0,30);if(!name)return;const r=check(await sb.from('rooms').insert({name}).select().single());if(r)open_(r)}));
head.before(bar,list);
async function load(){const rs=check(await sb.from('rooms').select('*').order('id',{ascending:false}));if(!rs)return;list.textContent=rs.length?'':'No rooms yet \u2661';
 rs.forEach(r=>{const b=el('button','','display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;color:var(--ink);padding:8px 0;text-align:left');b.type='button';b.onclick=()=>open_(r);b.append(icon(r,52),el('b',r.name,'min-width:0;overflow-wrap:anywhere'));list.append(b)})}
function open_(r){cur=r;box.textContent='';showTitle();location.hash='room'}

// room screen
const page=el('main','','text-align:left');page.id='room';
const top_=el('div','','display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line);padding-bottom:10px');
const back=el('a','\u2039');back.className='back';back.href='#chats';back.style.alignSelf='center';const title=el('b','','flex:1;min-width:0;display:flex;align-items:center;gap:10px;font-size:19px');
top_.append(back,title,btn('\u22ef',info));
const box=el('div');box.id='rm';
const form=el('form','','display:flex;gap:8px;padding:8px 0');const input=el('input','','flex:1;min-width:0;height:48px;border:1px solid var(--line);border-radius:99px;padding:0 18px;background:none;color:var(--ink)');input.placeholder='Message\u2026';input.maxLength=1000;
const send=btn('Send',null,true);send.type='submit';send.onpointerdown=e=>e.preventDefault();form.append(input,send);
page.append(top_,box,form);g('chats').after(page);

const toEnd=smooth=>box.scrollTo({top:box.scrollHeight,behavior:smooth?'smooth':'auto'});
const bubble=(body,own)=>el('div',body,'max-width:80%;padding:10px 16px;border-radius:22px;white-space:pre-wrap;overflow-wrap:anywhere;'+(own?'background:var(--ink);color:var(--bg)':'background:var(--soft)'));
const column=own=>el('div','','position:relative;display:flex;flex-direction:column;align-items:'+(own?'flex-end':'flex-start')+(own?'':';padding-left:36px'));
// name on the first message of a group, pfp on the last one
function group(){const rows=[...box.children];rows.forEach((d,i)=>{const who=d.dataset.from;if(!who)return;const name=d.querySelector('small'),pic=d.firstChild;
  name.style.display=rows[i-1]?.dataset.from===who?'none':'';pic.style.visibility=rows[i+1]?.dataset.from===who?'hidden':'visible'})}
// your message shows at once, faded until it is sent
form.onsubmit=async e=>{e.preventDefault();const body=input.value.trim();if(!body||!cur)return;input.value='';input.focus();
 const d=column(true);d.dataset.tmp=body;d.style.cssText+=';opacity:.6;animation:up .2s ease-out';d.append(bubble(body,true));box.querySelector('[data-empty]')?.remove();box.append(d);group();toEnd(true);
 const r=await sb.from('room_messages').insert({room_id:cur.id,body});if(r.error){d.remove();input.value=body;alert('Not sent: '+r.error.message)}else messages()};

// only new messages are added, so the chat never redraws
async function messages(){if(!cur)return;const id=cur.id;const rows=check(await sb.from('room_messages').select('*').eq('room_id',id).order('id',{ascending:false}).limit(100));if(!rows||cur.id!==id)return;
 const need=[...new Set(rows.map(x=>x.from_id))].filter(u=>!names[u]);(await people_(need)).forEach(p=>names[p.id]=p);if(cur.id!==id)return;
 const first=!box.querySelector('[data-id]'),follow=first||box.scrollHeight-box.scrollTop-box.clientHeight<120;let added=false;box.querySelector('[data-empty]')?.remove();
 rows.reverse().forEach(x=>{if(box.querySelector(`[data-id="${x.id}"]`))return;const own=x.from_id===me,p=names[x.from_id]||{username:'someone'};added=true;
  const d=column(own);d.dataset.id=x.id;
  if(!own){d.dataset.from=x.from_id;const pic=pfp(p,28);pic.style.cssText+=';position:absolute;left:0;bottom:0';
   const n=el('small','@'+p.username,'margin:0 10px 2px;color:var(--mute)');n.onclick=async()=>{if(confirm('Report this message from @'+p.username+'?'))check(await sb.from('reports').insert({reported:x.from_id,reason:('Room message: '+x.body).slice(0,200)}))};d.append(pic,n)}
  d.append(bubble(x.body,own));
  const waiting=[...box.querySelectorAll('[data-tmp]')],match=own&&waiting.find(w=>w.dataset.tmp===x.body);
  if(match)match.replaceWith(d);else{if(!first)d.style.animation='up .2s ease-out';box.insertBefore(d,waiting[0]||null)}});
 group();
 if(!box.children.length){const e=el('div','Say hi to the room \u2661');e.dataset.empty=1;box.append(e)}
 if(added&&follow)toEnd(!first)}

// members, add friends, leave or delete
async function info(){const r=cur,owner=r.owner===me;
 const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='rinfo';
 const c=el('div','','width:100%;max-width:400px;max-height:80%;overflow-y:auto;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:20px;text-align:center');o.append(c);o.onclick=e=>{if(e.target===o)o.remove()};document.body.append(o);
 const item=(t,fn,dark)=>{const b=btn(t,fn,dark);b.style.cssText+=';display:block;width:100%;margin-top:8px';c.append(b)};
 const mem=(check(await sb.from('room_members').select('user_id').eq('room_id',r.id))||[]).map(m=>m.user_id);
 const big=icon(r,88);big.style.margin='0 auto 8px';c.append(big,el('b',r.name,'font-size:20px'),el('div',(await people_(mem)).map(p=>'@'+p.username).join(', '),'margin:8px 0;overflow-wrap:anywhere'));
 if(owner){item('Change room picture',()=>changePic(r,()=>{o.remove();showTitle()}));const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];const ps=await people_(f.map(x=>x.from_id===me?x.to_id:x.from_id));
  ps.filter(p=>!mem.includes(p.id)).forEach(p=>item('Add @'+p.username,async()=>{check(await sb.from('room_members').insert({room_id:r.id,user_id:p.id}));o.remove();info()}))}
 item(owner?'Delete room':'Leave room',async()=>{if(!confirm(owner?'Delete this room for everyone?':'Leave this room?'))return;check(owner?await sb.from('rooms').delete().eq('id',r.id):await sb.from('room_members').delete().eq('room_id',r.id).eq('user_id',me));o.remove();location.hash='chats'},true);
 item('Close',()=>o.remove())}

const route=onhashchange;
onhashchange=()=>{document.getElementById('rinfo')?.remove();if(location.hash==='#room'&&me){if(!cur){location.hash='chats';return}g('box').hidden=true;document.querySelectorAll('main').forEach(m=>m.classList.toggle('on',m===page));scrollTo(0,0)}else route()};
function refresh(){if(!me)return;if(!live)live=sb.channel('rooms').on('postgres_changes',{event:'INSERT',schema:'public',table:'room_messages'},()=>{if(location.hash==='#room')messages()}).subscribe();
 if(location.hash==='#chats')load();if(location.hash==='#room')messages()}
addEventListener('hashchange',refresh);refresh();
})();

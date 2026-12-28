(function actions(){
if(typeof chatList!=='function'||!g('rm'))return setTimeout(actions,100);
// age check and privacy page
document.body.append(Object.assign(document.createElement('script'),{src:'legal.js'}));
document.head.append(el('style','#ms [data-id],#rm [data-id]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'));
const chats_=[{box:g('ms'),screen:'#dm',table:'messages',bubble:r=>r.lastChild.lastChild},{box:g('rm'),screen:'#room',table:'room_messages',bubble:r=>r.lastChild}];

// add the quoted message to whatever is sent while replying
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t),c=chats_.find(x=>x.table===t);if(c){const insert=q.insert.bind(q);q.insert=(row,...a)=>{if(c.reply){row={...row,reply:c.reply};c.cancel()}return insert(row,...a)}}return q};

for(const c of chats_){
 const form=c.box.parentElement.querySelector('form');
 c.pin=el('button','','border:0;border-radius:14px;background:var(--soft);color:var(--ink);padding:8px 14px;margin-top:8px;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis');c.pin.type='button';c.pin.hidden=true;c.box.before(c.pin);
 const bar=el('div','','display:flex;align-items:center;gap:8px'),label=el('div','','flex:1;min-width:0;color:var(--mute);overflow:hidden;white-space:nowrap;text-overflow:ellipsis');bar.hidden=true;
 c.cancel=()=>{c.reply=null;bar.hidden=true;bar.style.display='none'};const x=btn('\u2715',c.cancel);x.type='button';bar.append(label,x);c.cancel();form.before(bar);
 c.quote=r=>{c.reply=r;label.textContent='\u21a9 '+r.name+': '+r.text;bar.hidden=false;bar.style.display='flex';form.querySelector('input:not([type=file])').focus()};

 // show quotes and pins, and drop unsent messages
 let busy=false;
 c.sync=async()=>{const rows=[...c.box.querySelectorAll('[data-id]')];if(busy||location.hash!==c.screen||!rows.length)return;busy=true;
  const r=await from(c.table).select('id,reply,pinned').in('id',rows.map(x=>x.dataset.id));busy=false;if(r.error)return;
  let pinned=null;
  for(const row of rows){const m=r.data.find(x=>x.id==row.dataset.id);if(!m){row.remove();continue}
   row.dataset.pinned=m.pinned?'1':'';if(m.pinned)pinned=row;
   if(m.reply&&!row.querySelector('[data-quote]')){const b=c.bubble(row),q=el('div','\u21a9 '+m.reply.name+': '+m.reply.text,'max-width:220px;font-size:13px;color:var(--mute);border-left:3px solid var(--line);padding:2px 8px;margin-bottom:2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis');q.dataset.quote=1;b.before(q)}}
  c.pin.hidden=!pinned;if(pinned){c.pin.textContent='\ud83d\udccc '+(c.bubble(pinned).textContent||'Photo');c.pin.onclick=()=>pinned.scrollIntoView({block:'center',behavior:'smooth'})}};
 new MutationObserver(()=>{clearTimeout(c.t);c.t=setTimeout(c.sync,150)}).observe(c.box,{childList:true});

 // press and hold a message
 c.box.addEventListener('contextmenu',e=>{const row=e.target.closest('[data-id]');if(!row||!c.bubble(row).contains(e.target))return;e.preventDefault();menu(c,row)})}

const close=()=>document.getElementById('act')?.remove();
// other people's rows are marked, so anything unmarked is yours
function menu(c,row){close();const id=row.dataset.id,b=c.bubble(row),text=(b.textContent||'\ud83d\udcf7 Photo'),own=!row.dataset.them&&!row.dataset.from;
 const name=own?prof.username:c.table==='messages'?peer.username:(row.querySelector('small')?.textContent||'').replace('@','');
 const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='act';
 const s=el('div','','width:100%;max-width:400px;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:16px 20px 24px;display:flex;flex-direction:column;gap:8px');o.append(s);o.onclick=e=>{if(e.target===o)close()};document.body.append(o);
 const item=(t,fn,dark)=>s.append(btn(t,async()=>{close();await fn()},dark));
 item('\u21a9 Reply',()=>c.quote({name,text:text.slice(0,80)}));
 item(row.dataset.pinned?'Unpin':'\ud83d\udccc Pin',async()=>{const r=await from(c.table).update({pinned:!row.dataset.pinned}).eq('id',id);if(r.error)alert(r.error.message);else c.sync()});
 if(!b.querySelector('img,video'))item('Copy',()=>navigator.clipboard.writeText(text).catch(()=>{}));
 // unsending also deletes the photo or video file
 if(own)item('Unsend',async()=>{if(!confirm('Unsend this message for everyone?'))return;const old=await from(c.table).select('*').eq('id',id).single();
  const files=[old.data?.image,old.data?.video].filter(Boolean);
  const r=await from(c.table).delete().eq('id',id);if(r.error)return alert(r.error.message);
  if(files.length){const gone=await sb.storage.from('chat').remove(files);if(gone.error)alert('Message unsent, but its file could not be deleted.')}row.remove();c.sync()},true)}
addEventListener('hashchange',()=>{close();chats_.forEach(c=>{c.cancel();c.pin.hidden=true;setTimeout(c.sync,400)})});
// check for pins and unsent messages while a chat is open
setInterval(()=>{if(!document.hidden)chats_.forEach(c=>c.sync())},4000);
})();

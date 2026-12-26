(function extras(){
if(typeof chatList!=='function'||!g('rm'))return setTimeout(extras,100);
if(!me)return setTimeout(extras,500);
let room=null,target=null,channel=null,current='',sent=0,members=[];
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};
document.head.append(el('style','[data-react]::after{content:attr(data-react);display:block;width:max-content;margin:6px 0 -2px;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:1px 8px;font-size:13px}'));
const chats_=[{kind:'dm',screen:'#dm',box:g('ms'),bubble:r=>r.lastChild.lastChild},{kind:'room',screen:'#room',box:g('rm'),bubble:r=>r.lastChild}];
const here=()=>chats_.find(c=>c.screen===location.hash);

// reactions
async function reactions(){const c=here();if(!c||document.hidden)return;const rows=[...c.box.querySelectorAll('[data-id]')];if(!rows.length)return;
 const r=await sb.from('reactions').select('msg_id,emoji').eq('kind',c.kind).in('msg_id',rows.map(x=>x.dataset.id));if(r.error)return;
 for(const row of rows){const count={};r.data.filter(x=>x.msg_id==row.dataset.id).forEach(x=>count[x.emoji]=(count[x.emoji]||0)+1);const b=c.bubble(row),text=Object.entries(count).map(([e,n])=>n>1?e+' '+n:e).join(' ');
  if(text)b.dataset.react=text;else delete b.dataset.react}}
async function react(c,id,emoji){const mine_=await sb.from('reactions').select('emoji').eq('kind',c.kind).eq('msg_id',id).eq('user_id',me).maybeSingle();
 const r=mine_.data?.emoji===emoji?await sb.from('reactions').delete().eq('kind',c.kind).eq('msg_id',id).eq('user_id',me):await sb.from('reactions').upsert({kind:c.kind,msg_id:id,user_id:me,emoji});
 if(r.error)alert(r.error.message);else reactions()}
// add an emoji row to the press and hold menu
for(const c of chats_)c.box.addEventListener('contextmenu',e=>{const row=e.target.closest('[data-id]');target=row?{c,id:row.dataset.id}:null},true);
new MutationObserver(()=>{const sheet=document.getElementById('act')?.firstChild;if(!sheet||!target||sheet.dataset.emoji)return;sheet.dataset.emoji=1;const t=target;
 const line=el('div','','display:flex;justify-content:space-between');for(const emoji of ['\u2764\ufe0f','\ud83d\ude02','\ud83d\ude2d','\ud83d\ude2e','\ud83d\udd25','\ud83d\udc4d']){const b=btn(emoji,()=>{document.getElementById('act').remove();react(t.c,t.id,emoji)});b.style.cssText+=';font-size:24px;padding:8px';line.append(b)}sheet.prepend(line)}).observe(document.body,{childList:true});

// typing and @mentions
for(const c of chats_){const form=c.box.parentElement.querySelector('form'),input=form.querySelector('input:not([type=file])');
 c.typing=el('small','','margin:0;min-height:16px;color:var(--mute)');c.hints=el('div','','display:flex;gap:6px;overflow-x:auto');form.before(c.typing,c.hints);
 input.addEventListener('input',()=>{if(channel&&input.value&&Date.now()-sent>2000){sent=Date.now();channel.send({type:'broadcast',event:'typing',payload:{name:prof.username}})}
  if(c.kind!=='room')return;c.hints.textContent='';const m=input.value.match(/@([a-z0-9_]*)$/i);if(!m)return;
  members.filter(p=>p.username.startsWith(m[1].toLowerCase())).forEach(p=>{const b=btn('@'+p.username,()=>{input.value=input.value.replace(/@[a-z0-9_]*$/i,'@'+p.username+' ');c.hints.textContent='';input.focus()});b.type='button';b.style.flex='none';c.hints.append(b)})});
 form.addEventListener('submit',()=>c.hints.textContent='');
 new MutationObserver(()=>{if(c.kind==='room')mentions();clearTimeout(c.t);c.t=setTimeout(reactions,200)}).observe(c.box,{childList:true})}
// make @names stand out
function mentions(){g('rm').querySelectorAll('[data-id]:not([data-at])').forEach(row=>{row.dataset.at=1;const b=row.lastChild,text=b.textContent;if(b.querySelector('img')||!/@[a-z0-9_]{3}/i.test(text))return;
 b.textContent='';text.split(/(@[a-z0-9_]{3,})/i).forEach(part=>{b.append(part.startsWith('@')?el('b',part,'text-decoration:underline'):part)});
 if(text.toLowerCase().split(/[^a-z0-9_@]+/).includes('@'+prof.username))b.style.outline='3px solid #f5b942'})}

// join the typing channel of the open chat
async function join(){const c=here();const key=!c?'':c.kind==='dm'?(peer?'dm:'+[me,peer.id].sort().join():''):(room?'room:'+room:'');
 if(key===current)return;current=key;if(channel){sb.removeChannel(channel);channel=null}chats_.forEach(x=>{x.typing.textContent='';x.hints.textContent=''});if(!key)return;
 channel=sb.channel('typing:'+key).on('broadcast',{event:'typing'},({payload})=>{c.typing.textContent=String(payload.name).slice(0,20)+' is typing\u2026';clearTimeout(c.gone);c.gone=setTimeout(()=>c.typing.textContent='',3000)}).subscribe();
 if(c.kind==='room'){const m=await sb.from('room_members').select('user_id').eq('room_id',room);members=(await people_((m.data||[]).map(x=>x.user_id).filter(x=>x!==me)))}}
addEventListener('hashchange',()=>setTimeout(join,500));setInterval(join,1500);setInterval(reactions,4000);
})();

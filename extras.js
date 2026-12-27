(function extras(){
if(typeof chatList!=='function'||!g('rm'))return setTimeout(extras,100);
if(!me)return setTimeout(extras,500);
let room=null,target=null,channel=null,current='',sent=0,members=[];
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};
// the reaction pill hangs off the bottom edge of the bubble
document.head.append(el('style','[data-react]{position:relative;margin-bottom:22px!important}[data-react]::after{content:attr(data-react);position:absolute;top:100%;margin-top:-6px;left:10px;white-space:nowrap;background:var(--bg);color:var(--ink);border:2px solid var(--ink);border-radius:99px;padding:1px 9px;font-size:15px;line-height:1.5;z-index:1}[data-id]:not([data-them]):not([data-from]) [data-react]::after{left:auto;right:10px}'));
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

// every emoji: a grid, plus a box for any emoji from your keyboard
const split=s=>[...new Intl.Segmenter().segment(s)].map(x=>x.segment);
const many=split('😀😃😄😁😆😅🤣😂🙂😉😊😇🥰😍🤩😘😋😛😜🤪🤗🤭🤫🤔🤐😐😑😶😏😒🙄😬😌😔😪😴😷🤒🤢🥵🥶😵🤯🤠🥳😎🤓😕😟😮😲😳🥺😨😰😢😭😱😤😡🤬💀💩🤡👻👽🫠🫡🙈👍👎👏🙌🙏🤝✌️🤞🫶👌🤌👋💪👀❤️🧡💛💚💙💜🖤🤍💔💕💖💯✨🔥🎉🎀🌸🌙⭐🌈🍕🍓🎮🎵🍿🐱🐶🐸🐰');
function picker(t){const o=el('div','','position:fixed;inset:0;z-index:26;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');const s=el('div','','width:100%;max-width:400px;height:55%;display:flex;flex-direction:column;gap:10px;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:16px');o.append(s);o.onclick=e=>{if(e.target===o)o.remove()};
 const done=e=>{o.remove();react(t.c,t.id,e)};const any=el('input','','flex:none;height:44px;border:1.5px solid var(--line);border-radius:99px;padding:0 16px;background:none;color:var(--ink)');any.placeholder='Or type any emoji';
 any.oninput=()=>{const e=split(any.value).find(x=>/\p{Extended_Pictographic}/u.test(x));if(e&&e.length<=8)done(e)};
 const grid=el('div','','display:grid;grid-template-columns:repeat(7,1fr);overflow-y:auto');many.forEach(e=>{const b=el('button',e,'border:0;background:none;font-size:28px;padding:6px 0');b.type='button';b.onclick=()=>done(e);grid.append(b)});
 s.append(any,grid);document.body.append(o);addEventListener('hashchange',()=>o.remove(),{once:true})}
for(const c of chats_)c.box.addEventListener('contextmenu',e=>{const row=e.target.closest('[data-id]');target=row?{c,id:row.dataset.id}:null},true);
new MutationObserver(()=>{const sheet=document.getElementById('act')?.firstChild;if(!sheet||!target||sheet.dataset.emoji)return;sheet.dataset.emoji=1;const t=target;
 const line=el('div','','display:flex;justify-content:space-between');const add=(label,fn)=>{const b=btn(label,()=>{document.getElementById('act').remove();fn()});b.style.cssText+=';font-size:22px;padding:8px';line.append(b)};
 for(const e of split('❤️😂😭😮🔥👍'))add(e,()=>react(t.c,t.id,e));add('\uff0b',()=>picker(t));sheet.prepend(line)}).observe(document.body,{childList:true});

// quoted replies: a label, then the old message faded beside a bar
function quotes(c){c.box.querySelectorAll('[data-quote]:not([data-styled])').forEach(q=>{q.dataset.styled=1;const m=q.textContent.match(/^\u21a9 (.*?): ([\s\S]*)$/);if(!m)return;
 const row=q.closest('[data-id]'),own=!row.dataset.them&&!row.dataset.from,name=m[1];
 const label=own?(name===prof.username?'You replied to yourself':'You replied'):name===prof.username?'Replied to you':'Replied to @'+name;
 q.textContent='';q.style.cssText='display:flex;flex-direction:column;gap:4px;margin-bottom:2px;align-items:'+(own?'flex-end':'flex-start');
 const old=el('div',m[2],'max-width:220px;background:var(--soft);color:var(--mute);border-radius:20px;padding:8px 14px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;border-'+(own?'right':'left')+':4px solid var(--line)');
 q.append(el('small',label,'margin:0;color:var(--mute)'),old)})}
for(const c of chats_)new MutationObserver(()=>quotes(c)).observe(c.box,{childList:true,subtree:true});

// typing and @mentions
for(const c of chats_){const form=c.box.parentElement.querySelector('form'),input=form.querySelector('input:not([type=file])');
 c.typing=el('small','','margin:0;min-height:16px;color:var(--mute)');c.hints=el('div','','display:flex;gap:6px;overflow-x:auto');form.before(c.typing,c.hints);
 input.addEventListener('input',()=>{if(channel&&input.value&&Date.now()-sent>2000){sent=Date.now();channel.send({type:'broadcast',event:'typing',payload:{name:prof.username}})}
  if(c.kind!=='room')return;c.hints.textContent='';const m=input.value.match(/@([a-z0-9_]*)$/i);if(!m)return;
  members.filter(p=>p.username.startsWith(m[1].toLowerCase())).forEach(p=>{const b=btn('@'+p.username,()=>{input.value=input.value.replace(/@[a-z0-9_]*$/i,'@'+p.username+' ');c.hints.textContent='';input.focus()});b.type='button';b.style.flex='none';c.hints.append(b)})});
 form.addEventListener('submit',()=>c.hints.textContent='');
 new MutationObserver(()=>{if(c.kind==='room')mentions();clearTimeout(c.t);c.t=setTimeout(reactions,200)}).observe(c.box,{childList:true})}
function mentions(){g('rm').querySelectorAll('[data-id]:not([data-at])').forEach(row=>{row.dataset.at=1;const b=row.lastChild,text=b.textContent;if(b.querySelector('img')||!/@[a-z0-9_]{3}/i.test(text))return;
 b.textContent='';text.split(/(@[a-z0-9_]{3,})/i).forEach(part=>{b.append(part.startsWith('@')?el('b',part,'text-decoration:underline'):part)});
 if(text.toLowerCase().split(/[^a-z0-9_@]+/).includes('@'+prof.username))b.style.outline='3px solid #f5b942'})}

async function join(){const c=here();const key=!c?'':c.kind==='dm'?(peer?'dm:'+[me,peer.id].sort().join():''):(room?'room:'+room:'');
 if(key===current)return;current=key;if(channel){sb.removeChannel(channel);channel=null}chats_.forEach(x=>{x.typing.textContent='';x.hints.textContent=''});if(!key)return;
 channel=sb.channel('typing:'+key).on('broadcast',{event:'typing'},({payload})=>{c.typing.textContent=String(payload.name).slice(0,20)+' is typing\u2026';clearTimeout(c.gone);c.gone=setTimeout(()=>c.typing.textContent='',3000)}).subscribe();
 if(c.kind==='room'){const m=await sb.from('room_members').select('user_id').eq('room_id',room);members=(await people_((m.data||[]).map(x=>x.user_id).filter(x=>x!==me)))}}
addEventListener('hashchange',()=>setTimeout(join,500));setInterval(join,1500);setInterval(reactions,4000);
})();

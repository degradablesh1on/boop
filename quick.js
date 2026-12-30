(function quick(){
if(!document.getElementById('rm'))return setTimeout(quick,100);
// room extras, DM themes, mute, invite links, and chat beside games and videos
for(const src of ['more.js','sidechat.js'])document.body.append(Object.assign(document.createElement('script'),{src}));
const split=s=>[...new Intl.Segmenter().segment(s)].map(x=>x.segment).filter(x=>/\p{Extended_Pictographic}/u.test(x)&&x.length<=8);
const favs=()=>{const saved=split(localStorage.getItem('boop-favs')||'');return saved.length?saved:split('\u2764\ufe0f\ud83d\ude02\ud83d\ude2d\ud83d\ude2e\ud83d\udd25\ud83d\udc4d')};
const kind=box=>box.id==='ms'?'dm':'room';
const bubbleOf=(box,row)=>box.id==='ms'?row.lastChild.lastChild:row.lastChild;
// react with an emoji, or take it back if it is already yours
async function react(box,row,emoji){const k=kind(box),id=row.dataset.id,bubble=bubbleOf(box,row);
 const old=await sb.from('reactions').select('emoji').eq('kind',k).eq('msg_id',id).eq('user_id',me).maybeSingle();
 const undo=old.data?.emoji===emoji;
 const r=undo?await sb.from('reactions').delete().eq('kind',k).eq('msg_id',id).eq('user_id',me):await sb.from('reactions').upsert({kind:k,msg_id:id,user_id:me,emoji});
 if(r.error)return alert(r.error.message);if(undo)delete bubble.dataset.react;else bubble.dataset.react=emoji}

let target=null,last=null,when=0;
for(const box of [g('ms'),g('rm')]){
 box.addEventListener('contextmenu',e=>{const row=e.target.closest('[data-id]');target=row?{box,row}:null},true);
 // double tap a message to react with your first emoji
 box.addEventListener('click',e=>{const row=e.target.closest('[data-id]');if(!row||e.target.tagName==='IMG'||!bubbleOf(box,row).contains(e.target))return;
  if(last===row&&Date.now()-when<350){last=null;react(box,row,favs()[0])}else{last=row;when=Date.now()}})}

// your own emojis in the press and hold menu
new MutationObserver(()=>setTimeout(()=>{const sheet=document.getElementById('act')?.firstChild;if(!sheet?.dataset.emoji||sheet.dataset.mine||!target)return;sheet.dataset.mine=1;
 const line=sheet.firstChild,more=line.lastChild,t=target;line.textContent='';line.style.flexWrap='wrap';
 const add=(label,fn)=>{const b=btn(label,fn);b.style.cssText+=';font-size:22px;padding:8px';line.append(b)};
 favs().slice(0,6).forEach(e=>add(e,()=>{document.getElementById('act').remove();react(t.box,t.row,e)}));line.append(more);
 const edit=btn('\u270f\ufe0f Edit my emojis',()=>{const text=prompt('Type up to 6 emojis. The first one is your double tap.',favs().join(''));if(text===null)return;
  localStorage.setItem('boop-favs',split(text).slice(0,6).join(''));document.getElementById('act').remove()});
 edit.style.cssText+=';font-size:13px';line.after(edit)},0)).observe(document.body,{childList:true});
})();

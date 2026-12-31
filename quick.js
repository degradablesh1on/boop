(function quick(){
if(!document.getElementById('rm'))return setTimeout(quick,100);
// games and watch parties: video or board on top, chat takes the rest
const P='#party.on',G='#game.on',T=':has(form[data-side] input:focus)',CHAT='>div:has(>form[data-side])',B='>div:has(>button[aria-label])';
document.head.append(el('style',
 `${P},${G}{position:fixed;inset:0;height:auto;min-height:0;margin:0 auto;padding:10px 16px;overflow-y:auto}${P}>*,${G}>*{flex:none}`+
 `${P}${CHAT},${G}${CHAT}{flex:1 0 140px;min-height:0;margin-top:6px!important}${P}${CHAT}>div:first-of-type,${G}${CHAT}>div:first-of-type{flex:1 1 0;height:auto!important;min-height:0}`+
 // while typing: only the video or board, the chat and the message box
 // (!important because these elements set display and size on themselves)
 `${P}${T}>div:has(>button):not(:has(>form)),${P}${T}>div:has(>.back),${P}${T}>[data-full],${P}${T}${CHAT}>small{display:none!important}${P}${T}{padding-top:4px;padding-bottom:4px}`+
 `${P}${T}>div:has(.screen){width:240px!important;max-width:100%;height:135px;flex:none;margin:0 auto;border-radius:14px!important}${P}${T}${CHAT},${G}${T}${CHAT}{flex:1 0 90px}`+
 `${G}${T}>div:not(:has(>button[aria-label])):not(:has(>form)),${G}${T}>button,${G}${T}${CHAT}>small,${G}${T}>.back{display:none!important}${G}${T}{padding-top:4px;padding-bottom:4px}${G}${T}>h1{font-size:14px;margin:0 0 2px}`+
 `${G}${T}${B}{grid-template-columns:repeat(3,36px)!important;gap:4px!important;margin:0!important;justify-content:center}${G}${T}${B}>button{height:36px!important;font-size:18px!important;border-width:2px!important;border-radius:10px!important;padding:0}`+
 `${G}${T}>div:has(>button[aria-label]:nth-child(10)){grid-template-columns:repeat(7,20px)!important;padding:3px!important;gap:2px!important}${G}${T}>div:has(>button[aria-label]:nth-child(10))>button{height:20px!important;font-size:11px!important;border-radius:50%!important}`+
 '[data-dot]::after{content:"";position:absolute;top:0;right:0;width:13px;height:13px;border-radius:50%;background:#ff3b30;border:2px solid #fff}'));
// full screen: red dot on the chat button when a message arrives while the chat is hidden
const chatButton=()=>[...(document.fullscreenElement?.querySelectorAll('button')||[])].find(b=>b.textContent==='\ud83d\udcac');
new MutationObserver(changes=>{const full=document.fullscreenElement;if(!full)return;const panel=full.querySelector('form[data-side]')?.parentElement;if(!panel||panel.style.display!=='none')return;
 const list=panel.querySelector('div');if(changes.some(c=>c.target===list&&[...c.addedNodes].some(n=>n.style?.alignSelf==='flex-start')))chatButton()?.setAttribute('data-dot','')}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b===chatButton())b.removeAttribute('data-dot')});
document.addEventListener('fullscreenchange',()=>document.querySelectorAll('[data-dot]').forEach(b=>b.removeAttribute('data-dot')));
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

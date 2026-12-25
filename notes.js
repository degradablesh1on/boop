(function boot(){
if(typeof chatList!=='function')return setTimeout(boot,100);
for(const k in chats)delete chats[k];
const prev=new Audio();
const safe=u=>/^https:\/\//.test(u||'')?u:'';
document.head.append(el('style','#ov>div>*{flex:none}#dm.on{position:fixed;inset:0;height:auto;margin:0 auto;overflow:hidden}#dm #ms{touch-action:pan-y;-webkit-overflow-scrolling:touch}'));
// stay where the person scrolled when the browser bar or keyboard resizes the screen
let atEnd=true,pos=0;
g('ms').addEventListener('scroll',()=>{const m=g('ms');pos=m.scrollTop;atEnd=m.scrollHeight-m.scrollTop-m.clientHeight<60});
addEventListener('resize',()=>{const m=g('ms');m.scrollTop=atEnd?m.scrollHeight:pos});
const field=(ph)=>{const i=el('input','','flex:1;min-width:0;height:46px;border:1px solid var(--line);border-radius:99px;padding:0 16px;background:none;color:var(--ink)');i.placeholder=ph;return i};
const sheet=(full)=>{close();const o=el('div','','position:fixed;inset:0;z-index:20;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='ov';
 const c=el('div','','width:100%;max-width:400px;max-height:100%;overflow-y:auto;background:var(--bg);color:var(--ink);padding:20px 20px 28px;display:flex;flex-direction:column;align-items:center;gap:18px;'+(full?'height:100%':'border-radius:28px 28px 0 0'));
 o.append(c);o.onclick=e=>{if(e.target===o)close()};document.body.append(o);const x=btn('\u2715',close);x.style.alignSelf='flex-start';c.append(x);return c};
function close(){prev.pause();document.getElementById('ov')?.remove()}
addEventListener('hashchange',close);

function songCard(s,auto){const d=el('div','','display:flex;align-items:center;gap:12px;width:100%;background:var(--soft);border-radius:20px;padding:10px 14px;text-align:left');
 const b=btn('\u25b6',()=>{if(prev.src===safe(s.p)&&!prev.paused)prev.pause();else start()});b.style.background='var(--bg)';b.setAttribute('aria-label','Play or pause preview');
 const start=()=>{au.pause();prev.src=safe(s.p);prev.onplay=()=>b.textContent='\u275a\u275a';prev.onpause=()=>b.textContent='\u25b6';prev.play().catch(()=>{})};
 const t=el('div','','flex:1;min-width:0');const a=el('a','Listen on Apple Music','font-size:12px');a.href=safe(s.u);a.target='_blank';a.rel='noopener';
 t.append(el('div',s.t,'font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis'),el('div',s.a,'color:var(--mute);font-size:13px'),a);d.append(b,t);if(auto)start();return d}

const itunes=term=>new Promise((res,rej)=>{const cb='it'+Date.now(),s=document.createElement('script');window[cb]=d=>{res(d.results);delete window[cb];s.remove()};s.onerror=()=>{s.remove();rej()};s.src=`https://itunes.apple.com/search?media=music&entity=song&limit=8&term=${encodeURIComponent(term)}&callback=${cb}`;document.body.append(s)});
function picker(box,pick){box.textContent='';const f=el('form','','display:flex;gap:8px;width:100%');const i=field('Search a song');const go=btn('Search');go.type='submit';const r=el('div','','width:100%');f.append(i,go);box.append(f,r);
 f.onsubmit=async e=>{e.preventDefault();if(!i.value.trim())return;r.textContent='Searching\u2026';try{const list=await itunes(i.value);r.textContent=list.length?'':'No songs found';list.filter(x=>x.previewUrl).forEach(x=>{const b=btn(x.trackName+' \u00b7 '+x.artistName,()=>{box.textContent='';pick({t:x.trackName,a:x.artistName,p:x.previewUrl,u:x.trackViewUrl})});b.style.cssText+=';width:100%;text-align:left;margin-top:6px';r.append(b)})}catch{r.textContent='Search failed. Try again.'}};i.focus()}

function compose(old){const c=sheet(true);let song=old?.song||null;
 const t=el('textarea','','width:240px;border:1px solid var(--line);border-radius:24px;background:var(--bg);color:var(--ink);font:inherit;text-align:center;padding:14px;resize:none;margin-top:4vh');t.maxLength=60;t.rows=3;t.placeholder='Share a thought\u2026';t.value=old?.body||'';
 const chosen=el('div','','width:100%'),find_=el('div','','width:100%');const add=btn('',()=>{if(song){song=null;prev.pause();show_()}else picker(find_,s=>{song=s;show_(true)})});
 const show_=auto=>{chosen.textContent='';add.textContent=song?'Remove music':'\u266b Add music';if(song)chosen.append(songCard(song,auto))};show_();
 c.append(t,pfp(prof,100),chosen,add,find_,btn('Share',async()=>{const body=t.value.trim();if(!body&&!song)return;check(await sb.from('notes').upsert({user_id:me,body,song}));close();chatList()},true));
 if(old)c.append(btn('Delete note',async()=>{check(await sb.from('notes').delete().eq('user_id',me));close();chatList()}))}

function view(p,n){const c=sheet();c.append(pfp(p,88),el('div',p.username+' \u00b7 '+ago(n.created_at),'color:var(--mute);margin-top:-8px'));
 if(n.body)c.append(el('div',n.body,'font-size:20px;text-align:center;overflow-wrap:anywhere;padding:0 8px'));if(n.song)c.append(songCard(n.song,true));
 const f=el('form','','display:flex;gap:8px;width:100%');const i=field('Reply\u2026');i.maxLength=1000;const s=btn('Send',null,true);s.type='submit';f.append(i,s);c.append(f);
 f.onsubmit=async e=>{e.preventDefault();const body=i.value.trim();if(!body)return;const r=await sb.from('messages').insert({to_id:p.id,body,note:{text:n.body,song:n.song}});if(r.error)return alert(r.error.message);close();openDM(p)}}

// chat list: show the saved copy at once, then refresh
let cache=null;
function draw({ps,msgs,active}){const last=p=>msgs.find(m=>m.from_id===p.id||m.to_id===p.id);ps.sort((a,b)=>(last(b)?.id||0)-(last(a)?.id||0));
 const c=g('cl');c.textContent=ps.length?'':'No friends yet. Tap Find to add some.';notes.textContent='';
 const add=(p,n,label,fn)=>{const b=el('button','','flex:none;width:100px;border:0;background:none;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:4px');b.type='button';b.onclick=fn;
  const bubble=el('span','','display:block;width:100%;border:1px solid var(--line);border-radius:14px;padding:4px 8px;font-size:12px');
  const line=(t,css)=>bubble.append(el('span',t,'display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;'+(css||'')));
  if(n?.body)line(n.body,'font-weight:700');if(n?.song)line('\u266b '+n.song.t,'color:var(--mute)');if(!n)line('Note\u2026');
  b.append(bubble,pfp(p,62),el('small',label,'margin:0'));notes.append(b)};
 const own=active.find(n=>n.user_id===me);add(prof,own,'Your note',()=>compose(own));active.forEach(n=>{const p=ps.find(x=>x.id===n.user_id);if(p)add(p,n,p.username,()=>view(p,n))});
 ps.forEach(p=>{const m=last(p),row=el('button','','display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;color:var(--ink);padding:8px 0;text-align:left');row.type='button';row.onclick=()=>openDM(p);
  const t=el('span','','flex:1;min-width:0');t.append(el('b',p.display_name||p.username,'display:block'),el('span',m?`${m.from_id===me?'You: ':''}${m.body.slice(0,28)} \u00b7 ${ago(m.created_at)}`:'Say hi \u2661','display:block;color:var(--mute);overflow:hidden;white-space:nowrap;text-overflow:ellipsis'));
  row.append(pfp(p,56),t);c.append(row)});search.oninput()}
chatList=async()=>{if(cache)draw(cache);
 const [f,m,n]=await Promise.all([sb.from('friends').select('*').eq('accepted',true),sb.from('messages').select('*').or(`from_id.eq.${me},to_id.eq.${me}`).order('id',{ascending:false}).limit(200),sb.from('notes').select('*').gt('created_at',new Date(Date.now()-864e5).toISOString())]);
 if(!check(f))return;const ps=await people_(f.data.map(r=>r.from_id===me?r.to_id:r.from_id));cache={ps,msgs:m.data||[],active:n.data||[]};draw(cache)};

// DM: only new messages are added, the chat is never redrawn
const saved={};
function noteReply(x,own){const d=el('div','','display:flex;flex-direction:column;gap:4px;align-items:'+(own?'flex-end':'flex-start'));
 const stack=el('div','','display:flex;flex-direction:column;align-items:center;max-width:220px');
 const bubble=el('div','','background:var(--soft);border-radius:22px;padding:10px 16px;text-align:center;overflow-wrap:anywhere;margin-bottom:-8px;position:relative;z-index:1');
 if(x.note.text)bubble.append(el('div',x.note.text,'font-weight:700'));if(x.note.song)bubble.append(el('div','\u266b '+x.note.song.t,'font-size:13px'),el('div',x.note.song.a,'font-size:12px;color:var(--mute)'));
 stack.append(bubble,pfp(own?peer:prof,72));d.append(el('small',own?'You replied to their note':'Replied to your note','margin:0'),stack);return d}
function bubbleRow(x,own){const line=el('div','','display:flex;align-items:flex-end;gap:8px;'+(own?'justify-content:flex-end':''));
 if(!own){line.dataset.them=1;line.append(pfp(peer,28))}
 const col=el('div','','display:flex;flex-direction:column;gap:4px;max-width:75%;align-items:'+(own?'flex-end':'flex-start'));
 if(x.note)col.append(noteReply(x,own));
 col.append(el('div',x.body,'padding:10px 16px;border-radius:22px;white-space:pre-wrap;overflow-wrap:anywhere;'+(own?'background:var(--ink);color:var(--bg)':'background:var(--soft)')));line.append(col);return line}
const toEnd=smooth=>{const m=g('ms');m.scrollTo({top:m.scrollHeight,behavior:smooth?'smooth':'auto'})};
function render(list){const box=g('ms');if(box.dataset.p!==peer.id){box.textContent='';box.dataset.p=peer.id}
 const first=!box.querySelector('[data-id]'),follow=first||atEnd;let added=false;
 box.querySelector('[data-empty]')?.remove();
 list.forEach(x=>{if(box.querySelector(`[data-id="${x.id}"]`))return;const own=x.from_id===me,row=bubbleRow(x,own);row.dataset.id=x.id;added=true;
  const waiting=[...box.querySelectorAll('[data-tmp]')];const match=own&&waiting.find(w=>w.dataset.tmp===x.body);
  if(match)match.replaceWith(row);else{if(!first)row.style.animation='up .2s ease-out';box.insertBefore(row,waiting[0]||null)}});
 const rows=[...box.children];rows.forEach((r,i)=>{if(r.dataset.them)r.firstChild.style.visibility=rows[i+1]?.dataset.them?'hidden':'visible'});
 if(!rows.length){const e=el('div','No messages yet. Say hi \u2661');e.dataset.empty=1;box.append(e)}
 if(added&&follow)toEnd(!first)}
messages=async()=>{if(!peer)return;const id=peer.id;if(saved[id]&&!g('ms').querySelector('[data-id]'))render(saved[id]);
 const list=check(await sb.from('messages').select('*').or(mine(id)).order('id',{ascending:false}).limit(100));if(!list||peer.id!==id)return;saved[id]=list.reverse();render(saved[id])};
// show your message at once, keep the keyboard open
g('sf').querySelector('button').onpointerdown=e=>e.preventDefault();
g('sf').onsubmit=async e=>{e.preventDefault();const t=g('mi').value.trim();if(!t||!peer)return;g('mi').value='';g('mi').focus();
 const to=peer.id,row=bubbleRow({body:t},true);row.dataset.tmp=t;row.style.cssText+=';opacity:.6;animation:up .2s ease-out';
 g('ms').querySelector('[data-empty]')?.remove();g('ms').append(row);toEnd(true);
 const r=await sb.from('messages').insert({to_id:to,body:t});
 if(r.error){row.remove();g('mi').value=t;say('Not sent. Check your connection and that you\u2019re still friends.')}else messages()};

// profile song
const setSong=s=>{if(!s)return;au.preload='none';au.src=safe(s.p);g('sn').textContent='\u266b '+s.t+' \u00b7 '+s.a};
const baseFill=fill;fill=p=>{baseFill(p);setSong(p.song)};if(prof)setSong(prof.song);
const old=g('mf').parentElement,slot=el('div','','width:100%');const choose=btn('\u266b Pick a song',()=>picker(slot,async s=>{const r=await sb.from('profiles').update({song:s}).eq('id',me);if(r.error)return say(r.error.message);prof.song=s;setSong(s);slot.append(songCard(s));say('Song saved \u2661')}));old.replaceWith(choose,slot);
const theirs=el('div');g('vb').after(theirs);
addEventListener('hashchange',async()=>{if(location.hash!=='#view')return;theirs.textContent='';const name=g('vu').textContent.slice(1);const r=await sb.from('profiles').select('song').eq('username',name).single();if(r.data?.song&&g('vu').textContent.slice(1)===name){theirs.textContent='';theirs.append(songCard(r.data.song))}});
if(location.hash==='#chats')chatList();
})();

(function boot(){
if(typeof chatList!=='function')return setTimeout(boot,100);
const prev=new Audio();
const safe=u=>/^https:\/\//.test(u||'')?u:'';
const sheet=(full)=>{close();const o=el('div','','position:fixed;inset:0;z-index:20;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='ov';
 const c=el('div','','width:100%;max-width:400px;max-height:100%;overflow-y:auto;background:var(--bg);color:var(--ink);padding:20px;display:flex;flex-direction:column;align-items:center;gap:12px;'+(full?'height:100%':'border-radius:28px 28px 0 0'));
 o.append(c);o.onclick=e=>{if(e.target===o)close()};document.body.append(o);const x=btn('\u2715',close);x.style.alignSelf='flex-start';c.append(x);return c};
function close(){prev.pause();document.getElementById('ov')?.remove()}
addEventListener('hashchange',close);

function songCard(s){const d=el('div','','text-align:center');const b=btn('\u25b6 Preview',()=>{if(!prev.paused){prev.pause();return}au.pause();prev.src=safe(s.p);prev.play();prev.onplay=()=>b.textContent='\u275a\u275a Pause';prev.onpause=()=>b.textContent='\u25b6 Preview'});
 const a=el('a','Listen on Apple Music','display:block;font-size:12px;margin-top:6px');a.href=safe(s.u);a.target='_blank';a.rel='noopener';d.append(el('div','\u266b '+s.t+' \u00b7 '+s.a,'margin-bottom:6px;font-weight:700'),b,a);return d}

const itunes=term=>new Promise((res,rej)=>{const cb='it'+Date.now(),s=document.createElement('script');window[cb]=d=>{res(d.results);delete window[cb];s.remove()};s.onerror=()=>{s.remove();rej()};s.src=`https://itunes.apple.com/search?media=music&entity=song&limit=8&term=${encodeURIComponent(term)}&callback=${cb}`;document.body.append(s)});
function picker(box,pick){box.textContent='';const f=el('form','','display:flex;gap:8px;width:100%');const i=el('input','','flex:1;min-width:0;height:44px;border:1px solid var(--line);border-radius:99px;padding:0 16px');i.placeholder='Search a song';const go=btn('Search');go.type='submit';const r=el('div','','width:100%');f.append(i,go);box.append(f,r);
 f.onsubmit=async e=>{e.preventDefault();if(!i.value.trim())return;r.textContent='Searching\u2026';try{const list=await itunes(i.value);r.textContent=list.length?'':'No songs found';list.filter(x=>x.previewUrl).forEach(x=>{const b=btn(x.trackName+' \u00b7 '+x.artistName,()=>{box.textContent='';pick({t:x.trackName,a:x.artistName,p:x.previewUrl,u:x.trackViewUrl})});b.style.cssText+=';width:100%;text-align:left;margin-top:6px';r.append(b)})}catch{r.textContent='Search failed. Try again.'}};i.focus()}

// write a note
function compose(old){const c=sheet(true);let song=old?.song||null;
 const t=el('textarea','','width:220px;border:1px solid var(--line);border-radius:24px;background:var(--bg);color:var(--ink);font:inherit;text-align:center;padding:14px;resize:none;margin-top:12vh');t.maxLength=60;t.rows=2;t.placeholder='Share a thought\u2026';t.value=old?.body||'';
 const chosen=el('div'),find_=el('div','','width:100%');const show_=()=>{chosen.textContent='';if(song)chosen.append(songCard(song),btn('Remove song',()=>{song=null;prev.pause();show_()}))};show_();
 c.append(t,pfp(prof,110),btn('\u266b Add music',()=>picker(find_,s=>{song=s;show_()})),chosen,find_,btn('Share',async()=>{const body=t.value.trim();if(!body&&!song)return;check(await sb.from('notes').upsert({user_id:me,body,song}));close();chatList()},true));
 if(old)c.append(btn('Delete note',async()=>{check(await sb.from('notes').delete().eq('user_id',me));close();chatList()}))}

// open a friend's note and reply
function view(p,n){const c=sheet();c.append(el('b',p.username+' \u00b7 '+ago(n.created_at)),pfp(p,90));if(n.body)c.append(el('div',n.body,'border:1px solid var(--line);border-radius:20px;padding:12px 18px;overflow-wrap:anywhere'));if(n.song)c.append(songCard(n.song));
 const f=el('form','','display:flex;gap:8px;width:100%');const i=el('input','','flex:1;min-width:0;height:44px;border:1px solid var(--line);border-radius:99px;padding:0 16px');i.placeholder='Reply to '+p.username;i.maxLength=1000;const s=btn('Send',null,true);s.type='submit';f.append(i,s);c.append(f);
 f.onsubmit=async e=>{e.preventDefault();const body=i.value.trim();if(!body)return;const r=await sb.from('messages').insert({to_id:p.id,body,note:{text:n.body,song:n.song}});if(r.error)return alert(r.error.message);close();openDM(p)}}

// notes row
noteItem=()=>{};
async function row(){const active=(await sb.from('notes').select('*').gt('created_at',new Date(Date.now()-864e5).toISOString())).data||[];const ps=await people_(active.map(n=>n.user_id).filter(id=>id!==me));
 notes.textContent='';const add=(p,n,label,fn)=>{const b=el('button','','flex:none;width:96px;border:0;background:none;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:4px');b.type='button';b.onclick=fn;
  const text=n?[n.song?'\u266b '+n.song.t:'',n.body].filter(Boolean).join(' \u00b7 '):'Note\u2026';
  b.append(el('span',text,'max-width:96px;max-height:52px;overflow:hidden;overflow-wrap:anywhere;border:1px solid var(--line);border-radius:14px;padding:4px 8px;font-size:12px'),pfp(p,62),el('small',label,'margin:0'));notes.append(b)};
 const own=active.find(n=>n.user_id===me);add(prof,own,'Your note',()=>compose(own));active.forEach(n=>{const p=ps.find(x=>x.id===n.user_id);if(p)add(p,n,p.username,()=>view(p,n))})}
const baseList=chatList;chatList=async()=>{await baseList();await row()};

// DM bubbles with note replies
messages=async()=>{if(!peer)return;const id=peer.id;const list=check(await sb.from('messages').select('*').or(mine(id)).order('id',{ascending:false}).limit(100));if(!list||peer.id!==id)return;
 const box=g('ms'),first=!box.children.length,was=box.scrollTop;if(first)shown=0;box.textContent='';list.reverse();
 list.forEach((x,i)=>{const own=x.from_id===me,line=el('div','','display:flex;align-items:flex-end;gap:8px;'+(own?'justify-content:flex-end':''));if(!first&&x.id>shown)line.style.animation='up .25s ease-out';
  if(!own){const a=pfp(peer,28);if(list[i+1]?.from_id===x.from_id)a.style.visibility='hidden';line.append(a)}
  const col=el('div','','display:flex;flex-direction:column;gap:4px;max-width:75%;align-items:'+(own?'flex-end':'flex-start'));
  if(x.note)col.append(el('small',own?'You replied to their note':'Replied to your note','margin:0'),el('div',[x.note.song?'\u266b '+x.note.song.t+' \u00b7 '+x.note.song.a:'',x.note.text].filter(Boolean).join('\n'),'white-space:pre-wrap;border:1px solid var(--line);border-radius:18px;padding:8px 14px;text-align:center'));
  col.append(el('div',x.body,'padding:10px 16px;border-radius:22px;white-space:pre-wrap;overflow-wrap:anywhere;'+(own?'background:var(--ink);color:var(--bg)':'background:var(--soft)')));line.append(col);box.append(line)});
 if(!list.length)box.append(el('div','No messages yet. Say hi \u2661'));shown=list.at(-1)?.id||0;
 if(first)box.scrollTop=box.scrollHeight;else{box.scrollTop=was;box.scrollTo({top:box.scrollHeight,behavior:'smooth'})}};

// profile song
const setSong=s=>{if(!s)return;au.src=safe(s.p);g('sn').textContent='\u266b '+s.t+' \u00b7 '+s.a};
const baseFill=fill;fill=p=>{baseFill(p);setSong(p.song)};if(prof)setSong(prof.song);
const old=g('mf').parentElement,slot=el('div','','width:100%');const choose=btn('\u266b Pick a song',()=>picker(slot,async s=>{const r=await sb.from('profiles').update({song:s}).eq('id',me);if(r.error)return say(r.error.message);prof.song=s;setSong(s);slot.append(songCard(s));say('Song saved \u2661')}));old.replaceWith(choose,slot);
const theirs=el('div');g('vb').after(theirs);
addEventListener('hashchange',async()=>{if(location.hash!=='#view')return;theirs.textContent='';const name=g('vu').textContent.slice(1);const r=await sb.from('profiles').select('song').eq('username',name).single();if(r.data?.song&&g('vu').textContent.slice(1)===name){theirs.textContent='';theirs.append(songCard(r.data.song))}});
if(location.hash==='#chats')chatList();
})();

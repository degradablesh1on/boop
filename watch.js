(function watch(){
const tab=[...document.querySelectorAll('#bnav button')].find(b=>b.textContent==='Watch');
if(!tab||typeof people_!=='function')return setTimeout(watch,100);
let party=null,player=null,channel=null,quiet=0;
// a source is a YouTube id or a direct https video file
const isYT=s=>/^[\w-]{11}$/.test(s),isFile=s=>/^https:\/\/\S+\.(mp4|webm|ogg)(\?\S*)?$/i.test(s),valid=s=>isYT(s)||isFile(s);
const parse=s=>{s=s.trim();if(isFile(s))return s;return s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/)?.[1]};
const allowed=s=>isYT(s)||confirm('This video plays from '+new URL(s).hostname+', which will be able to see your IP address. Play it?');
document.head.append(el('style','#watch .hero{background:var(--ink);color:var(--bg);border-radius:28px;padding:20px;margin-bottom:18px;box-shadow:0 10px 30px rgba(0,0,0,.18)}#watch .hero input{color:var(--bg);border-color:var(--bg)}#watch .friend{display:flex;align-items:center;gap:12px;border:1.5px solid var(--line);border-radius:22px;padding:10px 12px}#party .bar{display:flex;justify-content:space-between;background:var(--soft);border-radius:99px;padding:4px 8px;margin:10px 0}#party .bar button{border:0;background:none;font-size:24px;padding:6px;transition:transform .15s}#party .bar button:active{transform:scale(1.4)}#party .msg{max-width:80%;padding:7px 12px;border-radius:16px;overflow-wrap:anywhere;flex:none}'));
const page=id=>{const m=el('main','','text-align:left');m.id=id;g('chats').after(m);return m};
const lobby=page('watch'),room_=page('party');
const field=ph=>{const i=el('input','','flex:1;min-width:0;width:100%;height:46px;border:1.5px solid var(--line);border-radius:99px;padding:0 18px;background:none;color:var(--ink)');i.placeholder=ph;return i};

const hero=el('div');hero.className='hero';
const link=field('Paste a YouTube or video link'),preview=el('img','','display:none;width:100%;border-radius:18px;margin-top:12px');preview.alt='Video preview';
hero.append(el('div','\ud83c\udf7f Movie night','font-size:24px;font-weight:700'),el('div','YouTube, or a direct MP4 or WebM link','opacity:.7;margin:4px 0 12px'),link,preview);
link.oninput=()=>{const s=parse(link.value);preview.style.display=s&&isYT(s)?'block':'none';if(s&&isYT(s))preview.src='https://i.ytimg.com/vi/'+s+'/mqdefault.jpg'};
const picks=el('div','','display:flex;flex-direction:column;gap:10px;margin-top:10px');
lobby.append(el('h1','Watch together'),hero,el('b','Invite a friend'),picks);
async function friends_(){picks.textContent='Loading\u2026';const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];const ps=await people_(f.map(x=>x.from_id===me?x.to_id:x.from_id));picks.textContent=ps.length?'':'Add a friend first \u2661';
 ps.forEach(p=>{const row=el('div');row.className='friend';row.append(pfp(p,48),el('b','@'+p.username,'flex:1;min-width:0;overflow-wrap:anywhere'),btn('Invite',async()=>{
  const src=parse(link.value);if(!src)return alert('Paste a YouTube link, or a link ending in .mp4 or .webm');
  const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>(n%36).toString(36)).join('');
  const r=await sb.from('messages').insert({to_id:p.id,body:'\ud83c\udf7f Watch party: '+src+'.'+code});if(r.error)return alert('Couldn\u2019t invite: '+r.error.message);link.value='';preview.style.display='none';join(src,code)},true));picks.append(row)})}

function join(src,code){if(!allowed(src))return;leave();party={src,code};if(location.hash==='#party')open_();else location.hash='party'}
function leave(){if(channel){sb.removeChannel(channel);channel=null}player?.destroy();player=null;room_.textContent=''}
const api=()=>new Promise((done,fail)=>{if(window.YT?.Player)return done();window.onYouTubeIframeAPIReady=done;const s=el('script');s.src='https://www.youtube.com/iframe_api';s.onerror=fail;document.body.append(s)});
const emit=(event,payload={})=>channel?.send({type:'broadcast',event,payload});
const tell=()=>{if(player)emit('state',{v:party.src,t:player.time(),playing:player.playing()})};
const changed=()=>{if(Date.now()>quiet)tell()};

// both kinds of player answer to the same few commands
async function makePlayer(src,frame,ready,error){frame.querySelector('.screen')?.remove();const holder=el('div','','width:100%;height:100%');holder.className='screen';frame.prepend(holder);
 if(isFile(src)){const v=el('video','','width:100%;height:100%');v.controls=true;v.playsInline=true;v.src=src;v.onplay=v.onpause=v.onseeked=changed;v.onerror=error;holder.append(v);v.onloadedmetadata=()=>{v.onloadedmetadata=null;ready()};
  return{time:()=>v.currentTime,playing:()=>!v.paused,seek:t=>v.currentTime=t,play:()=>v.play().catch(()=>{}),pause:()=>v.pause(),destroy:()=>{v.onplay=v.onpause=v.onseeked=v.onerror=null;v.pause();v.removeAttribute('src');holder.remove()}}}
 await api();const slot=el('div');holder.append(slot);let y;const p={time:()=>y.getCurrentTime?.()||0,playing:()=>y.getPlayerState?.()===1,seek:t=>y.seekTo?.(t,true),play:()=>y.playVideo?.(),pause:()=>y.pauseVideo?.(),destroy:()=>{y.destroy?.();holder.remove()}};
 y=new YT.Player(slot,{width:'100%',height:'100%',videoId:src,playerVars:{playsinline:1,rel:0},events:{onReady:ready,onStateChange:e=>{if(e.data===1||e.data===2)changed()},onError:error}});return p}

async function open_(){const mine_=party;room_.textContent='';
 const top_=el('div','','display:flex;align-items:center;justify-content:space-between;margin-bottom:8px'),back=el('a','\u2039');back.className='back';back.href='#watch';
 const count=el('span','Just you so far\u2026','background:var(--soft);border-radius:99px;padding:6px 12px;font-size:13px');top_.append(back,count);
 const frame=el('div','','width:100%;aspect-ratio:16/9;background:#000;border-radius:22px;overflow:hidden;position:relative;box-shadow:0 10px 30px rgba(0,0,0,.25)');
 const float_=emoji=>{const s=el('span',String(emoji).slice(0,4),`position:absolute;bottom:40px;left:${10+Math.random()*75}%;font-size:34px;pointer-events:none;z-index:2`);frame.append(s);s.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-140px) scale(1.4)',opacity:0}],{duration:1800}).onfinish=()=>s.remove()};
 const reacts=el('div');reacts.className='bar';['\u2764\ufe0f','\ud83d\ude02','\ud83d\ude2d','\ud83d\ude31','\ud83d\udd25','\ud83c\udf7f'].forEach(e=>{const b=el('button',e);b.type='button';b.onclick=()=>{float_(e);emit('react',{e})};reacts.append(b)});
 const chat=el('div','','height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px 0');
 const say_=(name,text,own)=>{const d=el('div','',own?'align-self:flex-end;background:var(--ink);color:var(--bg)':'align-self:flex-start;background:var(--soft)');d.className='msg';if(!own)d.append(el('b',name+' '));d.append(String(text).slice(0,300));chat.append(d);chat.scrollTop=chat.scrollHeight};
 const form=el('form','','display:flex;gap:8px;margin:8px 0'),msg=field('Say something\u2026'),send=btn('Send',null,true);send.type='submit';send.onpointerdown=e=>e.preventDefault();form.append(msg,send);
 form.onsubmit=e=>{e.preventDefault();const t=msg.value.trim();if(!t||!channel)return;msg.value='';say_('You',t,true);emit('chat',{name:prof.username,t})};
 const error=()=>count.textContent='This video can\u2019t be played';
 async function load(src){quiet=Date.now()+2500;party.src=src;player?.destroy();player=null;const p=await makePlayer(src,frame,()=>{},error);if(party===mine_)player=p;else p.destroy()}
 const follow=({v,t,playing})=>{if(valid(v)&&v!==party.src){if(allowed(v))load(v);return}if(!player)return;quiet=Date.now()+1500;if(Math.abs(player.time()-t)>1.5)player.seek(t);playing?player.play():player.pause()};
 const tools=el('div','','display:flex;justify-content:center;gap:8px');tools.append(btn('\ud83d\udd04 Sync me',()=>emit('hello')),btn('\ud83c\udfac Change video',()=>{const src=parse(prompt('Paste a YouTube or video link')||'');if(!src||!allowed(src))return;load(src);emit('video',{v:src})}));
 room_.append(top_,frame,reacts,chat,form,tools);
 const connect=()=>{if(party!==mine_||channel)return;channel=sb.channel('watch:'+mine_.code,{config:{presence:{key:me}}});
  channel.on('broadcast',{event:'state'},({payload})=>follow(payload)).on('broadcast',{event:'hello'},tell)
   .on('broadcast',{event:'chat'},({payload})=>say_(String(payload.name).slice(0,20),payload.t))
   .on('broadcast',{event:'react'},({payload})=>float_(payload.e))
   .on('broadcast',{event:'video'},({payload})=>{if(valid(payload.v)&&allowed(payload.v))load(payload.v)})
   .on('presence',{event:'sync'},()=>{const n=Object.keys(channel.presenceState()).length;count.textContent=n>1?'\ud83d\udfe2 '+n+' watching':'Just you so far\u2026'})
   .subscribe(s=>{if(s==='SUBSCRIBED'){channel.track({on:true});emit('hello')}})};
 try{const p=await makePlayer(mine_.src,frame,()=>setTimeout(connect),error);if(party!==mine_||location.hash!=='#party')p.destroy();else player=p}catch{count.textContent='The player didn\u2019t load'}}

const route=onhashchange;
onhashchange=()=>{if(location.hash!=='#party')leave();const m=location.hash==='#watch'?lobby:location.hash==='#party'?room_:null;if(!m||!me)return route();
 if(m===room_&&!party){location.hash='watch';return}g('box').hidden=true;document.querySelectorAll('main').forEach(x=>x.classList.toggle('on',x===m));scrollTo(0,0);if(m===lobby)friends_();else open_()};
addEventListener('hashchange',()=>{if(location.hash==='#watch'&&me){const bar=g('bnav');bar.hidden=false;document.body.classList.add('nav');bar.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b===tab))}});
tab.onclick=()=>{location.hash='watch'};

// invites in a DM become a Join button
function cards(){g('ms').querySelectorAll('[data-id]:not([data-wp])').forEach(row=>{row.dataset.wp=1;const b=row.lastChild.lastChild,m=b.textContent.match(/^\ud83c\udf7f Watch party: (\S+)\.([a-z0-9]{8,})$/);if(!m||!valid(m[1]))return;
 const keep=el('span',b.textContent,'display:none'),card=el('div','','display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border:1.5px solid var(--line);border-radius:22px;background:var(--bg);color:var(--ink)');
 if(isYT(m[1])){const img=el('img','','width:200px;max-width:100%;border-radius:14px');img.src='https://i.ytimg.com/vi/'+m[1]+'/mqdefault.jpg';img.alt='Video';card.append(img)}
 card.append(el('b','Watch together \ud83c\udf7f'),btn('Join',()=>join(m[1],m[2]),true));card.onclick=e=>e.stopPropagation();b.style.cssText='';b.textContent='';b.append(keep,card)})}
new MutationObserver(cards).observe(g('ms'),{childList:true});cards();
})();

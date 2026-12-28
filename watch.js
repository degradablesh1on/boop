(function watch(){
const tab=[...document.querySelectorAll('#bnav button')].find(b=>b.textContent==='Watch');
if(!tab||typeof people_!=='function')return setTimeout(watch,100);
let party=null,player=null,channel=null,quiet=0;
const videoId=s=>s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)?.[1];
const page=id=>{const m=el('main','','text-align:left');m.id=id;g('chats').after(m);return m};
const lobby=page('watch'),room_=page('party');

const link=el('input','','display:block;width:100%;height:52px;border:1.5px solid var(--line);border-radius:99px;padding:0 20px;margin:12px 0;background:none;color:var(--ink)');link.placeholder='Paste a YouTube link';
const picks=el('div','','display:flex;flex-direction:column;gap:12px;margin-top:12px');
lobby.append(el('h1','Watch together \ud83c\udf7f'),link,el('b','Watch with'),picks);
async function friends_(){picks.textContent='Loading\u2026';const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];const ps=await people_(f.map(x=>x.from_id===me?x.to_id:x.from_id));picks.textContent=ps.length?'':'Add a friend first \u2661';
 ps.forEach(p=>{const row=el('div','','display:flex;align-items:center;gap:12px');row.append(pfp(p,48),el('b','@'+p.username,'flex:1;min-width:0;overflow-wrap:anywhere'),btn('Invite',async()=>{
  const id=videoId(link.value.trim());if(!id)return alert('Paste a YouTube video link first');
  const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>(n%36).toString(36)).join('');
  const r=await sb.from('messages').insert({to_id:p.id,body:'\ud83c\udf7f Watch party: '+id+'.'+code});if(r.error)return alert('Couldn\u2019t invite: '+r.error.message);link.value='';join(id,code)},true));picks.append(row)})}

function join(id,code){leave();party={id,code};if(location.hash==='#party')open_();else location.hash='party'}
function leave(){if(channel){sb.removeChannel(channel);channel=null}player?.destroy?.();player=null;room_.textContent=''}
const api=()=>new Promise((done,fail)=>{if(window.YT?.Player)return done();window.onYouTubeIframeAPIReady=done;const s=el('script');s.src='https://www.youtube.com/iframe_api';s.onerror=fail;document.body.append(s)});
const tell=()=>{if(channel&&player?.getCurrentTime)channel.send({type:'broadcast',event:'state',payload:{t:player.getCurrentTime(),playing:player.getPlayerState()===1}})};
// follow what the other person did, without echoing it back
function follow({t,playing}){if(!player?.seekTo)return;quiet=Date.now()+1500;if(Math.abs(player.getCurrentTime()-t)>1.5)player.seekTo(t,true);if(playing)player.playVideo();else player.pauseVideo()}

async function open_(){const mine_=party;room_.textContent='';
 const back=el('a','\u2039');back.className='back';back.href='#watch';const count=el('div','Just you so far\u2026','text-align:center;color:var(--mute);margin:10px 0');
 const frame=el('div','','width:100%;aspect-ratio:16/9;background:#000;border-radius:20px;overflow:hidden'),slot=el('div');frame.append(slot);
 const sync=btn('Sync me',()=>channel?.send({type:'broadcast',event:'hello',payload:{}}),true);sync.style.cssText+=';display:block;margin:12px auto';
 room_.append(back,frame,count,sync,el('small','Play and pause are shared. If it doesn\u2019t start by itself, tap play.','display:block;text-align:center;color:var(--mute)'));
 try{await api()}catch{count.textContent='YouTube didn\u2019t load. Try again.';return}
 if(party!==mine_||location.hash!=='#party')return;
 player=new YT.Player(slot,{width:'100%',height:'100%',videoId:mine_.id,playerVars:{playsinline:1,rel:0},events:{
  onReady:()=>{if(party!==mine_)return;channel=sb.channel('watch:'+mine_.code,{config:{presence:{key:me}}});
   channel.on('broadcast',{event:'state'},({payload})=>follow(payload)).on('broadcast',{event:'hello'},tell)
    .on('presence',{event:'sync'},()=>{const n=Object.keys(channel.presenceState()).length;count.textContent=n>1?'\ud83d\udfe2 '+n+' watching':'Just you so far\u2026'})
    .subscribe(s=>{if(s==='SUBSCRIBED'){channel.track({on:true});channel.send({type:'broadcast',event:'hello',payload:{}})}})},
  onStateChange:e=>{if((e.data===1||e.data===2)&&Date.now()>quiet)tell()},
  onError:()=>count.textContent='This video can\u2019t be played here. Try another one.'}})}

const route=onhashchange;
onhashchange=()=>{if(location.hash!=='#party')leave();const m=location.hash==='#watch'?lobby:location.hash==='#party'?room_:null;if(!m||!me)return route();
 if(m===room_&&!party){location.hash='watch';return}g('box').hidden=true;document.querySelectorAll('main').forEach(x=>x.classList.toggle('on',x===m));scrollTo(0,0);if(m===lobby)friends_();else open_()};
addEventListener('hashchange',()=>{if(location.hash==='#watch'&&me){const bar=g('bnav');bar.hidden=false;document.body.classList.add('nav');bar.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b===tab))}});
tab.onclick=()=>{location.hash='watch'};

// invites in a DM become a Join button
function cards(){g('ms').querySelectorAll('[data-id]:not([data-wp])').forEach(row=>{row.dataset.wp=1;const b=row.lastChild.lastChild,m=b.textContent.match(/^\ud83c\udf7f Watch party: ([\w-]{11})\.([a-z0-9]{8,})$/);if(!m)return;
 const keep=el('span',b.textContent,'display:none'),card=el('div','','display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border:1.5px solid var(--line);border-radius:22px;background:var(--bg);color:var(--ink)');
 const img=el('img','','width:200px;max-width:100%;border-radius:14px');img.src='https://i.ytimg.com/vi/'+m[1]+'/mqdefault.jpg';img.alt='Video';card.append(img,el('b','Watch together \ud83c\udf7f'),btn('Join',()=>join(m[1],m[2]),true));card.onclick=e=>e.stopPropagation();
 b.style.cssText='';b.textContent='';b.append(keep,card)})}
new MutationObserver(cards).observe(g('ms'),{childList:true});cards();
})();

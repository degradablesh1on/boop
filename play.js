(function play(){
if(typeof people_!=='function'||!document.getElementById('bnav'))return setTimeout(play,100);
let current=null,drawn='',live=null;
// each game: board size, lines to win, and the server move function
const c4lines=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]])if(r+3*dr<6&&c+3*dc>=0&&c+3*dc<7)c4lines.push([0,1,2,3].map(k=>(r+k*dr)*7+c+k*dc));
const GAMES={
 ttt:{name:'Tic-tac-toe',icon:'\u274c \u2b55',size:9,lines:['012','345','678','036','147','258','048','246'].map(l=>[...l].map(Number)),rpc:'ttt_move'},
 c4:{name:'Connect Four',icon:'\ud83d\udd34 \ud83d\udfe1',size:42,lines:c4lines,rpc:'c4_move'}};
const kindOf=x=>GAMES[x.kind]?x.kind:'ttt';
const cells=x=>x.board.padEnd(GAMES[kindOf(x)].size,'-');
const winner=x=>{const b=cells(x);for(const l of GAMES[kindOf(x)].lines)if(b[l[0]]!=='-'&&l.every(i=>b[i]===b[l[0]]))return b[l[0]];return b.includes('-')?'':'draw'};
const mark=x=>x.x===me?'X':'O',other=x=>x.x===me?x.o:x.x;
const turn=x=>x.board.split('X').length===x.board.split('O').length?'X':'O';
const status=x=>{if(x.status==='pending')return x.o===me?'Invited you to play':'Waiting for them to accept';
 const w=winner(x);return w==='draw'?'Draw \ud83e\udd1d':w?(w===mark(x)?'You won \ud83c\udf89':'You lost \ud83d\ude2d'):turn(x)===mark(x)?'Your turn':'Their turn'};
const playing=x=>x&&x.status==='active'&&!winner(x);
document.head.append(el('style','#bnav button[data-turn]{position:relative}#bnav button[data-turn]::after{content:"";position:absolute;top:4px;right:28%;width:10px;height:10px;border-radius:50%;background:#f0506e}'));

function page(id){const m=el('main','','text-align:left');m.id=id;g('chats').after(m);return m}
const hub=page('play'),room_=page('game'),list=el('div');
hub.append(el('h1','Play'));
for(const kind in GAMES){const card=el('div','','border:2px solid var(--ink);border-radius:28px;padding:16px;text-align:center;margin-bottom:14px');card.append(el('div',GAMES[kind].icon,'font-size:34px'),el('b',GAMES[kind].name,'display:block;font-size:20px;margin:4px 0 10px'),btn('Invite a friend',()=>invite(kind),true));hub.append(card)}
hub.append(el('b','Your games'),list);

async function friends(){const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];return people_(f.map(x=>x.from_id===me?x.to_id:x.from_id))}
async function games(){const r=await sb.from('games').select('*').neq('status','closed').order('id',{ascending:false}).limit(50);return r.data||[]}
// one open game of each kind with each friend
async function start(to,kind){const old=(await games()).find(x=>other(x)===to&&kindOf(x)===kind&&!winner(x));if(old){if(old.status==='pending'&&old.o===me)return answer(old,true);return open_(old)}
 const r=await sb.from('games').insert({o:to,kind}).select('*').single();if(r.error)return alert('Couldn\u2019t invite: '+r.error.message);open_(r.data)}
async function answer(x,ok){const r=await sb.rpc('game_accept',{game:x.id,ok});if(r.error)return alert(r.error.message);if(ok)open_({...x,status:'active'});else lobby()}
const end=id=>sb.rpc('game_leave',{game:id}).then(r=>{if(r.error)alert(r.error.message)});
function open_(game){current=game.id;live=game;drawn='';room_.textContent='';if(location.hash==='#game')board();else location.hash='game'}
const close=()=>document.getElementById('inv')?.remove();
async function invite(kind){close();const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='inv';o.onclick=e=>{if(e.target===o)close()};
 const s=el('div','','width:100%;max-width:400px;max-height:70%;overflow-y:auto;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:20px;display:flex;flex-direction:column;gap:12px');s.append(el('b',GAMES[kind].name+' with\u2026','font-size:19px'));o.append(s);document.body.append(o);
 const ps=await friends();if(!ps.length)s.append(el('div','Add a friend first \u2661'));
 ps.forEach(p=>{const row=el('div','','display:flex;align-items:center;gap:12px');row.append(pfp(p,48),el('b','@'+p.username,'flex:1;min-width:0;overflow-wrap:anywhere'),btn('Invite',()=>{close();start(p.id,kind)},true));s.append(row)})}

async function lobby(){const all=await games(),best=new Map();all.forEach(x=>{const k=other(x)+kindOf(x),had=best.get(k);if(!had||(winner(had)&&!winner(x)))best.set(k,x)});
 const ps=await people_([...new Set([...best.values()].map(other))]);if(!best.size){list.textContent='No games yet. Invite someone \u2661';return}
 list.textContent='';best.forEach(x=>{const p=ps.find(y=>y.id===other(x));if(!p)return;
  const row=el('div','','display:flex;align-items:center;gap:10px;margin-top:12px'),t=el('div','','flex:1;min-width:0');t.append(el('b','@'+p.username,'display:block;overflow-wrap:anywhere'),el('small',GAMES[kindOf(x)].name+' \u00b7 '+status(x),'margin:0;color:var(--mute)'));row.append(pfp(p,48),t);
  if(x.status==='pending'&&x.o===me)row.append(btn('Accept',()=>answer(x,true),true),btn('Decline',()=>answer(x,false)));
  else if(x.status==='pending')row.append(btn('Cancel',async()=>{await end(x.id);lobby()}));
  else row.append(btn(winner(x)?'View':'Play',()=>open_(x),!winner(x)));list.append(row)})}

async function board(){if(!current)return;const id=current;const r=await sb.from('games').select('*').eq('id',id).single();if(r.error||current!==id)return;const x=r.data;live=x;
 const key=x.id+x.status+x.board;if(drawn===key)return;drawn=key;const [p]=await people_([other(x)]);if(!p||current!==id)return;const w=winner(x),my=mark(x),kind=kindOf(x);room_.textContent='';
 const back=el('a','\u2039');back.className='back';back.href='#play';back.onclick=e=>{if(playing(live)&&!confirm('Leave? This ends the game for both of you.'))e.preventDefault()};
 if(x.status==='closed'){live=null;room_.append(back,el('h1','Game closed','text-align:center;margin-top:80px'),el('p','@'+p.username+' left or declined.','text-align:center'),btn('Back to Play',()=>{location.hash='play'},true));return}
 const vs=el('div','','display:flex;justify-content:center;align-items:center;gap:22px;margin:10px 0');
 const sign=m=>kind==='c4'?(m==='X'?'\ud83d\udd34':'\ud83d\udfe1'):m;
 const who=(person,m)=>{const d=el('div','','display:flex;flex-direction:column;align-items:center;gap:4px');d.append(pfp(person,64),el('b',person.id===me?'You':'@'+person.username),el('span',sign(m)));return d};
 vs.append(who(prof,my),el('b','vs'),who(p,my==='X'?'O':'X'));
 const c4=kind==='c4',b=cells(x);
 const grid=el('div','',c4?'display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:14px 0;padding:8px;border:3px solid var(--ink);border-radius:22px':'display:grid;grid-template-columns:repeat(3,92px);gap:10px;justify-content:center;margin:18px 0');
 [...b].forEach((v,i)=>{const c=el('button',v==='-'?'':c4?sign(v):v,c4?'aspect-ratio:1;min-width:0;padding:0;border:2px solid var(--line);border-radius:50%;background:var(--bg);font-size:24px':'height:92px;border:3px solid var(--ink);border-radius:24px;background:var(--bg);color:var(--ink);font-size:44px;font-weight:700');c.type='button';c.setAttribute('aria-label',(c4?'Column '+(i%7+1):'Square '+(i+1))+' '+(v==='-'?'empty':v));
  c.disabled=x.status!=='active'||!!w||turn(x)!==my||(c4?b[i%7]!=='-':v!=='-');c.onclick=async()=>{const res=await sb.rpc(GAMES[kind].rpc,{game:x.id,cell:c4?i%7+1:i+1});if(res.error)alert(res.error.message);drawn='';board()};grid.append(c)});
 room_.append(back,vs,el('h1',x.status==='pending'&&x.o===me?'Accept it from Play':status(x),'text-align:center'),grid);if(w){const again=btn('Play again',()=>start(other(x),kind),true);again.style.cssText+=';display:block;margin:auto';room_.append(again)}}

async function badge(){const all=await games();const b=[...document.querySelectorAll('#bnav button')].find(x=>x.textContent==='Play');
 if(b)b.toggleAttribute('data-turn',all.some(x=>x.status==='pending'?x.o===me:!winner(x)&&turn(x)===mark(x)))}
const route=onhashchange;
onhashchange=()=>{close();
 if(location.hash!=='#game'&&playing(live)){end(live.id);live=null;current=null}
 const m=location.hash==='#play'?hub:location.hash==='#game'?room_:null;if(!m||!me)return route();
 if(m===room_&&!current){location.hash='play';return}g('box').hidden=true;document.querySelectorAll('main').forEach(x=>x.classList.toggle('on',x===m));scrollTo(0,0);if(m===hub)setTimeout(lobby,300);else{drawn='';board()}};
setInterval(()=>{if(me&&!document.hidden&&location.hash==='#game')board()},2000);
setInterval(()=>{if(!me||document.hidden)return;badge();if(location.hash==='#play')lobby()},4000);
if(location.hash==='#play')onhashchange();
})();

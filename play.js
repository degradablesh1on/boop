(function play(){
if(typeof people_!=='function'||!document.getElementById('bnav'))return setTimeout(play,100);
let current=null,drawn='';
const lines=['012','345','678','036','147','258','048','246'];
const winner=b=>{for(const l of lines){const [a,c,d]=[...l].map(i=>b[i]);if(a!=='-'&&a===c&&c===d)return a}return b.includes('-')?'':'draw'};
const mark=g_=>g_.x===me?'X':'O',other=g_=>g_.x===me?g_.o:g_.x;
const turn=b=>b.split('X').length===b.split('O').length?'X':'O';
const status=g_=>{const w=winner(g_.board);return w==='draw'?'Draw \ud83e\udd1d':w?(w===mark(g_)?'You won \ud83c\udf89':'You lost \ud83d\ude2d'):turn(g_.board)===mark(g_)?'Your turn':'Their turn'};
document.head.append(el('style','#bnav button[data-turn]{position:relative}#bnav button[data-turn]::after{content:"";position:absolute;top:4px;right:28%;width:10px;height:10px;border-radius:50%;background:#f0506e}'));

function page(id){const m=el('main','','text-align:left');m.id=id;g('chats').after(m);return m}
const hub=page('play'),room_=page('game');
const list=el('div');
const card=el('div','','border:2px solid var(--ink);border-radius:28px;padding:20px;text-align:center;margin-bottom:18px');
const doodle=el('div');doodle.innerHTML='<svg viewBox="0 0 120 56" width="120" height="56" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" aria-hidden="true"><path d="M10 12q18 14 34 34M45 10Q28 28 11 47"/><path d="M88 8c28-2 30 40 2 41-27 1-28-37-4-40"/></svg>';
card.append(doodle,el('b','Tic-tac-toe','display:block;font-size:22px;margin:6px 0 12px'),btn('Invite a friend',invite,true));
hub.append(el('h1','Play'),card,el('b','Your games'),list);

async function friends(){const f=check(await sb.from('friends').select('*').eq('accepted',true))||[];return people_(f.map(x=>x.from_id===me?x.to_id:x.from_id))}
// one game at a time with each friend
async function start(to){const old=(await games()).find(x=>other(x)===to&&!winner(x.board));if(old)return open_(old);
 const r=await sb.from('games').insert({o:to}).select('*').single();if(r.error)return alert('Couldn\u2019t start: '+r.error.message);open_(r.data)}
function open_(game){current=game.id;drawn='';room_.textContent='';location.hash='game'}
const close=()=>document.getElementById('inv')?.remove();
async function invite(){close();const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='inv';o.onclick=e=>{if(e.target===o)close()};
 const s=el('div','','width:100%;max-width:400px;max-height:70%;overflow-y:auto;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:20px;display:flex;flex-direction:column;gap:12px');s.append(el('b','Who do you want to play with?','font-size:19px'));o.append(s);document.body.append(o);
 const ps=await friends();if(!ps.length)s.append(el('div','Add a friend first \u2661'));
 ps.forEach(p=>{const row=el('div','','display:flex;align-items:center;gap:12px');row.append(pfp(p,48),el('b','@'+p.username,'flex:1;min-width:0;overflow-wrap:anywhere'),btn('Invite',()=>{close();start(p.id)},true));s.append(row)})}

async function games(){const r=await sb.from('games').select('*').order('id',{ascending:false}).limit(50);return r.data||[]}
// show each friend once: the unfinished game if there is one, else the latest
async function lobby(){const all=await games(),best=new Map();all.forEach(x=>{const had=best.get(other(x));if(!had||(winner(had.board)&&!winner(x.board)))best.set(other(x),x)});
 const ps=await people_([...best.keys()]);if(!best.size){list.textContent='No games yet. Invite someone \u2661';return}
 list.textContent='';best.forEach((x,id)=>{const p=ps.find(y=>y.id===id);if(!p)return;const fresh=x.board==='---------'&&x.o===me;
  const row=el('div','','display:flex;align-items:center;gap:12px;margin-top:12px'),t=el('div','','flex:1;min-width:0');t.append(el('b','@'+p.username,'display:block;overflow-wrap:anywhere'),el('small',fresh?'Invited you to play':status(x),'margin:0;color:var(--mute)'));
  row.append(pfp(p,48),t,btn(winner(x.board)?'View':'Play',()=>open_(x),!winner(x.board)));list.append(row)})}

async function board(){if(!current)return;const id=current;const r=await sb.from('games').select('*').eq('id',id).single();if(r.error||current!==id)return;const x=r.data;
 if(drawn===x.board)return;drawn=x.board;const [p]=await people_([other(x)]);if(!p||current!==id)return;const w=winner(x.board),my=mark(x);room_.textContent='';
 const back=el('a','\u2039');back.className='back';back.href='#play';
 const vs=el('div','','display:flex;justify-content:center;align-items:center;gap:22px;margin:10px 0');
 const who=(person,sign)=>{const d=el('div','','display:flex;flex-direction:column;align-items:center;gap:4px');d.append(pfp(person,72),el('b',person.id===me?'You':'@'+person.username),el('span',sign));return d};
 vs.append(who(prof,my),el('b','vs'),who(p,my==='X'?'O':'X'));
 const grid=el('div','','display:grid;grid-template-columns:repeat(3,92px);gap:10px;justify-content:center;margin:18px 0');
 [...x.board].forEach((v,i)=>{const c=el('button',v==='-'?'':v,'height:92px;border:3px solid var(--ink);border-radius:24px;background:var(--bg);color:var(--ink);font-size:44px;font-weight:700');c.type='button';c.setAttribute('aria-label','Square '+(i+1)+' '+(v==='-'?'empty':v));
  c.disabled=!!w||v!=='-'||turn(x.board)!==my;c.onclick=async()=>{c.textContent=my;const res=await sb.rpc('ttt_move',{game:x.id,cell:i+1});if(res.error)alert(res.error.message);drawn='';board()};grid.append(c)});
 room_.append(back,vs,el('h1',status(x),'text-align:center'),grid);if(w){const again=btn('Play again',()=>start(other(x)),true);again.style.cssText+=';display:block;margin:auto';room_.append(again)}}

async function badge(){const all=await games();const b=[...document.querySelectorAll('#bnav button')].find(x=>x.textContent==='Play');if(b)b.toggleAttribute('data-turn',all.some(x=>!winner(x.board)&&turn(x.board)===mark(x)))}
const route=onhashchange;
onhashchange=()=>{close();const m=location.hash==='#play'?hub:location.hash==='#game'?room_:null;if(!m||!me)return route();
 if(m===room_&&!current){location.hash='play';return}g('box').hidden=true;document.querySelectorAll('main').forEach(x=>x.classList.toggle('on',x===m));scrollTo(0,0);if(m===hub)lobby();else{drawn='';board()}};
setInterval(()=>{if(me&&!document.hidden&&location.hash==='#game')board()},2000);
setInterval(()=>{if(!me||document.hidden)return;badge();if(location.hash==='#play')lobby()},6000);
if(location.hash==='#play')onhashchange();
})();

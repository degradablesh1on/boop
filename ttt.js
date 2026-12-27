(function ttt(){
if(typeof messages!=='function'||typeof header!=='function'||!document.getElementById('rm'))return setTimeout(ttt,100);
const box=g('ms'),lines=['012','345','678','036','147','258','048','246'];
const winner=b=>{for(const l of lines){const [a,c,d]=[...l].map(i=>b[i]);if(a!=='-'&&a===c&&c===d)return a}return b.includes('-')?'':'draw'};

// challenge: make a game, then send it into the chat
async function start(to){const r=await sb.from('games').insert({o:to}).select('id').single();if(r.error)return alert('Couldn\u2019t start: '+r.error.message);
 const m=await sb.from('messages').insert({to_id:to,body:'\ud83c\udfae Tic-tac-toe #'+r.data.id});if(m.error)alert(m.error.message);else messages()}
const baseHeader=header;header=()=>{baseHeader();const h=g('dt');const b=btn('\ud83c\udfae',()=>{if(peer&&confirm('Play tic-tac-toe with @'+peer.username+'?'))start(peer.id)});b.setAttribute('aria-label','Play tic-tac-toe');h.insertBefore(b,h.lastChild)};
if(location.hash==='#dm'&&peer)header();

function draw(card,game){const key=game.board;if(card.dataset.key===key)return;card.dataset.key=key;card.textContent='';
 const mine_=game.x===me?'X':'O',w=winner(game.board),turn=game.board.split('X').length===game.board.split('O').length?'X':'O';
 card.append(el('b',w==='draw'?'It\u2019s a draw \ud83e\udd1d':w?(w===mine_?'You won \ud83c\udf89':'You lost \ud83d\ude2d'):turn===mine_?'Your turn ('+mine_+')':'Their turn\u2026'));
 const grid=el('div','','display:grid;grid-template-columns:repeat(3,62px);gap:6px');
 [...game.board].forEach((v,i)=>{const c=el('button',v==='-'?'':v,'height:62px;border:2px solid var(--ink);border-radius:16px;background:var(--bg);color:var(--ink);font-size:28px;font-weight:700');c.type='button';c.setAttribute('aria-label','Square '+(i+1)+' '+(v==='-'?'empty':v));
  c.disabled=!!w||v!=='-'||turn!==mine_;c.style.opacity=1;c.onclick=async()=>{c.textContent=mine_;const r=await sb.rpc('ttt_move',{game:game.id,cell:i+1});if(r.error)alert(r.error.message);card.dataset.key='';refresh()};grid.append(c)});
 card.append(grid);if(w)card.append(btn('Play again',()=>start(game.x===me?game.o:game.x),true))}

async function refresh(){if(location.hash!=='#dm'||document.hidden)return;const cards=[...box.querySelectorAll('[data-game]')];if(!cards.length)return;
 const r=await sb.from('games').select('*').in('id',cards.map(c=>c.dataset.game));if(r.error)return;
 for(const c of cards){const game=r.data.find(x=>x.id==c.dataset.game);if(game)draw(c,game)}}

// turn game messages into boards
function boards(){box.querySelectorAll('[data-id]:not([data-ttt])').forEach(row=>{row.dataset.ttt=1;const b=row.lastChild.lastChild,m=b.textContent.match(/^\ud83c\udfae Tic-tac-toe #(\d+)$/);if(!m)return;
  const keep=el('span',b.textContent,'display:none'),card=el('div','','display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;border:1.5px solid var(--line);border-radius:24px;background:var(--bg);color:var(--ink)');card.dataset.game=m[1];card.onclick=e=>e.stopPropagation();
  b.style.cssText='';b.textContent='';b.append(keep,card)});refresh()}
new MutationObserver(boards).observe(box,{childList:true});boards();setInterval(refresh,2000);
})();

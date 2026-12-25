(function safety(){
if(typeof header!=='function')return setTimeout(safety,100);
// group rooms and photos live in their own files
for(const src of ['rooms.js','photos.js'])document.body.append(Object.assign(document.createElement('script'),{src}));
// logged out people only get the welcome, log in and sign up screens
const guard=async()=>{if(['','#welcome','#login','#signup'].includes(location.hash))return;const {data}=await sb.auth.getSession();if(!data.session)location.hash='welcome'};
addEventListener('hashchange',guard);guard();
let hidden=new Set();
const close=()=>document.getElementById('safe')?.remove();
addEventListener('hashchange',close);
function sheet(title){close();const o=el('div','','position:fixed;inset:0;z-index:25;display:flex;justify-content:center;align-items:flex-end;background:rgba(0,0,0,.4)');o.id='safe';
 const c=el('div','','width:100%;max-width:400px;max-height:80%;overflow-y:auto;background:var(--bg);color:var(--ink);border-radius:28px 28px 0 0;padding:20px;display:flex;flex-direction:column;gap:10px;text-align:center');
 c.append(el('b',title,'font-size:20px'));o.append(c);o.onclick=e=>{if(e.target===o)close()};document.body.append(o);return c}
const option=(c,text,fn,dark)=>{const b=btn(text,fn,dark);b.style.flex='none';c.append(b)};
async function myBlocks(){if(!me)return[];const r=await sb.from('blocks').select('blocked');if(r.error)return[];const ps=await people_(r.data.map(x=>x.blocked));hidden=new Set(ps.map(p=>'@'+p.username));return ps}

function menu(p,friend){const c=sheet('@'+p.username+' \u2661');
 if(friend)option(c,'Remove friend',async()=>{if(!confirm('Remove this friend?'))return;await drop(p.id);close();location.hash='chats'});
 option(c,'Report',()=>report(p));
 option(c,'Block',async()=>{if(!confirm('Block @'+p.username+'? They can\u2019t message or add you.'))return;
  const r=await sb.from('blocks').insert({blocked:p.id});if(r.error&&r.error.code!=='23505')return alert(r.error.message);
  await drop(p.id);await myBlocks();close();location.hash='profile'},true);
 option(c,'Cancel',close)}
function report(p){const c=sheet('Why are you reporting?');
 for(const reason of ['Spam','Bullying or harassment','Inappropriate content','Pretending to be someone','Something else'])option(c,reason,async()=>{const r=await sb.from('reports').insert({reported:p.id,reason});if(r.error)return alert(r.error.message);const d=sheet('Report sent \u2661');option(d,'Block them too',()=>menu(p));option(d,'Done',close,true)});
 option(c,'Cancel',close)}

// DM: the dots open the menu
const baseHeader=header;header=()=>{baseHeader();g('dt').lastChild.onclick=()=>menu(peer,true)};
if(location.hash==='#dm'&&peer)header();
// other people's profile
const more=btn('\u22ef Block or report',async()=>{const r=await sb.from('profiles').select('id,username').eq('username',g('vu').textContent.slice(1)).single();if(r.data)menu(r.data)});
g('vm').after(more);
// gear menu: a drawer that slides over the profile
document.head.append(el('style','#box:not([hidden]){position:fixed;top:0;bottom:0;right:0;width:min(78%,300px);margin:0;z-index:15;overflow-y:auto;background:var(--bg);padding:calc(20px + env(safe-area-inset-top,0px)) 16px;border-radius:28px 0 0 28px;box-shadow:0 0 0 100vmax rgba(0,0,0,.4);text-align:center;animation:drawer .2s ease-out}@keyframes drawer{from{transform:translateX(100%)}}#box .btn{font-size:16px}'));
const top_=el('div','','display:flex;justify-content:space-between;align-items:center;margin-bottom:8px');
top_.append(el('b','boop \u2661','font-size:22px'),btn('\u2715',()=>{g('box').hidden=true}));g('box').prepend(top_);
// tapping outside only closes the drawer
document.addEventListener('click',e=>{const box=g('box');if(box.hidden||box.contains(e.target)||g('ed').contains(e.target))return;e.preventDefault();e.stopPropagation();box.hidden=true},true);
// blocked list
const list=el('button','Blocked people');list.type='button';list.className='btn ghost';g('box').append(list);
list.onclick=async()=>{g('box').hidden=true;const ps=await myBlocks(),c=sheet('Blocked people');if(!ps.length)c.append(el('div','Nobody blocked \u2661'));
 ps.forEach(p=>option(c,'Unblock @'+p.username,async()=>{await sb.from('blocks').delete().eq('blocked',p.id);await myBlocks();close()}));option(c,'Close',close,true)};
// hide blocked people from search
const baseFind=find;find=()=>{baseFind();g('res').querySelectorAll('button').forEach(b=>{if(hidden.has(b.querySelector('b').textContent))b.remove()})};
addEventListener('hashchange',()=>{if(location.hash==='#find')myBlocks().then(()=>{find();paint()})});
setTimeout(myBlocks,2000);
})();

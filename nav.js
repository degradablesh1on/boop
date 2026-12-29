(function nav(){
if(typeof chatList!=='function'||!g('ch')||!g('fd'))return setTimeout(nav,100);
// profiles are locked down: looking someone up by username goes through find_people
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t!=='profiles')return q;const select=q.select.bind(q);q.select=(cols,...a)=>{const f=select(cols,...a),eq=f.eq.bind(f);f.eq=(c,v)=>c==='username'?sb.rpc('find_people',{names:[v]}).select(cols):eq(c,v);return f};return q};
// live channels for online, typing and watching are private: the database decides who joins
const channel=sb.channel.bind(sb);
sb.channel=(name,opts={})=>channel(name,/^(online$|typing:|watch:)/.test(name)?{...opts,config:{...opts.config,private:true}}:opts);
sb.auth.onAuthStateChange((_,session)=>{if(session)sb.realtime.setAuth(session.access_token)});
// each bigger feature lives in its own file, loaded once the login is known
sb.auth.getSession().then(({data})=>{if(data.session)sb.realtime.setAuth(data.session.access_token)}).finally(()=>{
 for(const src of ['actions.js','status.js','group.js','extras.js','swipe.js','quick.js','stickers.js','play.js'])document.body.append(Object.assign(document.createElement('script'),{src}))});
document.head.append(el('style','#profile nav{display:none}#bnav{position:fixed;z-index:14;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));width:min(94%,380px);display:flex;justify-content:space-between;padding:6px;background:var(--bg);border:2px solid var(--ink);border-radius:99px}#bnav[hidden]{display:none}#bnav button{flex:1;border:0;background:none;color:var(--ink);border-radius:99px;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:700}#bnav button[aria-current]{background:var(--ink);color:var(--bg);transform:rotate(-3deg)}#bnav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}body.nav main.on{padding-bottom:96px}'));
const icons={
 Chat:'<path d="M4 12c0-4.5 3.6-7.5 8-7.5s8 3 8 7.5-3.6 7.5-8 7.5c-1.2 0-2.3-.2-3.3-.6L4 20l1.2-3.6C4.4 15.2 4 13.7 4 12z"/><path d="M12 15c-4-2.4-2.6-6 0-3.6 2.6-2.4 4 1.2 0 3.6z"/>',
 Find:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M19 3v4M17 5h4"/>',
 Play:'<rect x="3" y="7" width="18" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M15 12h.01M17.5 14h.01M12 7c0-2 2-1.5 2-3.5"/>',
 Watch:'<rect x="3" y="7" width="18" height="13" rx="4"/><path d="M8 3l4 4 4-4M10.5 11l4 2.5-4 2.5z"/>',
 Me:'<circle cx="12" cy="12" r="8.5"/><path d="M9 10h.01M15 10h.01M8.5 14c2 2.5 5 2.5 7 0"/>'};
const bar=el('div');bar.id='bnav';bar.setAttribute('role','navigation');
const go={Chat:()=>g('ch').click(),Find:()=>g('fd').click(),Play:()=>{location.hash='play'},Watch:()=>soon('Watch together is loading\u2026'),Me:()=>{location.hash='profile'}};
function soon(text){document.getElementById('soon')?.remove();const t=el('div',text,'position:fixed;z-index:20;left:50%;transform:translateX(-50%) rotate(-2deg);bottom:96px;white-space:nowrap;background:var(--ink);color:var(--bg);border-radius:99px;padding:10px 18px');t.id='soon';document.body.append(t);setTimeout(()=>t.remove(),1800)}
const tabs={};
for(const name in icons){const b=el('button');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';b.append(el('span',name));b.onclick=go[name];tabs[name]=b;bar.append(b)}
document.body.append(bar);
const where={'#chats':'Chat','#inbox':'Chat','#find':'Find','#view':'Find','#play':'Play','#profile':'Me'};
function update(){const now=where[location.hash];bar.hidden=!now||!me;document.body.classList.toggle('nav',!bar.hidden);
 for(const n in tabs)n===now?tabs[n].setAttribute('aria-current','page'):tabs[n].removeAttribute('aria-current')}
addEventListener('hashchange',update);update();setTimeout(update,1500);

// Find: recent searches first, people only show up once you search
const render=find,res=g('res');let turn=0;
const key=()=>'boop-history-'+me;
const history_=()=>{try{return JSON.parse(localStorage.getItem(key()))||[]}catch{return[]}};
const keep=list=>{try{localStorage.setItem(key(),JSON.stringify(list.slice(0,10)))}catch{}};
function fill_(rows){people.length=0;rows.forEach(p=>{pics['@'+p.username]={av:p.avatar_url,ban:p.banner_url};people.push([p.username,p.display_name||p.username,'\ud83d\ude42',p.status||'\u2661',p.bio||''])})}
async function show_(){const mine_=++turn,term=g('q').value.trim().replace(/^@/,''),names=history_();
 if(!term&&!names.length){res.textContent='Search for a username \u2661';return}
 if(term.length===1){res.textContent='Type at least 2 letters';return}
 const r=await sb.rpc('find_people',term?{term}:{names});if(mine_!==turn)return;if(r.error){res.textContent='Search didn\u2019t work. Try again.';return}
 const rows=term?r.data:names.map(n=>r.data.find(p=>p.username===n)).filter(Boolean);
 fill_(rows);const typed=g('q').value;g('q').value='';render();g('q').value=typed;paint();
 if(!rows.length){res.textContent=term?'No one by that name. Try another username.':'Search for a username \u2661';return}
 if(term)return;
 [...res.querySelectorAll('button')].forEach(b=>{const name=b.querySelector('b').textContent.slice(1),line=el('div','','display:flex;align-items:center'),x=el('span','\u2715','padding:12px;cursor:pointer;color:var(--mute)');
  x.setAttribute('role','button');x.setAttribute('aria-label','Remove from history');x.onclick=()=>{keep(history_().filter(n=>n!==name));show_()};b.style.flex='1';b.replaceWith(line);line.append(b,x)});
 const top_=el('div','','display:flex;justify-content:space-between;align-items:center');top_.append(el('b','Recent'),el('a','Clear all'));top_.lastChild.href='#find';top_.lastChild.onclick=e=>{e.preventDefault();keep([]);show_()};res.prepend(top_)}
// remember who you open from search
res.addEventListener('click',e=>{const name=e.target.closest('button')?.querySelector('b')?.textContent.slice(1);if(name)keep([name,...history_().filter(n=>n!==name)])},true);
find=()=>{show_()};g('q').oninput=()=>find();
addEventListener('hashchange',()=>{if(location.hash==='#find'){g('q').value='';res.textContent='';show_()}});
})();

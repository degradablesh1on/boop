
const $=s=>document.querySelectorAll(s);
function say(t){const m=document.querySelector('main.on');let e=m.querySelector('.msg');if(!e){e=document.createElement('p');e.className='msg';e.setAttribute('role','status');m.append(e)}e.textContent=t}
function show(){const id=['login','signup','profile','find','view','chats','dm'].includes(location.hash.slice(1))?location.hash.slice(1):'welcome';$('main').forEach(m=>m.classList.toggle('on',m.id===id));scrollTo(0,0)}
onhashchange=show;show();
$('[data-t]').forEach(b=>b.onclick=e=>{e.preventDefault();say(b.dataset.t)});
$('.eye').forEach(b=>b.onclick=()=>{const i=b.previousElementSibling,h=i.type==='password';i.type=h?'text':'password';b.textContent=h?'Hide':'Show'});
document.getElementById('su').oninput=e=>document.getElementById('n').textContent=e.target.value.length+'/20';
$('form').forEach(f=>f.onsubmit=e=>{e.preventDefault();const u=document.getElementById(f.closest('main').id==='signup'?'su':'lu').value;const h=u.split('@')[0];if(!document.getElementById('en').value)document.getElementById('nm').textContent=h;document.getElementById('un').textContent='@'+h.toLowerCase().replace(/\s+/g,'');location.hash='profile'});

const g=i=>document.getElementById(i);
g('ed').onclick=()=>{g('box').hidden=!g('box').hidden};
g('en').oninput=e=>g('nm').textContent=e.target.value||'Your name';
g('eb').oninput=e=>g('bio').textContent=e.target.value||'Say something about yourself ♡';
g('st').onclick=()=>{if(g('sbox').hidden){g('sbox').hidden=false;g('si').focus()}else{g('sbox').hidden=true;store()}};
g('si').oninput=e=>g('st').textContent=e.target.value||'Tap to set a status';
const pick=(i,el)=>g(i).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);setImg(el,c.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(f)};
const data={};
function setImg(el,u){data[el]=u;g(el).style.backgroundImage=`url(${u})`;if(el==='av')g(el).querySelector('span').hidden=true}
function store(){Object.assign(data,{nm:g('nm').textContent,bio:g('eb').value,st:g('si').value});try{localStorage.setItem('boop',JSON.stringify(data));return true}catch(e){return false}}
g('sv').onclick=()=>{if(store()){g('box').hidden=true;g('ok').textContent=''}else g('ok').textContent='Couldn’t save on this device. Try a smaller picture.'};
const done=()=>{g('sbox').hidden=true;store()};
g('si').onblur=done;
g('si').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();g('si').blur()}};
g('st').onpointerdown=e=>e.preventDefault();
try{const d=JSON.parse(localStorage.getItem('boop'));if(d){if(d.av)setImg('av',d.av);if(d.ban)setImg('ban',d.ban);if(d.nm&&d.nm!=='Your name'){g('nm').textContent=d.nm;if(d.nm)g('en').value=d.nm}if(d.bio){g('eb').value=d.bio;g('bio').textContent=d.bio}if(d.st){g('si').value=d.st;g('st').textContent=d.st}}}catch(e){}
pick('pf','av');pick('pf2','av');pick('bf','ban');

function link(){let u=g('lu2').value.trim();const n=g('ln').value.trim();if(u&&!/^[a-z][a-z0-9+.-]*:/i.test(u))u='https://'+u;const ok=/^https?:\/\//i.test(u),a=g('lk');a.hidden=!ok;if(ok){a.href=u;a.textContent=n||'My link'}data.ln=n;data.lu=g('lu2').value.trim()}
g('ln').oninput=g('lu2').oninput=link;
try{const d=JSON.parse(localStorage.getItem('boop'))||{};g('ln').value=d.ln||'';g('lu2').value=d.lu||'';link()}catch(e){}
const au=g('au');
function db(mode,run){try{const o=indexedDB.open('boop',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onsuccess=()=>run(o.result.transaction('s',mode).objectStore('s'))}catch(e){}}
function song(f){au.src=URL.createObjectURL(f);g('sn').textContent='♫ '+f.name.replace(/\.[^.]+$/,'')}
g('mf').onchange=e=>{const f=e.target.files[0];if(!f)return;song(f);db('readwrite',s=>s.put(f,'song'))};
db('readonly',s=>{const r=s.get('song');r.onsuccess=()=>{if(r.result&&!au.src)song(r.result)}});
g('pl').onclick=()=>{if(!au.src){g('box').hidden=false;g('sn').textContent='♫ Upload a song first';return}au.paused?au.play().catch(()=>g('sn').textContent='♫ Can’t play this file'):au.pause()};
au.onplay=()=>g('pl').textContent='❚❚ Pause';au.onpause=()=>g('pl').textContent='▶ Play';
addEventListener('hashchange',()=>au.pause());

const people=[['mochi','Mochi','🐱','nap time','i collect tiny stickers'],['frogboy','Ribbit','🐸','in a game','co-op games only pls'],['starry','Luna','🌙','watching a movie','night owl, movie nerd'],['pixel','Pix','👾','drawing','send me your playlists']];
function find(){const t=g('q').value.trim().toLowerCase().replace(/^@/,''),r=g('res');r.textContent='';people.filter(p=>(p[0]+' '+p[1]).toLowerCase().includes(t)).forEach(p=>{const b=document.createElement('button');b.type='button';b.style.cssText='display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;padding:10px 0';const a=document.createElement('span');a.textContent=p[2];a.style.cssText='font-size:28px;width:52px;height:52px;border-radius:20px;background:var(--soft);display:grid;place-items:center';const n=document.createElement('b');n.textContent='@'+p[0];b.append(a,n);b.onclick=()=>{['va','vu','vn','vs','vb'].forEach((id,i)=>g(id).textContent=[p[2],'@'+p[0],p[1],p[3],p[4]][i]);location.hash='view'};r.append(b)});if(!r.children.length)r.textContent='No one by that name. Try another username.'}
g('q').oninput=find;find();
g('fd').onclick=()=>{location.hash='find'};

const added=new Set();
function friend(){const on=added.has(g('vu').textContent);g('add').textContent=on?'Request sent ✓':'Add friend';g('add').setAttribute('aria-pressed',on)}
g('add').onclick=()=>{const u=g('vu').textContent;added.has(u)?added.delete(u):added.add(u);friend()};
addEventListener('hashchange',()=>{g('vm').textContent='';friend()});
g('sh').onclick=async()=>{const t='Find '+g('vu').textContent+' on boop';try{await navigator.clipboard.writeText(t);g('vm').textContent='Copied: '+t}catch(e){g('vm').textContent='Copy this: '+t}};

let room='@mochi',chats={'@mochi':[],'Movie night (group)':[]};
try{Object.assign(chats,JSON.parse(localStorage.getItem('boopchat'))||{})}catch(e){}
function draw(){g('dt').textContent=room;const m=g('ms');m.textContent='';(chats[room]||[]).forEach(t=>{const p=document.createElement('div');p.textContent=t;p.style.cssText='align-self:flex-end;max-width:80%;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:20px 20px 6px 20px;overflow-wrap:anywhere';m.append(p)});if(!m.children.length)m.textContent='No messages yet. Say hi ♡'}
function openChat(n){room=n;chats[n]=chats[n]||[];draw();location.hash='dm'}
function list(){const c=g('cl');c.textContent='';Object.keys(chats).forEach(n=>{const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;text-align:left;border:1.5px solid var(--line);background:none;border-radius:20px;padding:14px 18px;margin-bottom:10px';const h=document.createElement('b');h.textContent=n;const s=document.createElement('div');s.textContent=chats[n].at(-1)||'No messages yet';s.style.cssText='color:var(--mute);overflow:hidden;white-space:nowrap;text-overflow:ellipsis';b.append(h,s);b.onclick=()=>openChat(n);c.append(b)})}
g('ch').onclick=()=>{list();location.hash='chats'};
addEventListener('hashchange',list);list();draw();
g('msg1').onclick=()=>openChat(g('vu').textContent);
g('sf').onsubmit=e=>{e.preventDefault();const t=g('mi').value.trim();if(!t)return;chats[room].push(t);g('mi').value='';draw();scrollTo(0,document.body.scrollHeight);try{localStorage.setItem('boopchat',JSON.stringify(chats))}catch(e){}};

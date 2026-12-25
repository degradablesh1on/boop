// loading screen for people who are already logged in
const splash=document.createElement('div');
splash.textContent='boop ♡';splash.style.cssText='position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:var(--bg);font-size:28px;font-weight:700';
const ready=()=>splash.remove();
if(localStorage.getItem('sb-fdlbyyoegcyyvqlijwar-auth-token')){document.body.append(splash);setTimeout(ready,8000)}

const sb=supabase.createClient('https://fdlbyyoegcyyvqlijwar.supabase.co','sb_publishable_ZDkuAUg43zoaMW9btD45FQ_fwuemIV4');
let me=null,prof=null;
const pics={};
g('se').placeholder='Email';g('se').required=true;g('lu').placeholder='Email';g('lu').type='email';

const bg=u=>u?`url(${JSON.stringify(u)})`:'';
function showPic(el,u){g(el).style.backgroundImage=bg(u);if(el==='av')g(el).querySelector('span').hidden=!!u}
function fill(p){prof=p;delete data.av;delete data.ban;showPic('av',p.avatar_url);showPic('ban',p.banner_url);g('nm').textContent=p.display_name||p.username;g('en').value=p.display_name||'';g('un').textContent='@'+p.username;g('eb').value=p.bio||'';g('bio').textContent=p.bio||'Say something about yourself ♡';g('si').value=p.status||'';g('st').textContent=p.status||'Tap to set a status';g('ln').value=p.link_name||'';g('lu2').value=p.link_url||'';link()}

// upload a newly picked pfp or banner
const localImg=setImg;
setImg=(el,u)=>{localImg(el,u);mirror();if(me&&u.startsWith('data:'))upload(el,u)};
async function upload(el,u){
 const path=`${me}/${el}.jpg`;
 const blob=await (await fetch(u)).blob();
 const {error}=await sb.storage.from('media').upload(path,blob,{upsert:true,contentType:'image/jpeg'});
 if(error)return say('Picture not saved: '+error.message);
 const url=sb.storage.from('media').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
 const key=el==='av'?'avatar_url':'banner_url';
 const r=await sb.from('profiles').update({[key]:url}).eq('id',me);
 if(!r.error)prof[key]=url;
 say(r.error?r.error.message:'Picture saved ♡')}

async function enter(user){
 let {data:p,error}=await sb.from('profiles').select('*').eq('id',user.id).maybeSingle();
 if(error){ready();return say(error.message)}
 if(!p){const base=(user.user_metadata.username||'user').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,15).padEnd(3,'_');
  let r=await sb.from('profiles').insert({id:user.id,username:base}).select().single();
  if(r.error&&r.error.code==='23505')r=await sb.from('profiles').insert({id:user.id,username:base+Math.floor(Math.random()*9000+1000)}).select().single();
  if(r.error){ready();return say(r.error.message)}p=r.data}
 me=user.id;fill(p);location.hash='profile';setTimeout(ready,150)}
g('su').closest('form').onsubmit=async e=>{e.preventDefault();const u=g('su').value.trim().toLowerCase();
 if(!/^[a-z0-9_]{3,20}$/.test(u))return say('Username: 3 to 20 letters, numbers or _');
 const taken=await sb.rpc('username_taken',{name:u});
 if(taken.error)return say('Couldn’t check that username. Try again.');
 if(taken.data)return say('That username is taken');
 const {data,error}=await sb.auth.signUp({email:g('se').value,password:g('sp').value,options:{data:{username:u}}});
 if(error)return say(error.message);
 data.session?enter(data.user):say('Check your email to confirm, then log in.')};
g('lu').closest('form').onsubmit=async e=>{e.preventDefault();say('Logging in…');const {data,error}=await sb.auth.signInWithPassword({email:g('lu').value,password:g('lp').value});error?say(error.message):enter(data.user)};
async function push(){if(!me)return false;const u=g('lu2').value.trim();
 const r=await sb.from('profiles').update({display_name:g('en').value.trim()||null,bio:g('eb').value,status:g('si').value,link_name:g('ln').value,link_url:u?(/^https?:\/\//i.test(u)?u:'https://'+u):null}).eq('id',me).select().single();
 if(r.error){say(r.error.message);return false}
 fill(r.data);return true}
g('si').addEventListener('blur',push);

// edit profile screen
const page=document.createElement('main');
page.id='edit';page.style.textAlign='left';
page.innerHTML=`<a class="back" href="#profile" aria-label="Back">‹</a><h1>Edit profile</h1>
<label id="pban" style="display:flex;align-items:flex-end;justify-content:flex-end;height:130px;border-radius:24px;background:var(--soft) center/cover;padding:10px;cursor:pointer"><span style="background:var(--bg);border-radius:99px;padding:6px 12px;font-size:14px">Change banner</span></label>
<label id="pav" style="display:grid;place-items:end center;width:100px;height:100px;margin:-50px 0 8px 16px;border-radius:36px;border:3px solid var(--ink);background:var(--bg) center/cover;cursor:pointer;position:relative"><span style="background:var(--bg);border-radius:99px;padding:2px 10px;font-size:13px;margin-bottom:4px">Change</span></label>`;
document.querySelector('script').before(page);
const q=id=>page.querySelector('#'+id);
function mirror(){q('pav').style.backgroundImage=g('av').style.backgroundImage;q('pban').style.backgroundImage=g('ban').style.backgroundImage}
for(const [input,label] of [['bf','pban'],['pf2','pav']]){const old=g(input).parentElement;q(label).append(g(input));old.remove()}
for(const [id,title] of [['en','Display name'],['eb','Bio'],['ln','Link name'],['lu2','Link address'],['mf','Profile song']]){const h=document.createElement('b');h.textContent=title;h.style.margin='8px 0 6px';page.append(h,g(id).parentElement)}
page.append(g('sv'),g('ok'));
g('sv').onclick=async()=>{store();if(await push())location.hash='profile'};

// gear menu: edit profile or log out
const item=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn ghost';b.textContent=text;b.onclick=fn;g('box').append(b)};
g('box').textContent='';
item('Edit profile',()=>{location.hash='edit'});
item('Log out',async()=>{await sb.auth.signOut();localStorage.removeItem('boop');localStorage.removeItem('boopchat');indexedDB.deleteDatabase('boop');location.replace(location.pathname)});
g('ed').onclick=()=>{g('box').hidden=!g('box').hidden};

const play=g('pl').onclick;
g('pl').onclick=()=>{au.src?play():location.hash='edit'};

let editing=false;
onhashchange=()=>{g('box').hidden=true;
 if(location.hash==='#edit'&&me){editing=true;document.querySelectorAll('main').forEach(m=>m.classList.toggle('on',m===page));mirror();scrollTo(0,0);return}
 if(editing){editing=false;if(prof)fill(prof)}
 show()};

// search, with real pictures
function paint(){g('res').querySelectorAll('button').forEach(b=>{const p=pics[b.querySelector('b').textContent];if(p&&p.av){const s=b.querySelector('span');s.textContent='';s.style.background=`${bg(p.av)} center/cover`}})}
g('q').oninput=()=>{find();paint()};
g('fd').addEventListener('click',async()=>{const {data,error}=await sb.from('profiles').select('*').neq('id',me).limit(100);if(error)return say(error.message);people.length=0;data.forEach(p=>{pics['@'+p.username]={av:p.avatar_url,ban:p.banner_url};people.push([p.username,p.display_name||p.username,'🙂',p.status||'♡',p.bio||''])});find();paint()});
addEventListener('hashchange',()=>{if(location.hash!=='#view')return;const p=pics[g('vu').textContent]||{},a=g('va'),ban=a.parentElement.previousElementSibling;
 a.style.backgroundImage=bg(p.av);a.style.backgroundSize='cover';a.style.backgroundPosition='center';if(p.av)a.textContent='';
 ban.style.backgroundImage=bg(p.ban);ban.style.backgroundSize='cover';ban.style.backgroundPosition='center'});
people.length=0;find();
// download the extra files together, run them in order
for(const src of ['social.js','notes.js','safety.js'])document.body.append(Object.assign(document.createElement('script'),{src,async:false}));
sb.auth.getSession().then(({data})=>{data.session?enter(data.session.user):ready()}).catch(ready);

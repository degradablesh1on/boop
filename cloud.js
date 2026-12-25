
const sb=supabase.createClient('https://fdlbyyoegcyyvqlijwar.supabase.co','sb_publishable_ZDkuAUg43zoaMW9btD45FQ_fwuemIV4');
let me=null;
g('se').placeholder='Email';g('se').required=true;g('lu').placeholder='Email';g('lu').type='email';
function fill(p){g('nm').textContent=p.display_name||p.username;g('en').value=p.display_name||'';g('un').textContent='@'+p.username;g('eb').value=p.bio||'';g('bio').textContent=p.bio||'Say something about yourself ♡';g('si').value=p.status||'';g('st').textContent=p.status||'Tap to set a status';g('ln').value=p.link_name||'';g('lu2').value=p.link_url||'';link()}
async function enter(user){
 let {data:p,error}=await sb.from('profiles').select('*').eq('id',user.id).maybeSingle();
 if(error)return say(error.message);
 if(!p){const base=(user.user_metadata.username||'user').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,15).padEnd(3,'_');
  let r=await sb.from('profiles').insert({id:user.id,username:base}).select().single();
  if(r.error&&r.error.code==='23505')r=await sb.from('profiles').insert({id:user.id,username:base+Math.floor(Math.random()*9000+1000)}).select().single();
  if(r.error)return say(r.error.message);p=r.data}
 me=user.id;fill(p);location.hash='profile'}
g('su').closest('form').onsubmit=async e=>{e.preventDefault();const u=g('su').value.trim().toLowerCase();
 if(!/^[a-z0-9_]{3,20}$/.test(u))return say('Username: 3 to 20 letters, numbers or _');
 const {data,error}=await sb.auth.signUp({email:g('se').value,password:g('sp').value,options:{data:{username:u}}});
 if(error)return say(error.message);
 data.session?enter(data.user):say('Check your email to confirm, then log in.')};
g('lu').closest('form').onsubmit=async e=>{e.preventDefault();const {data,error}=await sb.auth.signInWithPassword({email:g('lu').value,password:g('lp').value});error?say(error.message):enter(data.user)};
async function push(){if(!me)return;const u=g('lu2').value.trim();
 const {error}=await sb.from('profiles').update({display_name:g('en').value.trim()||null,bio:g('eb').value,status:g('si').value,link_name:g('ln').value,link_url:u?(/^https?:\/\//i.test(u)?u:'https://'+u):null}).eq('id',me);
 if(error)say(error.message)}
g('sv').addEventListener('click',push);g('si').addEventListener('blur',push);
g('fd').addEventListener('click',async()=>{const {data,error}=await sb.from('profiles').select('*').neq('id',me).limit(100);if(error)return say(error.message);people.length=0;data.forEach(p=>people.push([p.username,p.display_name||p.username,'🙂',p.status||'♡',p.bio||'']));find()});
people.length=0;find();
sb.auth.getSession().then(({data})=>{if(data.session)enter(data.session.user)});

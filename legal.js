(function legal(){
if(!document.getElementById('signup')||!document.getElementById('box'))return setTimeout(legal,100);
// watch together lives in its own file
document.body.append(Object.assign(document.createElement('script'),{src:'watch.js'}));
// age check at sign up: the date is checked here and never saved
const form=g('su').closest('form');
const label=el('label','Date of birth','display:block;text-align:left;margin:0 0 12px;font-size:14px;color:var(--mute)');
const dob=el('input','','display:block;width:100%;height:52px;border:1.5px solid var(--line);border-radius:99px;padding:0 20px;margin-top:4px;background:none;color:var(--ink)');dob.type='date';dob.required=true;label.append(dob);
form.querySelector('.btn').before(label);
g('signup').addEventListener('submit',e=>{const d=new Date(dob.value),limit=new Date();limit.setFullYear(limit.getFullYear()-13);
 if(localStorage.getItem('boop-age')!=='no'&&dob.value&&d<=limit)return;
 e.preventDefault();e.stopPropagation();if(dob.value&&d>limit)localStorage.setItem('boop-age','no');say(dob.value?'Sorry, you can\u2019t sign up for boop yet.':'Add your date of birth')},true);

// delete account: your uploads first, then the account and everything linked to it
async function erase(){if(!me||!prof)return;
 const typed=prompt('This deletes your account, chats and rooms you made, for good. Type your username ('+prof.username+') to confirm.');
 if(typed===null)return;if(typed.trim().toLowerCase()!==prof.username)return alert('That doesn\u2019t match, so nothing was deleted.');
 try{const media=await sb.storage.from('media').list(me,{limit:1000});if(media.error)throw media.error;
  if(media.data.length){const r=await sb.storage.from('media').remove(media.data.map(f=>me+'/'+f.name));if(r.error)throw r.error}
  const paths=[];for(const table of ['messages','room_messages']){const r=await sb.from(table).select('*').eq('from_id',me).or('image.not.is.null,video.not.is.null').limit(1000);if(r.error)throw r.error;r.data.forEach(m=>paths.push(...[m.image,m.video].filter(Boolean)))}
  if(paths.length){const r=await sb.storage.from('chat').remove(paths);if(r.error)throw r.error}
  const gone=await sb.rpc('delete_me');if(gone.error)throw gone.error;
  await sb.auth.signOut({scope:'local'});localStorage.clear();indexedDB.deleteDatabase('boop');alert('Your account is deleted.');location.replace(location.pathname)}
 catch(e){alert('Couldn\u2019t finish deleting: '+e.message+'. Your account is still there.')}}
const del=el('button','Delete account');del.type='button';del.className='btn ghost';del.style.color='#c0392b';del.onclick=()=>{g('box').hidden=true;erase()};g('box').append(del);

const text=[['Who can use boop','You need to be 13 or older. Some countries require you to be older, or to have a parent\u2019s permission.'],
 ['What boop keeps','Your email, username, profile, friends, messages, photos, videos, notes, games and reports.'],
 ['Where it is','Data is stored with Supabase. The site is hosted on GitHub Pages and loads fonts from Google and code from jsDelivr.'],
 ['Outside services','GIF searches go to GIPHY. Song searches go to Apple. Watch together plays videos from YouTube.'],
 ['Who can see it','Signed-in people can see profiles. Anyone with the link can open a profile picture or banner. Chats are for their members, but they are not end-to-end encrypted, so the person running boop can access them.'],
 ['Be kind','No bullying, harassment, sexual content involving minors, or illegal things. You can block and report people.'],
 ['Deleting your data','Use Delete account in the settings menu. Reports made about an account may be kept for safety.']];
function policy(){const o=el('div','','position:fixed;inset:0;z-index:35;overflow-y:auto;background:var(--bg);color:var(--ink)'),c=el('div','','max-width:400px;margin:auto;padding:24px');o.append(c);
 c.append(btn('\u2190 Back',()=>o.remove()),el('h1','Terms and privacy'));text.forEach(([h,p])=>c.append(el('b',h,'display:block;margin-top:14px'),el('div',p,'margin-top:4px;line-height:1.5')));document.body.append(o);addEventListener('hashchange',()=>o.remove(),{once:true})}
g('welcome').querySelectorAll('small b').forEach(b=>{b.style.cssText+=';text-decoration:underline;cursor:pointer';b.onclick=policy;b.tabIndex=0});
})();

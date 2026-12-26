(function photos(){
if(!document.getElementById('navjs')){const s=document.createElement('script');s.id='navjs';s.src='nav.js';document.body.append(s)}
if(typeof messages!=='function'||!g('sf')||!g('rm'))return setTimeout(photos,100);
const urls={};let room=null;
// keep pfps in rooms sized to their circle
document.head.append(el('style','#rm [data-from]>span:first-child{background-size:cover!important;background-position:center!important}'));
// note which room is open whenever its messages are loaded
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};

// shrink the picture, upload it privately, then send it
function camera(form,where,send){const pick=el('input');pick.type='file';pick.accept='image/*';
 const cam=btn('\ud83d\udcf7',()=>pick.click());cam.type='button';cam.setAttribute('aria-label','Send a photo');cam.onpointerdown=e=>e.preventDefault();form.prepend(cam);
 const fail=t=>alert('Photo not sent: '+t);
 pick.onchange=()=>{const file=pick.files[0];pick.value='';const to=where();if(!file||!to)return;const im=new Image();
  im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=el('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);
   c.toBlob(async blob=>{cam.disabled=true;cam.textContent='\u2026';const r=await send(to,blob);cam.disabled=false;cam.textContent='\ud83d\udcf7';if(r.error)fail(r.error.message)},'image/jpeg',.8)};
  im.onerror=()=>fail('couldn\u2019t open that picture');im.src=URL.createObjectURL(file)}}
const upload=(path,blob)=>sb.storage.from('chat').upload(path,blob,{contentType:'image/jpeg'});
camera(g('sf'),()=>peer?.id,async(to,blob)=>{const path=`${me}/${to}/${Date.now()}.jpg`;let r=await upload(path,blob);if(!r.error)r=await sb.from('messages').insert({to_id:to,body:'\ud83d\udcf7 Photo',image:path});if(!r.error)messages();return r});
camera(g('room').querySelector('form'),()=>room,async(id,blob)=>{const path=`room/${id}/${me}/${Date.now()}.jpg`;let r=await upload(path,blob);if(!r.error)r=await sb.from('room_messages').insert({room_id:id,body:'\ud83d\udcf7 Photo',image:path});if(!r.error)dispatchEvent(new Event('hashchange'));return r});

function open_(url){const o=el('div','','position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.92) center/contain no-repeat');o.style.backgroundImage=bg(url);o.onclick=()=>o.remove();addEventListener('hashchange',()=>o.remove(),{once:true});document.body.append(o)}

// swap photo messages for the picture
function watch(box,table,bubble){async function decorate(){const rows=[...box.querySelectorAll('[data-id]:not([data-seen])')];if(!rows.length)return;rows.forEach(r=>r.dataset.seen=1);
  const res=await sb.from(table).select('id,image').in('id',rows.map(r=>r.dataset.id)).not('image','is',null);if(res.error)return;
  for(const m of res.data){const row=rows.find(r=>r.dataset.id==m.id);if(!urls[m.image]){const s=await sb.storage.from('chat').createSignedUrl(m.image,3600);if(s.error)continue;urls[m.image]=s.data.signedUrl}
   const b=bubble(row),url=urls[m.image],img=el('img','','display:block;width:220px;max-width:100%;min-height:80px;border-radius:20px;cursor:pointer');img.alt='Photo';
   img.onload=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<400)box.scrollTop=box.scrollHeight};img.onclick=()=>open_(url);img.src=url;
   b.textContent='';b.style.cssText='';b.append(img)}}
 new MutationObserver(decorate).observe(box,{childList:true});decorate()}
watch(g('ms'),'messages',row=>row.lastChild.lastChild);
watch(g('rm'),'room_messages',row=>row.lastChild);
})();

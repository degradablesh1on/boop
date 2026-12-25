(function photos(){
if(typeof messages!=='function'||!g('sf'))return setTimeout(photos,100);
const urls={},box=g('ms');
const pick=el('input');pick.type='file';pick.accept='image/*';
const cam=btn('\ud83d\udcf7',()=>pick.click());cam.type='button';cam.setAttribute('aria-label','Send a photo');cam.onpointerdown=e=>e.preventDefault();g('sf').prepend(cam);

// shrink the picture, upload it privately, then send it
pick.onchange=()=>{const file=pick.files[0];pick.value='';if(!file||!peer)return;const to=peer.id,im=new Image();
 im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=el('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);
  c.toBlob(async blob=>{cam.disabled=true;cam.textContent='\u2026';const path=`${me}/${to}/${Date.now()}.jpg`;
   let r=await sb.storage.from('chat').upload(path,blob,{contentType:'image/jpeg'});
   if(!r.error)r=await sb.from('messages').insert({to_id:to,body:'\ud83d\udcf7 Photo',image:path});
   cam.disabled=false;cam.textContent='\ud83d\udcf7';if(r.error)say('Photo not sent: '+r.error.message);else messages()},'image/jpeg',.8)};
 im.onerror=()=>say('Couldn\u2019t open that picture.');im.src=URL.createObjectURL(file)};

function open_(url){const o=el('div','','position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.92) center/contain no-repeat');o.style.backgroundImage=bg(url);o.onclick=()=>o.remove();addEventListener('hashchange',()=>o.remove(),{once:true});document.body.append(o)}

// swap photo messages for the picture
async function decorate(){const rows=[...box.querySelectorAll('[data-id]:not([data-seen])')];if(!rows.length)return;rows.forEach(r=>r.dataset.seen=1);
 const res=await sb.from('messages').select('id,image').in('id',rows.map(r=>r.dataset.id)).not('image','is',null);if(res.error)return;
 for(const m of res.data){const row=rows.find(r=>r.dataset.id==m.id);if(!urls[m.image]){const s=await sb.storage.from('chat').createSignedUrl(m.image,3600);if(s.error)continue;urls[m.image]=s.data.signedUrl}
  const b=row.lastChild.lastChild,img=el('img','','display:block;width:220px;max-width:100%;min-height:80px;border-radius:20px;cursor:pointer'),url=urls[m.image];img.alt='Photo';
  img.onload=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<400)box.scrollTop=box.scrollHeight};img.onclick=()=>open_(url);img.src=url;
  b.textContent='';b.style.cssText='';b.append(img)}}
new MutationObserver(decorate).observe(box,{childList:true});decorate();
})();

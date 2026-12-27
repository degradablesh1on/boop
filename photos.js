(function photos(){
if(!document.getElementById('navjs')){const s=document.createElement('script');s.id='navjs';s.src='nav.js';document.body.append(s)}
if(typeof messages!=='function'||!g('sf')||!g('rm'))return setTimeout(photos,100);
const urls={};let room=null;
// keep pfps in rooms sized to their circle
document.head.append(el('style','#rm [data-from]>span:first-child{background-size:cover!important;background-position:center!important}'));
// note which room is open whenever its messages are loaded
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='room_messages'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='room_id')room=v;return eq(c,v)};return f}}return q};

// photos are shrunk first, videos are sent as they are
const types={'video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'};
function shrink(file){return new Promise((done,fail)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=el('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);c.toBlob(done,'image/jpeg',.8)};im.onerror=()=>fail(new Error('couldn\u2019t open that picture'));im.src=URL.createObjectURL(file)})}
function camera(form,where,folder,table,target_,after){const pick=el('input');pick.type='file';pick.accept='image/*,video/mp4,video/webm,video/quicktime';
 const cam=btn('\ud83d\udcf7',()=>pick.click());cam.type='button';cam.setAttribute('aria-label','Send a photo or video');cam.onpointerdown=e=>e.preventDefault();form.prepend(cam);
 const fail=t=>alert('Not sent: '+t);
 pick.onchange=async()=>{const file=pick.files[0];pick.value='';const to=where();if(!file||!to)return;
  const video=file.type.startsWith('video/');
  if(video&&!types[file.type])return fail('use an MP4, WebM or MOV video');
  if(video&&file.size>20*1024*1024)return fail('videos must be under 20 MB');
  cam.disabled=true;cam.textContent='\u2026';
  try{const blob=video?file:await shrink(file),path=`${folder(to)}/${Date.now()}.${video?types[file.type]:'jpg'}`;
   let r=await sb.storage.from('chat').upload(path,blob,{contentType:video?file.type:'image/jpeg'});
   if(!r.error)r=await sb.from(table).insert({...target_(to),body:video?'\ud83c\udfac Video':'\ud83d\udcf7 Photo',[video?'video':'image']:path});
   if(r.error)fail(r.error.message);else after()}catch(e){fail(e.message)}
  cam.disabled=false;cam.textContent='\ud83d\udcf7'}}
camera(g('sf'),()=>peer?.id,to=>`${me}/${to}`,'messages',to=>({to_id:to}),()=>messages());
camera(g('room').querySelector('form'),()=>room,id=>`room/${id}/${me}`,'room_messages',id=>({room_id:id}),()=>dispatchEvent(new Event('hashchange')));

function open_(url){const o=el('div','','position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.92) center/contain no-repeat');o.style.backgroundImage=bg(url);o.onclick=()=>o.remove();addEventListener('hashchange',()=>o.remove(),{once:true});document.body.append(o)}
addEventListener('hashchange',()=>document.querySelectorAll('#ms video,#rm video').forEach(v=>v.pause()));

// swap photo and video messages for the real thing
function watch(box,table,bubble){async function decorate(){const rows=[...box.querySelectorAll('[data-id]:not([data-seen])')];if(!rows.length)return;rows.forEach(r=>r.dataset.seen=1);
  const res=await sb.from(table).select('*').in('id',rows.map(r=>r.dataset.id));if(res.error)return;
  for(const m of res.data){const path=m.video||m.image;if(!path)continue;const row=rows.find(r=>r.dataset.id==m.id);if(!urls[path]){const s=await sb.storage.from('chat').createSignedUrl(path,3600);if(s.error)continue;urls[path]=s.data.signedUrl}
   const b=bubble(row),url=urls[path],media=el(m.video?'video':'img','','display:block;width:220px;max-width:100%;min-height:80px;max-height:320px;border-radius:20px;cursor:pointer');
   const stick=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<400)box.scrollTop=box.scrollHeight};
   if(m.video){media.controls=true;media.playsInline=true;media.preload='metadata';media.onloadedmetadata=stick}else{media.alt='Photo';media.onload=stick;media.onclick=()=>open_(url)}
   media.src=url;b.textContent='';b.style.cssText='';b.append(media)}}
 new MutationObserver(decorate).observe(box,{childList:true});decorate()}
watch(g('ms'),'messages',row=>row.lastChild.lastChild);
watch(g('rm'),'room_messages',row=>row.lastChild);
})();

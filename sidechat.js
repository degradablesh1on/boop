(function sidechat(){
if(!g('game')||!g('party')||typeof people_!=='function')return setTimeout(sidechat,200);
let gameId=null,code=null,key='',last=0,quote=null,busy=false;const names={};
// note which game or watch party is open
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='games'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='id')gameId=v;return eq(c,v)};return f}}return q};
const channel=sb.channel.bind(sb);sb.channel=(name,o)=>{if(name.startsWith('watch:'))code=name.slice(6);return channel(name,o)};

const panel=el('div','','display:flex;flex-direction:column;gap:6px;margin-top:14px;text-align:left');
const box=el('div','','height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;border:1.5px solid var(--line);border-radius:18px;padding:10px');
const bar=el('button','','border:0;background:none;color:var(--mute);text-align:left;padding:0 6px');bar.type='button';bar.hidden=true;bar.onclick=()=>{quote=null;bar.hidden=true};
const form=el('form','','display:flex;gap:8px');form.dataset.side=1;
const input=el('input','','flex:1;min-width:0;height:46px;border:1.5px solid var(--line);border-radius:99px;padding:0 18px;background:none;color:var(--ink)');input.placeholder='Message\u2026';input.maxLength=500;
const send=btn('Send',null,true);send.type='submit';send.onpointerdown=e=>e.preventDefault();form.append(input,send);
panel.append(el('small','Tap a message to reply','margin:0;color:var(--mute)'),box,bar,form);
form.onsubmit=async e=>{e.preventDefault();const body=input.value.trim();if(!body||!key)return;input.value='';
 const r=await sb.from('side_chat').insert({chan:key,body,reply:quote});if(r.error){input.value=body;return alert('Not sent: '+r.error.message)}quote=null;bar.hidden=true;load()};

async function load(){if(busy||!key||document.hidden)return;busy=true;const now=key;try{
 const r=await sb.from('side_chat').select('*').eq('chan',now).gt('id',last).order('id').limit(100);if(r.error||now!==key)return;
 const need=[...new Set(r.data.map(x=>x.from_id))].filter(u=>!names[u]);(await people_(need)).forEach(p=>names[p.id]=p.username);if(now!==key)return;
 for(const x of r.data){if(x.id<=last)continue;last=x.id;const own=x.from_id===me,name=own?'You':'@'+(names[x.from_id]||'someone');
  const d=el('div','','flex:none;max-width:82%;padding:7px 12px;border-radius:16px;overflow-wrap:anywhere;cursor:pointer;'+(own?'align-self:flex-end;background:var(--ink);color:var(--bg)':'align-self:flex-start;background:var(--soft)'));
  if(x.reply)d.append(el('div','\u21a9 '+x.reply,'opacity:.65;font-size:12px;border-left:3px solid currentColor;padding-left:6px'));
  if(!own)d.append(el('b',name+' '));d.append(x.body);d.onclick=()=>{quote=(name+': '+x.body).slice(0,80);bar.textContent='\u21a9 '+quote+'  \u2715';bar.hidden=false;input.focus()};box.append(d);box.scrollTop=box.scrollHeight}}finally{busy=false}}

function tick(){const h=location.hash,page=h==='#game'?g('game'):h==='#party'?g('party'):null;if(!page||!me)return;
 const now=h==='#game'?gameId&&'game:'+gameId:code&&'watch:'+code;if(!now||!page.children.length)return;
 if(now!==key){key=now;last=0;quote=null;bar.hidden=true;box.textContent='';input.value=''}
 if(panel.parentElement!==page)page.append(panel);
 if(h==='#party'){
  // the saved chat replaces the temporary one
  const old=page.querySelector('form:not([data-side])');if(old){old.style.display='none';old.previousElementSibling.style.display='none'}
  const frame=page.querySelector('.screen')?.parentElement;if(frame&&!page.querySelector('[data-full]')){const b=btn('\u26f6 Full screen',async()=>{try{await frame.requestFullscreen();await screen.orientation.lock('landscape')}catch{}});b.dataset.full=1;b.style.cssText+=';display:block;margin:10px auto 0';frame.after(b)}}
 load()}
setInterval(tick,1500);
})();

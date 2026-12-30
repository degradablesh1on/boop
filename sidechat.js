(function sidechat(){
if(!g('game')||!g('party')||typeof people_!=='function')return setTimeout(sidechat,200);
let gameId=null,code=null,key='',quote=null,busy=false,again=false,live=null;const names={},seen=new Set();
const from=sb.from.bind(sb);
sb.from=t=>{const q=from(t);if(t==='games'){const select=q.select.bind(q);q.select=(...a)=>{const f=select(...a),eq=f.eq.bind(f);f.eq=(c,v)=>{if(c==='id')gameId=v;return eq(c,v)};return f}}return q};
const channel=sb.channel.bind(sb);sb.channel=(name,o)=>{if(name.startsWith('watch:'))code=name.slice(6);return channel(name,o)};

const CARD='display:flex;flex-direction:column;gap:6px;margin-top:14px;text-align:left';
const LIST='height:190px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px;border:1.5px solid var(--line);border-radius:18px;padding:10px';
const panel=el('div','',CARD),box=el('div','',LIST);
const bar=el('button','','border:0;background:none;color:var(--mute);text-align:left;padding:0 6px');bar.type='button';bar.hidden=true;
const unquote=()=>{quote=null;bar.hidden=true};bar.onclick=unquote;
const form=el('form','','display:flex;gap:8px');form.dataset.side=1;
const input=el('input','','flex:1;min-width:0;height:46px;border:1.5px solid var(--line);border-radius:99px;padding:0 18px;background:none;color:var(--ink)');input.placeholder='Message\u2026';input.maxLength=500;input.enterKeyHint='send';input.autocomplete='off';
const send=btn('Send',null,true);send.type='submit';send.onpointerdown=e=>e.preventDefault();form.append(input,send);
const note=el('small','Tap a message to reply','margin:0;color:var(--mute)');panel.append(note,box,bar,form);

// a game redraws its board after each move: keep the chat in place so the keyboard stays open
const game=g('game');
Object.defineProperty(game,'textContent',{configurable:true,set(){[...this.childNodes].forEach(n=>{if(n!==panel)n.remove()})}});
game.append=(...nodes)=>{for(const n of nodes)game.insertBefore(n,panel.parentElement===game&&n!==panel?panel:null)};
input.onfocus=()=>setTimeout(()=>form.scrollIntoView({block:'nearest',behavior:'smooth'}),300);

const toEnd=()=>box.scrollTop=box.scrollHeight;
// full screen video: the chat sits over its right side
const toggle=btn('\ud83d\udcac',()=>{panel.hidden=!panel.hidden;panel.style.display=panel.hidden?'none':'flex'});
toggle.style.cssText+=';position:absolute;top:10px;left:10px;z-index:4;background:rgba(0,0,0,.55)';
const dark={'--ink':'#fff','--bg':'#111','--soft':'rgba(255,255,255,.18)','--line':'rgba(255,255,255,.35)','--mute':'#ddd'};
function place(){const full=document.fullscreenElement;
 if(full&&full.querySelector('.screen')){panel.style.cssText=CARD+';position:absolute;top:0;right:0;bottom:0;width:min(42%,320px);margin:0;padding:8px;z-index:3;background:rgba(0,0,0,.55);color:#fff';
  for(const k in dark)panel.style.setProperty(k,dark[k]);box.style.cssText=LIST+';height:auto;flex:1;min-height:0;border:0;padding:0';note.hidden=true;full.append(panel,toggle)}
 else{toggle.remove();panel.hidden=false;panel.style.cssText=CARD;box.style.cssText=LIST;note.hidden=false;if(location.hash==='#party')g('party').append(panel)}toEnd()}
document.addEventListener('fullscreenchange',place);
addEventListener('hashchange',()=>{if(document.fullscreenElement&&location.hash!=='#party')document.exitFullscreen()});

function bubble(body,reply,own,name){const d=el('div','','flex:none;max-width:82%;padding:7px 12px;border-radius:16px;overflow-wrap:anywhere;cursor:pointer;'+(own?'align-self:flex-end;background:var(--ink);color:var(--bg)':'align-self:flex-start;background:var(--soft)'));
 if(reply)d.append(el('div','\u21a9 '+reply,'opacity:.65;font-size:12px;border-left:3px solid currentColor;padding-left:6px'));
 if(!own)d.append(el('b',name+' '));d.append(body);d.onclick=()=>{quote=((own?'You':name)+': '+body).slice(0,80);bar.textContent='\u21a9 '+quote+'  \u2715';bar.hidden=false;input.focus()};return d}

async function deliver(d,chan,body,reply){d.style.opacity=.55;d.querySelector('[data-fail]')?.remove();
 const r=await sb.from('side_chat').insert({chan,body,reply}).select('id').single();
 if(r.error){d.style.opacity=1;const f=el('div','Not sent. Tap to retry','color:#e5484d;font-size:12px');f.dataset.fail=1;d.append(f);d.onclick=()=>deliver(d,chan,body,reply);return}
 if(seen.has(r.data.id))d.remove();else{seen.add(r.data.id);d.style.opacity=1;d.dataset.id=r.data.id}}
form.onsubmit=e=>{e.preventDefault();const body=input.value.trim();if(!body||!key)return;input.value='';
 const d=bubble(body,quote,true,'You');box.append(d);toEnd();deliver(d,key,body,quote);unquote()};

async function load(){if(!key||document.hidden)return;if(busy){again=true;return}busy=true;const now=key;try{
 const r=await sb.from('side_chat').select('*').eq('chan',now).order('id',{ascending:false}).limit(60);if(r.error){note.textContent='Reconnecting\u2026';return}note.textContent='Tap a message to reply';
 const need=[...new Set(r.data.map(x=>x.from_id))].filter(u=>!names[u]);if(need.length)(await people_(need)).forEach(p=>names[p.id]=p.username);if(now!==key)return;
 const end=box.scrollHeight-box.scrollTop-box.clientHeight<60;let added=false;
 for(const x of r.data.reverse()){if(seen.has(x.id))continue;const own=x.from_id===me;
  if(own&&[...box.children].some(c=>c.style.opacity==='0.55'))continue;
  seen.add(x.id);box.append(bubble(x.body,x.reply,own,'@'+(names[x.from_id]||'someone')));added=true}
 if(added&&end)toEnd()}finally{busy=false;if(again){again=false;load()}}}

function open_(now){key=now;unquote();box.textContent='';input.value='';seen.clear();
 if(live)sb.removeChannel(live);
 live=sb.channel('side:'+now).on('postgres_changes',{event:'INSERT',schema:'public',table:'side_chat',filter:'chan=eq.'+now},()=>load()).subscribe(s=>{if(s==='SUBSCRIBED')load()});load()}

function tick(){const h=location.hash,page=h==='#game'?g('game'):h==='#party'?g('party'):null;
 if(!page||!me){if(live){sb.removeChannel(live);live=null;key=''}return}
 const now=h==='#game'?gameId&&'game:'+gameId:code&&'watch:'+code;if(!now||!page.children.length)return;
 if(now!==key)open_(now);
 if(panel.parentElement!==page&&!document.fullscreenElement){page.append(panel);toEnd()}
 if(h==='#party'){
  const old=page.querySelector('form:not([data-side])');if(old){old.style.display='none';old.previousElementSibling.style.display='none'}
  const frame=page.querySelector('.screen')?.parentElement;if(frame&&!page.querySelector('[data-full]')){const b=btn('\u26f6 Full screen with chat',async()=>{try{await frame.requestFullscreen();await screen.orientation.lock('landscape')}catch{}});b.dataset.full=1;b.style.cssText+=';display:block;margin:10px auto 0';frame.after(b)}}}
setInterval(tick,500);
setInterval(load,4000);addEventListener('online',load);document.addEventListener('visibilitychange',load);
})();

(function nav(){
if(typeof chatList!=='function'||!g('ch')||!g('fd'))return setTimeout(nav,100);
// each bigger feature lives in its own file
for(const src of ['actions.js','status.js','group.js','extras.js','swipe.js','quick.js','stickers.js','ttt.js'])document.body.append(Object.assign(document.createElement('script'),{src}));
document.head.append(el('style','#profile nav{display:none}#bnav{position:fixed;z-index:14;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));width:min(94%,380px);display:flex;justify-content:space-between;padding:6px;background:var(--bg);border:2px solid var(--ink);border-radius:99px}#bnav[hidden]{display:none}#bnav button{flex:1;border:0;background:none;color:var(--ink);border-radius:99px;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:700}#bnav button[aria-current]{background:var(--ink);color:var(--bg);transform:rotate(-3deg)}#bnav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}body.nav main.on{padding-bottom:96px}'));
const icons={
 Chat:'<path d="M4 12c0-4.5 3.6-7.5 8-7.5s8 3 8 7.5-3.6 7.5-8 7.5c-1.2 0-2.3-.2-3.3-.6L4 20l1.2-3.6C4.4 15.2 4 13.7 4 12z"/><path d="M12 15c-4-2.4-2.6-6 0-3.6 2.6-2.4 4 1.2 0 3.6z"/>',
 Find:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M19 3v4M17 5h4"/>',
 Play:'<rect x="3" y="7" width="18" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M15 12h.01M17.5 14h.01M12 7c0-2 2-1.5 2-3.5"/>',
 Watch:'<rect x="3" y="7" width="18" height="13" rx="4"/><path d="M8 3l4 4 4-4M10.5 11l4 2.5-4 2.5z"/>',
 Me:'<circle cx="12" cy="12" r="8.5"/><path d="M9 10h.01M15 10h.01M8.5 14c2 2.5 5 2.5 7 0"/>'};
const bar=el('div');bar.id='bnav';bar.setAttribute('role','navigation');
const go={Chat:()=>g('ch').click(),Find:()=>g('fd').click(),Play:()=>{g('ch').click();soon('Open a chat and tap \ud83c\udfae')},Watch:()=>soon('Watch together is coming soon \u2661'),Me:()=>{location.hash='profile'}};
function soon(text){document.getElementById('soon')?.remove();const t=el('div',text,'position:fixed;z-index:20;left:50%;transform:translateX(-50%) rotate(-2deg);bottom:96px;white-space:nowrap;background:var(--ink);color:var(--bg);border-radius:99px;padding:10px 18px');t.id='soon';document.body.append(t);setTimeout(()=>t.remove(),1800)}
const tabs={};
for(const name in icons){const b=el('button');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';b.append(el('span',name));b.onclick=go[name];tabs[name]=b;bar.append(b)}
document.body.append(bar);
const where={'#chats':'Chat','#inbox':'Chat','#find':'Find','#view':'Find','#profile':'Me'};
function update(){const now=where[location.hash];bar.hidden=!now||!me;document.body.classList.toggle('nav',!bar.hidden);
 for(const n in tabs)n===now?tabs[n].setAttribute('aria-current','page'):tabs[n].removeAttribute('aria-current')}
addEventListener('hashchange',update);update();setTimeout(update,1500);
})();

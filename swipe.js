(function swipe(){
if(!document.getElementById('rm'))return setTimeout(swipe,100);
document.head.append(el('style','#ms,#rm{touch-action:pan-y;overflow-x:hidden}'));
// swipe friends' messages right, or your own left, to reply
for(const box of [g('ms'),g('rm')]){let row=null,x=0,y=0,dx=0;
 const reset=()=>{if(!row)return;row.style.transition='transform .15s';row.style.transform='';row=null};
 box.addEventListener('touchstart',e=>{row=e.target.closest('[data-id]');dx=0;x=e.touches[0].clientX;y=e.touches[0].clientY;if(row)row.style.transition=''},{passive:true});
 box.addEventListener('touchmove',e=>{if(!row)return;const mx=e.touches[0].clientX-x,my=e.touches[0].clientY-y;if(!dx&&Math.abs(my)>Math.abs(mx))return reset();
  const own=!row.dataset.them&&!row.dataset.from;dx=own?Math.max(-80,Math.min(0,mx)):Math.min(80,Math.max(0,mx));row.style.transform=`translateX(${dx}px)`},{passive:true});
 box.addEventListener('touchend',()=>{const hit=row,far=Math.abs(dx)>55;reset();if(!hit||!far)return;
  const bubble=box.id==='ms'?hit.lastChild.lastChild:hit.lastChild;
  // reuse the reply action from the press and hold menu
  bubble.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
  [...document.querySelectorAll('#act button')].find(b=>b.textContent.startsWith('\u21a9'))?.click()});
 box.addEventListener('touchcancel',reset)}
})();

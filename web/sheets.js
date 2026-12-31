// Only a downward pull that starts at the top dismisses a sheet. Normal
// scrolling and reordering remain native to the inner list.
function installSheetPull(root,dismiss){
  let pull=null,settling=null,blockTap=false;
  function reset(){
    settling?.cancel();
    settling=null;pull=null;
    root.style.translate='';
  }
  function begin(target,x,y,pointer){
    if(settling||target.closest('input,textarea,select,[contenteditable],.sy-grip,[role=slider]'))return;
    for(let node=target;node;node=node.parentElement){
      if(node.scrollTop>1)return;
      if(node===root)break;
    }
    pull={x,y,pointer,at:performance.now(),distance:0,dragging:false};
  }
  function move(e,x,y){
    if(!pull)return;
    const dy=y-pull.y,dx=Math.abs(x-pull.x);
    if(!pull.dragging){
      if(dy<0||dx>Math.max(5,dy*.9)||!e.cancelable){pull=null;return}
      if(dy>0)e.preventDefault();
      if(dy<7)return;
      pull.dragging=true;blockTap=true;
      if(pull.pointer!==undefined)root.setPointerCapture(pull.pointer);
    }
    if(e.cancelable)e.preventDefault();
    pull.distance=Math.max(0,dy-5);
    root.style.translate='0 '+pull.distance+'px';
  }
  function release(cancel=false){
    const drag=pull;pull=null;
    if(!drag?.dragging)return;
    const distance=drag.distance,threshold=Math.min(94,Math.max(52,root.offsetHeight*.2));
    const fast=distance>=32&&distance/Math.max(1,performance.now()-drag.at)>.55;
    const closeIt=!cancel&&(distance>=threshold||fast);
    const finish=()=>{reset();if(closeIt)dismiss()};
    if(reduce.matches||!root.animate){finish();return}
    const target=closeIt?Math.max(distance+20,P.getBoundingClientRect().bottom-root.getBoundingClientRect().top+distance):0;
    const motion=settling=animate(root,[{translate:root.style.translate},{translate:'0 '+target+'px'}],closeIt?175:200);
    motion.onfinish=()=>{if(settling===motion)finish()};
  }
  root.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){release(true);return}
    const t=e.touches[0];
    begin(e.target,t.clientX,t.clientY);
  },{passive:true});
  root.addEventListener('touchmove',e=>{
    if(e.touches.length===1)move(e,e.touches[0].clientX,e.touches[0].clientY);
  },{passive:false});
  root.addEventListener('touchend',()=>release(),{passive:true});
  root.addEventListener('touchcancel',()=>release(true),{passive:true});
  root.addEventListener('pointerdown',e=>{
    blockTap=false;
    if(e.pointerType!=='touch'&&e.isPrimary&&e.button===0)begin(e.target,e.clientX,e.clientY,e.pointerId);
  });
  root.addEventListener('pointermove',e=>{if(pull?.pointer===e.pointerId)move(e,e.clientX,e.clientY)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,e=>{
    if(pull?.pointer===e.pointerId)release(event!=='pointerup');
  });
  root.addEventListener('click',e=>{
    if(blockTap&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  return reset;
}
const resetSheetPull=installSheetPull(sheet,close);
const resetQueuePull=installSheetPull($('#sy-stack'),()=>hideStack(true));

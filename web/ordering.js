// Only render the visible rows, even for a large imported playlist. The draft is
// independent of the playlist so Back and Cancel never modify the saved order.
let ordering=null;
const orderHeight=56;
function cancelOrdering(){
  if(ordering)cancelAnimationFrame(ordering.frame);
  ordering=null;
}
function editOrdering(key,custom){
  const ids=custom?custom.ids:key==='shelf'?orderedShelves().map(pair=>pair[1]):activeList(key)[2];
  if(ids.length<2){close();return}
  const draft=manualOrders.has(key)?inManualOrder(ids,key):ids.slice();
  panel('手动排序','<p class="sy-order-help">拖动右侧横线，或点箭头调整顺序</p>'+
    '<div class="sy-reorder"><div style="height:'+draft.length*orderHeight+'px"></div></div>'+
    tag('finishOrder','完成','sy-action'));
  const area=$('.sy-reorder'),holder=area.firstElementChild;
  const state=ordering={key,draft,area,holder,first:-1,frame:0,drag:null,custom};
  area.addEventListener('scroll',()=>{if(ordering===state&&!state.drag)renderOrdering()});
  area.addEventListener('pointerdown',e=>{
    const grip=e.target.closest('.sy-grip');
    if(!grip||!e.isPrimary||state.drag||e.button!==0)return;
    e.preventDefault();
    const row=grip.parentElement,index=Number(row.dataset.index);
    area.setPointerCapture(e.pointerId);
    const offset=e.clientY-row.getBoundingClientRect().top;
    state.drag={pointer:e.pointerId,from:index,to:index,y:e.clientY,offset};
    row.classList.add('sy-dragging');
    state.frame=requestAnimationFrame(dragOrder);
  });
  area.addEventListener('pointermove',e=>{
    if(state.drag?.pointer===e.pointerId)state.drag.y=e.clientY;
  });
  const release=e=>{
    const drag=state.drag;
    if(!drag||drag.pointer!==e.pointerId)return;
    cancelAnimationFrame(state.frame);
    if(e.type==='pointerup'){
      drag.y=e.clientY;positionOrder(state,false);
      moveOrdered(drag.from,drag.to);
    }
    state.drag=null;
    renderOrdering(true);
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(type,release);
  renderOrdering(true);
}
function orderRow(i){
  const {key,draft}=ordering,id=draft[i],shelf=key==='shelf';
  const [name,detail]=ordering.custom?ordering.custom.label(id):shelf?[lists[id][0],lists[id][2].length+' 首']:songs[id];
  return '<div class="sy-order-row" data-index="'+i+'" style="top:'+i*orderHeight+'px;height:'+orderHeight+'px">'+
    txt(name,detail)+
    '<button data-a="shiftUp" aria-label="上移 '+esc(name)+'" '+(i===0?'disabled':'')+'>'+icon('ChevronDown')+'</button>'+
    '<button data-a="shiftDown" aria-label="下移 '+esc(name)+'" '+(i===draft.length-1?'disabled':'')+'>'+icon('ChevronDown')+'</button>'+
    '<button class="sy-grip" tabindex="-1" aria-label="拖动 '+esc(name)+'"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 13h16M4 18h16"/></svg></button></div>';
}
function renderOrdering(force=false){
  const s=ordering;if(!s)return;
  const first=Math.max(0,Math.floor(s.area.scrollTop/orderHeight)-3);
  if(!force&&first===s.first)return;
  s.first=first;
  const end=Math.min(s.draft.length,first+Math.ceil(s.area.clientHeight/orderHeight)+7);
  let html='';
  for(let i=first;i<end;i++)html+=orderRow(i);
  if(s.drag&&(s.drag.from<first||s.drag.from>=end))html+=orderRow(s.drag.from);
  s.holder.innerHTML=html;
}
function positionOrder(s,scroll){
  const {drag,area,holder,draft}=s,box=area.getBoundingClientRect();
  const y=drag.y-box.top;
  if(scroll){
    const speed=y<32?y-32:y>box.height-32?y-box.height+32:0;
    if(speed)area.scrollTop+=clamp(speed*.3,-12,12);
  }
  const top=clamp(y-drag.offset+area.scrollTop,0,(draft.length-1)*orderHeight);
  drag.to=Math.round(top/orderHeight);
  renderOrdering();
  for(const row of holder.children){
    const index=Number(row.dataset.index);
    if(index===drag.from){
      row.classList.add('sy-dragging');
      row.style.transform='translateY('+(top-index*orderHeight)+'px)';
    }else{
      const shift=index>drag.from&&index<=drag.to?-1:index<drag.from&&index>=drag.to?1:0;
      row.style.transform='translateY('+shift*orderHeight+'px)';
    }
  }
}
function dragOrder(){
  if(!ordering?.drag)return;
  positionOrder(ordering,true);
  ordering.frame=requestAnimationFrame(dragOrder);
}
function moveOrdered(from,to){
  const ids=ordering.draft;
  if(from===to||to<0||to>=ids.length)return;
  ids.splice(to,0,ids.splice(from,1)[0]);
}
function shiftOrdered(b,by){
  if(!ordering||ordering.drag)return;
  const index=Number(b.parentElement.dataset.index),to=index+by;
  moveOrdered(index,to);
  const {area}=ordering;
  if(to*orderHeight<area.scrollTop)area.scrollTop=to*orderHeight;
  if((to+1)*orderHeight>area.scrollTop+area.clientHeight)area.scrollTop=(to+1)*orderHeight-area.clientHeight;
  renderOrdering(true);
  const row=area.querySelector('[data-index="'+to+'"]');
  (row?.querySelector('[data-a="'+b.dataset.a+'"]:enabled')||row?.querySelector('button:enabled'))?.focus({preventScroll:true});
}
function saveOrdering(){
  if(!ordering||ordering.drag)return;
  if(ordering.custom)return ordering.custom.save(ordering.draft);
  const {key,draft}=ordering,old=manualOrders.get(key),order=sortBy[key];
  manualOrders.set(key,draft);sortBy[key]=6;
  if(!storePlayer()){
    if(old)manualOrders.set(key,old);else manualOrders.delete(key);
    sortBy[key]=order;return;
  }
  close();drawPage(false);notify('已保存手动排序');
}

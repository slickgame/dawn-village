import React,{useEffect,useRef,useState} from 'react';
import {carouselDropPage,carouselStops,closestCarouselPage} from './inkRecordCarousel.js';

function stopList(node) {
  const viewport=node.getBoundingClientRect().left;
  const offsets=[...node.firstElementChild.children].map(card=>card.getBoundingClientRect().left-viewport+node.scrollLeft);
  return carouselStops(offsets,node.scrollWidth,node.clientWidth);
}

export default function InkRecordCarousel({children}) {
  const ref=useRef(null), pointer=useRef(null);
  const [dragging,setDragging]=useState(false);
  const cards=React.Children.count(children);
  const [{page,count},setPage]=useState({page:0,count:1});
  const read=()=>{
    const node=ref.current;
    if(!node)return;
    const stops=stopList(node);
    const next={page:closestCarouselPage(stops,node.scrollLeft),count:stops.length};
    setPage(prev=>prev.page===next.page&&prev.count===next.count?prev:next);
  };
  useEffect(()=>{
    const node=ref.current;
    if(!node)return;
    read();
    if(typeof ResizeObserver!=='function')return;
    const resize=new ResizeObserver(read);
    resize.observe(node);
    resize.observe(node.firstElementChild);
    return ()=>resize.disconnect();
  },[cards]);
  const go=(index)=>{
    const node=ref.current;
    const stops=stopList(node);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollTo({left:stops[Math.max(0,Math.min(stops.length-1,index))],behavior:reduced?'auto':'smooth'});
  };
  const step=(by)=>{
    const node=ref.current;
    go(closestCarouselPage(stopList(node),node.scrollLeft)+by);
  };
  const down=event=>{
    const node=event.currentTarget;
    if(!event.isPrimary||event.button!==0||node.scrollWidth-node.clientWidth<=1)return;
    pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY,left:node.scrollLeft,moved:false};
    node.setPointerCapture(event.pointerId);
  };
  const move=event=>{
    const start=pointer.current;
    if(!start||event.pointerId!==start.id)return;
    const dx=start.x-event.clientX, dy=event.clientY-start.y;
    if(!start.moved) {
      if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){pointer.current=null;return;}
      if(Math.abs(dx)<7)return;
      start.moved=true;setDragging(true);
    }
    event.preventDefault();
    event.currentTarget.scrollLeft=start.left+dx;
  };
  const finish=(event,canceled=false)=>{
    const node=event.currentTarget, start=pointer.current;
    if(!start||start.id!==event.pointerId)return;
    pointer.current=null;
    if(!start.moved)return;
    setDragging(false);
    const stops=stopList(node), dx=start.x-event.clientX;
    if(canceled)go(closestCarouselPage(stops,start.left));
    else {
      node.scrollLeft=start.left+dx;
      go(carouselDropPage(stops,start.left,node.scrollLeft,dx));
    }
  };
  const keyboard=event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||count<=1)return;
    event.preventDefault();
    if(event.key==='Home'||event.key==='End')go(event.key==='Home'?0:count-1);
    else step(event.key==='ArrowLeft'?-1:1);
  };
  return <section className="ink-carousel" role="region" aria-roledescription="carousel" aria-label="Field Record results">
    <div className="ink-carousel-view" ref={ref} tabIndex={count>1?0:undefined} aria-label="Result cards"
      onScroll={read} onPointerDown={down} onPointerMove={move} onPointerUp={event=>finish(event)}
      onPointerCancel={event=>finish(event,true)} onLostPointerCapture={event=>finish(event,true)} onKeyDown={keyboard}
      data-overflow={count>1} data-dragging={dragging}>
      <div className="ink-carousel-track" data-cards={cards}>{children}</div>
    </div>
    {count>1&&<div className="ink-carousel-tools">
      <button type="button" aria-label="Previous results" disabled={page===0} onClick={()=>step(-1)}>←</button>
      <div className="ink-carousel-dots" aria-label="Result pages">
        {Array.from({length:count},(_,index)=><button key={index} type="button" aria-current={page===index?'true':undefined}
          aria-label={'Go to result page '+(index+1)} onClick={()=>go(index)}><span aria-hidden="true"/></button>)}
      </div>
      <span className="ink-carousel-hint">Drag to browse</span>
      <span className="ink-carousel-count" aria-live={dragging?'off':'polite'} aria-atomic="true">Page {page+1} of {count}</span>
      <button type="button" aria-label="Next results" disabled={page===count-1} onClick={()=>step(1)}>→</button>
    </div>}
  </section>;
}

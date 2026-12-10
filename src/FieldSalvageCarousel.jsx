import React,{useRef,useState} from 'react';
import {clampSalvageSlide,salvageSwipeTarget} from './fieldSalvageCarouselState.js';
import './field-salvage-carousel.css';

function Chevron({previous}) {
  return <svg viewBox="0 0 32 22" aria-hidden="true" focusable="false">
    <path d={previous?'M24 11H8m7-7-7 7 7 7':'M8 11h16m-7-7 7 7-7 7'} fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export default function FieldSalvageCarousel({slides}) {
  const [position,setPosition]=useState(0);
  const pointer=useRef(null);
  const track=useRef(null);
  const count=slides.length, current=clampSalvageSlide(position,count);
  const go=index=>setPosition(clampSalvageSlide(index,count));
  const pointerMatches=event=>pointer.current?.id===event.pointerId;
  function onDown(event) {
    if (!event.isPrimary||event.button!==0||pointer.current) return;
    pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY,width:event.currentTarget.clientWidth};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onMove(event) {
    if (!pointerMatches(event)) return;
    const {x,y,width}=pointer.current;
    const dx=event.clientX-x,dy=event.clientY-y;
    if (Math.abs(dx)<=Math.abs(dy)||Math.abs(dx)<5) {
      track.current.removeAttribute('data-dragging');
      track.current.style.removeProperty('--fsv-drag');
      return;
    }
    const atEdge=(dx>0&&current===0)||(dx<0&&current===count-1);
    const offset=Math.max(-width,Math.min(width,dx*(atEdge ? .24 : 1)));
    track.current.setAttribute('data-dragging','true');
    track.current.style.setProperty('--fsv-drag',offset+'px');
  }
  function endDrag(event, commit) {
    if (!pointerMatches(event)) return;
    const {x,y,width}=pointer.current;
    pointer.current=null;
    track.current.removeAttribute('data-dragging');
    track.current.style.removeProperty('--fsv-drag');
    if (commit) go(salvageSwipeTarget(current,count,{dx:event.clientX-x,dy:event.clientY-y,width}));
  }
  function onKeys(event) {
    const target={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:count-1}[event.key];
    if (target===undefined) return;
    event.preventDefault();
    go(target);
  }
  return <div className="fsv-item-carousel" role="group" aria-roledescription="carousel" aria-label="Recovered finds">
    <div className="fsv-carousel-window" tabIndex={0} role="group" aria-label="Find slides. Use left and right arrow keys to browse."
      onKeyDown={onKeys} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={event=>endDrag(event,true)}
      onPointerCancel={event=>endDrag(event,false)} onLostPointerCapture={event=>endDrag(event,false)}>
      <div className="fsv-carousel-track" style={{'--fsv-slide':current}} ref={track}>
        {slides.map(({id,label,card},index)=><div className="fsv-carousel-slide" key={id} aria-hidden={index!==current}
          role="group" aria-roledescription="slide" aria-label={label+', '+(index+1)+' of '+count}>{card}</div>)}
      </div>
    </div>
    <div className="fsv-carousel-controls">
      <button type="button" aria-label="Previous find" disabled={current===0} onClick={()=>go(current-1)}><Chevron previous/></button>
      <p className="fsv-carousel-count" role="status"><span className="fsv-carousel-a11y">{slides[current].label}. </span>
        Find {current+1} of {count}<span className="fsv-carousel-hint" aria-hidden="true"> · Drag to browse</span></p>
      <button type="button" aria-label="Next find" disabled={current===count-1} onClick={()=>go(current+1)}><Chevron/></button>
    </div>
  </div>;
}

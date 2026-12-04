export function carouselStops(offsets,scrollWidth,viewportWidth) {
  const last=Math.max(0,scrollWidth-viewportWidth);
  const stops=[0,...offsets,last].filter(Number.isFinite)
    .map(offset=>Math.min(last,Math.max(0,offset))).sort((a,b)=>a-b);
  return stops.reduce((unique,offset)=>{
    if(!unique.length||offset-unique.at(-1)>1)unique.push(offset);
    else if(unique.length>1&&offset===last)unique[unique.length-1]=last;
    return unique;
  },[]);
}

export function closestCarouselPage(stops,offset) {
  return stops.reduce((best,point,index)=>Math.abs(point-offset)<Math.abs(stops[best]-offset)?index:best,0);
}

export function carouselDropPage(stops,start,current,travel,threshold=45) {
  const from=closestCarouselPage(stops,start), nearest=closestCarouselPage(stops,current);
  if(nearest!==from || Math.abs(travel)<threshold)return nearest;
  return Math.min(stops.length-1,Math.max(0,from+Math.sign(travel)));
}

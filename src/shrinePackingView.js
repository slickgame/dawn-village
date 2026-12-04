export function usesShrinePacking(tier,classicPreview=false) {
  return !classicPreview&&(tier==='Bronze'||tier==='Silver');
}

// Read-only slot preview. The ordinary pack transaction still validates the
// actual discard quantities and decides whether the entire bundle can fit.
export function shrinePackProjection({limit,room,leaving,needed}) {
  const occupied=limit-room;
  const kept=Math.max(0,occupied-leaving);
  const projected=kept+needed;
  return {
    occupied,projected,shortfall:Math.max(0,projected-limit),
    slots:Array.from({length:limit},(_,i)=>i<kept?'kept':i<projected?'incoming':'empty'),
  };
}

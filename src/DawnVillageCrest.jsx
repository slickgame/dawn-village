import React from 'react';

// Locked Dawn mark: a single horizon and three separate rays, no sun disk.
export default function DawnVillageCrest({className,width,height}) {
  return <svg viewBox="0 0 64 48" className={className} width={width} height={height} aria-hidden="true" focusable="false">
    <path d="M6 42h52M18 28L9 15M32 24V5M46 28l9-13" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
  </svg>;
}

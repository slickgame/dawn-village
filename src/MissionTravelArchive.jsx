import React, { useLayoutEffect, useRef, useState } from 'react';
import {MissionTravelMap} from './MissionTravelStop.jsx';
import './mission-travel-archive.css';

// The assignment's script and the journey to it are separate. Existing saves
// without a persisted itinerary are left intact, not given invented visits.
export default function MissionTravelArchive({run}) {
  const [expanded, setExpanded] = useState(false);
  const map = useRef(null);
  const travel = run?.missions?.activeMission?.travelItinerary;
  useLayoutEffect(() => {
    const viewport = map.current?.querySelector('.mpg-scroll');
    if (!viewport) return;
    const reached = Array.from(viewport.querySelectorAll('.mpg-point[data-path-map-state="reached"]')).at(-1);
    const current = reached || viewport.querySelector('.mpg-point[data-path-map-state="current"]');
    if (current) {
      viewport.scrollTop += current.getBoundingClientRect().bottom - viewport.getBoundingClientRect().bottom + 12;
    }
  }, [expanded,travel]);
  if (!travel) return null;

  return <details className="mission-travel-archive" onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>
      <img src="/images/mission-debrief/cel-icons/map.webp" alt="" width="25" height="25"/>
      <span><b>Travel route</b><small>View your mission's activity stops</small></span>
    </summary>
    {expanded && <div ref={map} className="mission-travel-archive-map">
      <MissionTravelMap run={run}/>
    </div>}
  </details>;
}

import React, { useState } from 'react';
import MissionDebriefC from './MissionDebriefC.jsx';
import example from './missionDebriefExample.json';

const urlParams = () => new URLSearchParams(window.location.search);

function navigateTo(preview = null) {
  const url = new URL(window.location.href);
  url.searchParams.delete('tab');
  url.searchParams.delete('state');
  url.searchParams.delete('slot');
  if (preview) url.searchParams.set('preview', preview);
  else url.searchParams.delete('preview');
  window.location.assign(url);
}

/** An immediate look at the real report component, without reading or writing any saves. */
export default function MissionDebriefPreview() {
  const [finalized, setFinalized] = useState(() => urlParams().get('state') !== 'unfiled');
  const sample = finalized ? example.filed : example.pending;
  return <MissionDebriefC
    run={sample.run}
    report={sample.report}
    finalized={finalized}
    initialTab={urlParams().get('tab') || 'overview'}
    onFile={() => setFinalized(true)}
    onReviewLater={() => navigateTo('roadblock-campaign')}
    onMissionBoard={() => navigateTo('roadblock-campaign')}
    onReturnToVillage={() => navigateTo()}
  />;
}

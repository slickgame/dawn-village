import React from 'react';
import FieldPortrait from './FieldPortrait.jsx';

// The published field portrait is also available as directly served cel art.
const rinPortrait = '/images/field-first-aid/a2/rin-neutral.webp';

export default function PreparationPortrait(props) {
  return <FieldPortrait {...props} portraitOverride={props.actorId === 'player-jonin' ? rinPortrait : undefined} />;
}

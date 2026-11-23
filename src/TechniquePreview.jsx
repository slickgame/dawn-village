import React, {createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {AFFINITIES} from './gameData.js';
import {handSignCountForAction} from './handSignTimeline.js';
import {creationTechnique, includedIds, techniqueReason} from './joninCreation.js';
import {techniqueCardArt} from './techniqueCardArt.js';
import './technique-preview.css';

const PreviewContext = createContext(null);
const CREATOR_ART = `${import.meta.env.BASE_URL}images/creator`;
const TARGETS = {enemy: 'One enemy', self: 'Self', ally: 'One ally', any: 'One target'};
const EFFECTS = {
  'ember-shot': 'Fires an immediate ember that can inflict Burn for four target turns on damage.',
  'water-bullet': 'On damage, applies Wet for three target turns and rinses minor Burn.',
  'wind-cutter': 'Deals cutting damage with a chance to inflict Off-Balance.',
  'spark-needle': 'A lightning pulse can inflict Paralysis for four target turns.',
};

function effectSummary(technique) {
  const description = technique.description?.split(' Beginner study:')[0]?.trim() ?? '';
  return EFFECTS[technique.id] ?? (description.match(/^.*?[.!?](?=\s+[A-Z]|$)/)?.[0] || description);
}

function Tooltip({id, anchor, technique, jonin, onEnter, onLeave}) {
  const shell = useRef(null);
  const card = useRef(null);
  const signs = handSignCountForAction(technique);
  const included = includedIds(jonin).includes(technique.id);
  const art = techniqueCardArt(technique);
  const flourish = included && art.dedicated ? art.background : AFFINITIES.includes(technique.element)
    ? `${CREATOR_ART}/affinity/${technique.element.toLowerCase()}-detail.webp` : null;
  const blocked = included ? '' : techniqueReason(jonin, technique);
  const prerequisite = technique.prerequisiteText?.replace(/\s*\((?:PLN-)?[A-Z]+-\d+\)/g, '')
    .replace(/^Requires\s+/i, '').replace(/;\s*/g, ' · ');
  const requirement = (prerequisite !== `${technique.element} affinity` && prerequisite) ||
    (technique.requires && creationTechnique(technique.requires)?.label) || technique.requiredEquipment?.join(', ');
  const cooldown = technique.cooldownLabel && !/^\d+$/.test(technique.cooldownLabel) ? technique.cooldownLabel :
    (technique.cooldown > 0 && `${technique.cooldown} turn${technique.cooldown === 1 ? '' : 's'} to reuse`);
  const notes = [blocked || (requirement && `Requires ${requirement}`),
    technique.oncePerEncounter ? 'Once per encounter' : cooldown,
    technique.duration && !/^instant\.?$/i.test(technique.duration) && technique.duration.replace(/;\s*/g, ' · '),
  ].filter(Boolean).join(' · ');
  const target = technique.targetLabel || (technique.area && technique.maxTargets > 1 && `Up to ${technique.maxTargets} targets`) || TARGETS[technique.targetType];

  useLayoutEffect(() => {
    const margin = 10;
    const gap = 14;
    const clamp = (value, low, high) => Math.min(Math.max(value, low), Math.max(low, high));
    const element = shell.current;
    function place() {
      const rect = anchor.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      const listBounds = anchor.closest('.jc-catalogue, .jc-selected-list')?.getBoundingClientRect();
      const topEdge = Math.max(0, listBounds?.top ?? 0);
      const bottomEdge = Math.min(viewportHeight, listBounds?.bottom ?? viewportHeight);
      if (!anchor.isConnected || rect.bottom <= topEdge || rect.top >= bottomEdge) {
        element.style.visibility = 'hidden';
        return;
      }

      const width = element.offsetWidth;
      const contentHeight = card.current.scrollHeight;
      const centerX = rect.left + rect.width / 2;
      let centerY = (Math.max(rect.top, topEdge) + Math.min(rect.bottom, bottomEdge)) / 2;
      let side = 'left';
      let maxHeight = viewportHeight - margin * 2;
      let left = rect.left - width - gap;
      let top;
      if (left < margin && rect.right + width + gap <= viewportWidth - margin) {
        side = 'right';
        left = rect.right + gap;
      } else if (left < margin) {
        const roomAbove = Math.max(0, rect.top - gap - margin);
        const roomBelow = Math.max(0, viewportHeight - rect.bottom - gap - margin);
        side = roomAbove >= Math.min(contentHeight, roomBelow) ? 'above' : 'below';
        maxHeight = side === 'above' ? roomAbove : roomBelow;
        left = clamp(centerX - width / 2, margin, viewportWidth - width - margin);
        top = side === 'above' ? rect.top - gap - Math.min(contentHeight, maxHeight) : rect.bottom + gap;
      }
      const illustratedCard = side === 'left' && viewportWidth > 760 && anchor.closest('.jst-card');
      if (illustratedCard) {
        const bounds = illustratedCard.getBoundingClientRect();
        centerY = Math.min(centerY + bounds.height * .18, bottomEdge, viewportHeight - margin);
      }
      const height = Math.min(contentHeight, maxHeight);
      top ??= clamp(centerY - height * .4, margin, viewportHeight - height - margin);
      const affinityPanel = side === 'left' && anchor.closest('.jan-detail');
      if (affinityPanel) top = Math.max(margin, Math.min(top, affinityPanel.getBoundingClientRect().bottom - height - 4));
      const pointer = side === 'left' || side === 'right'
        ? clamp(centerY - top, 19, height - 19)
        : clamp(centerX - left, 19, width - 19);
      element.dataset.side = side;
      element.style.left = `${left}px`;
      element.style.top = `${top}px`;
      element.style.setProperty('--jtp-max-height', `${maxHeight}px`);
      element.style.setProperty('--jtp-pointer', `${pointer}px`);
      element.style.visibility = height >= 90 ? 'visible' : 'hidden';
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    const observer = new ResizeObserver(place);
    observer.observe(anchor);
    observer.observe(card.current);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchor, technique, jonin]);

  return createPortal(
    <div ref={shell} className="jtp-tooltip" id={id} role="tooltip" onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <div className="jtp-card" ref={card}>
        <img className="jtp-frame" src={`${CREATOR_ART}/technique-preview/tooltip-frame.webp`} alt="" aria-hidden="true" />
        {flourish && <img className="jtp-flourish" src={flourish} alt="" aria-hidden="true" />}
        <div className="jtp-content">
          <div className="jtp-title"><strong>{technique.label}</strong>{technique.rank && <span>{technique.rank} rank</span>}</div>
          <p className="jtp-meta">{[technique.element, technique.category].filter(Boolean).join(' ')}{target && ` · ${target}`}</p>
          <p className="jtp-effect">{effectSummary(technique)}</p>
          <div className="jtp-facts">
            <div><strong>{included ? 'Included' : `${technique.tp ?? 0} TP`}</strong><small>To learn</small></div>
            <div><strong>{technique.cost ?? 0} Chakra</strong><small>Base per use</small></div>
            <div><strong>{signs ? `${signs} hand sign${signs === 1 ? '' : 's'}` : 'Immediate'}</strong><small>To cast</small></div>
          </div>
          {notes && <p className="jtp-requirement">{notes}</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function TechniquePreviewProvider({jonin, children}) {
  const [preview, setPreview] = useState(null);
  const timer = useRef(null);
  const returnFocus = useRef(null);
  const id = useId();
  const hold = useCallback(() => window.clearTimeout(timer.current), []);
  const dismiss = useCallback(anchor => {
    hold();
    setPreview(current => !anchor || anchor === current?.anchor ? null : current);
  }, [hold]);

  useEffect(() => hold, [hold]);
  useEffect(() => {
    if (!preview) return;
    function escape(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismiss();
      }
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [preview, dismiss]);

  function open(anchor, technique) {
    hold();
    returnFocus.current = null;
    setPreview({anchor, technique});
  }

  function hover(event, technique) {
    if (event.pointerType === 'touch') return;
    // Closing a dialog can send a pointer-enter as the backdrop disappears.
    if (returnFocus.current && event.type === 'pointerenter') return;
    if (!returnFocus.current && event.type === 'pointermove') return;
    open(event.currentTarget, technique);
  }

  function leave(anchor) {
    hold();
    timer.current = window.setTimeout(() => {
      if (!anchor.matches(':focus-visible')) dismiss(anchor);
    }, 170);
  }

  function focus(anchor, technique) {
    if (returnFocus.current !== anchor && anchor.matches(':focus-visible')) {
      open(anchor, technique);
    }
  }

  function blur(anchor, nextFocus) {
    if (returnFocus.current === anchor && !nextFocus?.closest?.('dialog')) returnFocus.current = null;
    dismiss(anchor);
  }

  function inspect(anchor, technique, onInspect) {
    dismiss();
    returnFocus.current = anchor;
    if (document.activeElement !== anchor) anchor.focus({preventScroll: true});
    onInspect(technique);
  }

  return <PreviewContext.Provider value={{id, preview, hover, leave, focus, blur, dismiss, inspect}}>
    {children}
    {preview && <Tooltip id={id} anchor={preview.anchor} technique={preview.technique} jonin={jonin} onEnter={hold} onLeave={() => leave(preview.anchor)} />}
  </PreviewContext.Provider>;
}

export function TechniquePreviewButton({technique, onInspect, children, ...props}) {
  const {id, preview, hover, leave, focus, blur, dismiss, inspect} = useContext(PreviewContext);
  const ref = useRef(null);
  const expanded = !!preview && preview.anchor === ref.current;

  useEffect(() => {
    const anchor = ref.current;
    return () => dismiss(anchor);
  }, [dismiss]);

  return <button {...props} ref={ref} type="button" aria-haspopup={technique ? 'dialog' : undefined}
    aria-describedby={expanded ? id : undefined} data-preview-open={expanded || undefined}
    onPointerEnter={event => technique && hover(event, technique)}
    onPointerMove={event => technique && hover(event, technique)}
    onPointerLeave={event => leave(event.currentTarget)}
    onFocus={event => technique && focus(event.currentTarget, technique)}
    onBlur={event => blur(event.currentTarget, event.relatedTarget)}
    onClick={event => technique && inspect(event.currentTarget, technique, onInspect)}>
    {children}
  </button>;
}

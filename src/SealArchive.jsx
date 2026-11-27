import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { fieldRecordArt } from './fieldInspectionArt.js';
import './seal-archive.css';

const archiveArt = '/images/ui/seal-archive/';
const tabs = ['Overview', 'Techniques', 'Equipment'];
const disciplineGlyphs = { Ninjutsu: 'techniques', Taijutsu: 'taijutsu', Genjutsu: 'genjutsu' };

function Glyph({ name }) {
  return <span className="archive-glyph" aria-hidden="true"
    style={{ '--archive-glyph': 'url(' + archiveArt + 'icon-' + name + '.webp)' }}/>;
}

function Portrait({ seal }) {
  const [failed, setFailed] = useState([]);
  const src = [seal.archiveArt, seal.art, fieldRecordArt].find(url => url && !failed.includes(url));
  return <div className="archive-medallion" aria-hidden="true">
    <div className="archive-portrait-inset">
      {src && <img src={src} alt="" data-fit={src === seal.archiveArt ? 'cover' : src === seal.art ? seal.artFit : 'contain'}
        onError={() => setFailed(previous => [...previous, src])}/>}
    </div>
    <span className="archive-maker"/>
  </div>;
}

function Vital({ vital }) {
  if (!vital) return null;
  return <div className="archive-vital" role="meter" aria-label={vital.label}
    aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(vital.percentage)} aria-valuetext={vital.value}
    data-meter={vital.label} style={{ '--archive-fill': vital.percentage + '%' }}>
    <b>{vital.label} {vital.value}</b>
  </div>;
}

function RecordRows({ rows, findings = {}, renderValue }) {
  return <dl className="archive-rows">{rows.map(({ label, value }) =>
    <div key={label} data-new-finding={findings[label] ? label : undefined}>
      <dt>{label} {findings[label] && <span className="archive-row-new">New</span>}</dt>
      <dd>{renderValue ? renderValue(label, value) : value}</dd>
    </div>)}</dl>;
}

function RangeButton({ technique, onPreview }) {
  return <button type="button" className="archive-range-button"
    data-archive-preview-key={technique.key}
    aria-label={'Preview range of ' + technique.name}
    onClick={() => onPreview(technique.key)}>Preview range</button>;
}

function RecordedTechniques({ value, ranges, onPreview }) {
  return <ul className="archive-recorded-techniques">{value.split(', ').map(name => {
    const technique = ranges.find(entry => entry.name === name);
    return <li key={name}><span>{name}</span>
      {technique && <RangeButton technique={technique} onPreview={onPreview}/>}
    </li>;
  })}</ul>;
}

function EnemyReport({ group, findings, expanded, onToggle, ranges, onPreview }) {
  const bodyId = useId();
  const drawer = useRef(null);
  useLayoutEffect(() => {
    if (!expanded || !drawer.current) return;
    const report = drawer.current.closest('.archive-report');
    const scroller = report.parentElement;
    const viewport = scroller.getBoundingClientRect();
    const content = drawer.current.getBoundingClientRect();
    const heading = report.getBoundingClientRect();
    if (content.top + Math.min(54, content.height) > viewport.bottom) {
      const top = content.bottom - heading.top <= viewport.height ? heading.top : content.top - 30;
      scroller.scrollTop += top - viewport.top;
    }
  }, [expanded]);
  const cast = group.title === 'Cast details';
  const action = cast ? 'Cast Read' : 'Analyze';
  const primary = group.rows.find(row => row.label === (cast ? 'Cast Read' : 'Combat profile'));
  const secondary = group.rows.find(row => row.label === (cast ? 'Completion' : 'Observed strengths'));
  const fresh = group.rows.some(row => findings[row.label]);
  const acquired = group.rows.some(row => row.label !== 'Sensory report');
  const split = cast ? primary?.value.split(' · ') : null;
  const headline = cast ? split?.[0] : primary?.value;
  const [, rank, type, nature] = split || [];
  const distinctNature = nature && type?.toLowerCase() !== (nature + ' Release').toLowerCase() && type !== nature;
  const castFacts = [rank && (/^[EDCBAS]$/.test(rank) ? rank + ' rank' : rank), type,
    distinctNature ? nature : null, secondary?.value].filter(Boolean).join(' · ');
  const subsequentFinding = group.rows.find(row => findings[row.label] && row !== primary && row !== secondary);
  const showChanged = fresh && subsequentFinding && !findings[primary?.label] && !findings[secondary?.label];
  const subline = showChanged ? subsequentFinding.label + ' · ' + subsequentFinding.value
    : cast ? castFacts : secondary?.value?.replaceAll(', ', ' · ');
  const castRange = cast && !group.locked ? ranges[0] : null;
  return <section className="archive-report" data-seal-group={group.title} data-locked={group.locked}
    data-fresh-seal={fresh || undefined} data-expanded={expanded || undefined}>
    <div className="archive-slip">
      <div className="archive-source-title">
        <span className="archive-source-stamp" data-cast={cast || undefined} data-fractured={fresh || undefined} aria-hidden="true"/>
        <h4>{action}</h4>
      </div>
      <div className="archive-report-summary">
        {fresh && <span className="archive-new">New</span>}
        {headline && <strong className="archive-report-banner">{headline}</strong>}
        {subline && <p className="archive-summary-facts">{subline}</p>}
        {group.guidance && <p className="archive-lock-guidance"><span className="archive-lock" aria-hidden="true"/>{group.guidance}</p>}
        {group.source && <span className="archive-sr sensory-finding-source" data-fresh={fresh || undefined}>
          {fresh ? 'Revealed by ' : 'Source · '}{group.source}</span>}
        {acquired && <div className="archive-report-actions">
          <button type="button" className="archive-read-button" aria-controls={bodyId} aria-expanded={expanded}
            aria-label={(expanded ? 'Hide ' : 'Show ') + action + ' findings'} onClick={onToggle}>
            {expanded ? 'Close findings' : 'View findings'} <span aria-hidden="true">{expanded ? '▴' : '▾'}</span>
          </button>
          {castRange && <RangeButton technique={castRange} onPreview={onPreview}/>}
        </div>}
      </div>
    </div>
    {acquired && <div className="archive-report-fold" id={bodyId} ref={drawer} hidden={!expanded}>
      <RecordRows rows={group.rows} findings={findings} renderValue={(label, value) =>
        !cast && ranges.length > 0 && label === 'Recorded techniques'
          ? <RecordedTechniques value={value} ranges={ranges} onPreview={onPreview}/> : value}/>
    </div>}
  </section>;
}

function AllyOverview({ profile }) {
  const disciplines = profile.overview.filter(row => Object.hasOwn(disciplineGlyphs, row.label));
  const other = profile.overview.filter(row => !Object.hasOwn(disciplineGlyphs, row.label));
  if (profile.specialty && !other.some(row => row.label === 'Specialty')) other.unshift({ label:'Specialty', value:profile.specialty });
  const tool = profile.equipment.find(row => /^\d+$/.test(String(row.value)));
  return <>
    {disciplines.length > 0 && <dl className="archive-disciplines">{disciplines.map(({ label, value }) =>
      <div key={label}><dt><span className="archive-glyph-block"><Glyph name={disciplineGlyphs[label]}/></span>{label}</dt><dd>{value}</dd></div>
    )}</dl>}
    {tool && <p className="archive-carry"><Glyph name={tool.label === 'Kunai' ? 'kunai' : 'equipment'}/>
      <span>{tool.label} ×{tool.value}</span></p>}
    {other.length > 0 && (disciplines.length ? <details className="archive-attributes"><summary>More attributes</summary>
      <RecordRows rows={other}/></details> : <RecordRows rows={other}/>)}
    {!profile.overview.length && !tool && <p className="archive-empty">No attributes recorded.</p>}
  </>;
}

function AllyTechniques({ techniques, ranges, onPreview, opened }) {
  if (!techniques.length) return <p className="archive-empty">No techniques recorded.</p>;
  return <div className="archive-techniques">{techniques.map(technique => {
    const range = ranges.find(entry => entry.name === technique.name);
    return <details className="archive-technique" key={technique.id}
      data-archive-technique={technique.id} open={opened.includes(technique.id) || undefined}>
      <summary><span>{technique.name}</span>{technique.rank && <small>{technique.rank}</small>}</summary>
      <div>{[technique.type, technique.cost != null ? technique.cost + ' chakra' : null, technique.range]
        .filter(Boolean).join(' · ')}</div>
      {technique.description && <p>{technique.description}</p>}
      {range && <RangeButton technique={range} onPreview={onPreview}/>}
    </details>;
  })}</div>;
}

function AllyFolio({ profile, tab, setTab, ranges, onPreview, opened }) {
  const tabId = useId();
  const buttons = useRef({});
  const navigate = (event, name) => {
    const index = tabs.indexOf(name);
    const next = { ArrowDown:(index + 1) % tabs.length, ArrowRight:(index + 1) % tabs.length,
      ArrowUp:(index + tabs.length - 1) % tabs.length, ArrowLeft:(index + tabs.length - 1) % tabs.length,
      Home:0, End:tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setTab(tabs[next]);
    buttons.current[tabs[next]]?.focus();
  };
  return <div className="archive-ally-folio">
    <div className="archive-tabs" role="tablist" aria-label="Full profile">
      {tabs.map(name => <button type="button" role="tab" key={name} id={tabId + name} aria-controls={tabId + 'sheet'}
        aria-selected={tab === name} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)} onKeyDown={event => navigate(event, name)}
        ref={node => { buttons.current[name] = node; }}>
        <Glyph name={name.toLowerCase()}/><span>{name}</span>
      </button>)}
    </div>
    <div key={tab} className="archive-page-content" role="tabpanel" id={tabId + 'sheet'} data-archive-tab={tab}
      aria-labelledby={tabId + tab} tabIndex={0}>
      <h4 className="archive-page-title">{tab}</h4>
      {tab === 'Overview' ? <AllyOverview profile={profile}/> : tab === 'Techniques'
        ? <AllyTechniques techniques={profile.techniques} ranges={ranges} onPreview={onPreview} opened={opened}/>
        : profile.equipment.length ? <RecordRows rows={profile.equipment}/> : <p className="archive-empty">No equipment recorded.</p>}
    </div>
  </div>;
}

function archiveScroller(dialog) {
  return dialog.querySelector('.archive-reports,.archive-page-content');
}

export function SealArchive({ subject, onRead, onDismiss, onBack, onPreviewRange, resume }) {
  const dialog = useRef(null);
  const close = useRef(null);
  const read = useRef(false);
  const backdrop = useRef(false);
  const [findings, setFindings] = useState(resume?.findings || {});
  const [groups, setGroups] = useState(resume?.groups || {});
  const [tab, setTab] = useState(resume?.tab || 'Overview');
  const [rangeUnavailable, setRangeUnavailable] = useState(false);
  const titleId = useId();
  const statusId = useId();
  const seal = subject.seal;
  const ally = seal.allyProfile;
  const subtitle = ally ? [ally.rank, ally.affinity].filter(Boolean).join(' · ') || subject.subtitle : subject.subtitle;
  const ranges = onPreviewRange ? seal.rangeTechniques || [] : [];
  const count = Object.keys(findings).length;
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const restoredControl = resume && Array.from(node.querySelectorAll('[data-archive-preview-key]'))
      .find(button => button.dataset.archivePreviewKey === resume.focusKey);
    (restoredControl || close.current).focus({ preventScroll:true });
    if (restoredControl) {
      const scroller = archiveScroller(node);
      if (scroller) scroller.scrollTop = resume.scrollTop;
    }
    if (!resume && !read.current) {
      read.current = true;
      const found = onRead?.();
      if (found && Object.keys(found).length) setFindings(found);
    }
    return () => { if (node.open) node.close(); };
  }, []);
  const onPreview = key => {
    const node = dialog.current;
    const techniques = Array.from(node.querySelectorAll('[data-archive-technique][open]'),
      detail => detail.dataset.archiveTechnique);
    const opened = onPreviewRange(key, {
      findings, groups, tab, techniques, focusKey:key, scrollTop:archiveScroller(node)?.scrollTop || 0
    });
    setRangeUnavailable(opened === false);
  };
  const outside = event => {
    if (event.target !== dialog.current) return false;
    const rect = dialog.current.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  const handleKey = event => {
    event.stopPropagation();
    if (event.key !== 'Tab') return;
    const controls = Array.from(dialog.current.querySelectorAll('button, summary, [tabindex="0"]'))
      .filter(control => control.tabIndex >= 0 && !control.disabled && control.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first || !event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };
  return <dialog className="seal-archive" ref={dialog} data-seal-archive={ally ? 'ally' : 'enemy'}
    data-archive-returned={Boolean(resume) || undefined}
    data-field-info-dialog="" aria-labelledby={titleId} aria-describedby={count ? statusId : undefined}
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onDismiss(); }} onKeyDown={handleKey}
    onPointerDown={event => { event.stopPropagation(); backdrop.current = outside(event); }}
    onPointerCancel={() => { backdrop.current = false; }}
    onClick={event => { event.stopPropagation(); if (backdrop.current && outside(event)) onDismiss(); backdrop.current = false; }}>
    <div className="archive-layout">
      <header className="archive-hero">
        <Portrait seal={seal}/>
        <div className="archive-identity">
          <h3 id={titleId}>{subject.title}</h3>
          <p className="archive-subtitle">{subtitle}</p>
          <Vital vital={seal.vital}/>
          {ally && <Vital vital={ally.chakra}/>}
        </div>
      </header>
      {ally ? <AllyFolio profile={ally} tab={tab} setTab={setTab} ranges={ranges} onPreview={onPreview} opened={resume?.techniques || []}/>
        : <div className="archive-reports" role="region" aria-label="Enemy findings" tabIndex={0}>
        {seal.groups.map(group => <EnemyReport key={group.title} group={group} findings={findings}
          expanded={Boolean(groups[group.title])} onToggle={() => setGroups(previous => ({...previous, [group.title]:!previous[group.title]}))}
          ranges={ranges.filter(technique => technique.source === (group.title === 'Cast details' ? 'Cast Read' : 'Analyze'))}
          onPreview={onPreview}/>)}
        {subject.notes.map(note => <p key={note} className="archive-note">{note}</p>)}
      </div>}
    </div>
    {onBack && <button type="button" className="archive-back" onClick={onBack} aria-label="Back to inspection">‹ Back to inspection</button>}
    <button type="button" className="archive-close" ref={close} onClick={onDismiss} aria-label="Close" title="Close">×</button>
    {rangeUnavailable && <p className="archive-range-unavailable" role="status">This technique’s range preview is unavailable.</p>}
    <span id={statusId} role="status" className="archive-sr">{count > 0 && count + (count === 1 ? ' new finding.' : ' new findings.')}</span>
  </dialog>;
}

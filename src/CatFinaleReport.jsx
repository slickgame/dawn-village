import React from 'react';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import MissionAttributeGains from './MissionAttributeGains.jsx';
import { FieldFinds } from './MissionRewards.jsx';
import { FiledPackHandoff } from './PackHandoffLedger.jsx';
import { CAT_LOCATIONS } from './catSearch.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import CatFinaleFrame, {
  CaseButton, CaseObservation, CasePanel, finaleArt,
} from './CatFinaleFrame.jsx';

const outcomes = {
  contained: {
    title: 'Alive, in Supervised Care',
    artwork: 'containment-yard-cel',
    illustration: 'calico-subdued',
    illustrationAlt: 'The calico resting after safe containment',
    description: 'The handler takes custody of the calico. The chakra anomaly remains under investigation.',
  },
  reported: {
    title: 'Threat Reported Safely',
    artwork: 'containment-yard-cel',
    description: 'The squad reports the verified C-rank threat. Dawn will investigate the anomaly.',
    detail: 'The squad keeps its reputation and receives partial contract pay.',
  },
  defeated: {
    title: 'Containment Unsuccessful',
    artwork: 'containment-yard-cel',
    illustration: 'calico-alert',
    illustrationAlt: 'The calico remains a containment threat',
    description: 'The wildlife team takes over the containment effort.',
    detail: 'Squad condition and spent supplies are recorded. No completion pay is due.',
  },
  recovered: {
    title: 'Home, Unharmed',
    artwork: 'lantern-home-cel',
    description: 'The calico returns to her owner without injury.',
    detail: 'The borrowed equipment is returned.',
  },
  ended: {
    title: 'The Search Ended Early',
    artwork: 'lantern-roofs-cel',
    description: 'The cat remains missing. No reward is claimed.',
  },
};

function getOutcome({ mutated, recovered, justified, defeated }) {
  if (recovered) return mutated ? outcomes.contained : outcomes.recovered;
  if (justified) return outcomes.reported;
  if (defeated) return outcomes.defeated;
  return outcomes.ended;
}

const ryo = amount => `${amount.toLocaleString()} ryō`;

function ReportLedger({ report }) {
  const { gross, squad, dawn } = report.reward;
  const found = report.foundRyo || 0;
  return <CasePanel title="Reward ledger" kind="evidence">
    <dl className="settlement-list" aria-label="Contract pay">
      <div className="settlement-row"><dt>Gross pay</dt><dd>{ryo(gross)}</dd></div>
      <div className="settlement-row"><dt>Squad share</dt><dd>{ryo(squad)}</dd></div>
      <div className="settlement-row"><dt>Dawn treasury</dt><dd>{ryo(dawn)}</dd></div>
      {found > 0 && <div className="settlement-row"><dt>Found in the field</dt><dd>{ryo(found)}</dd></div>}
    </dl>
    <p className="panel-note">
      <b>{ryo(squad + found)}</b>{report.finalized ? ' credited to the squad wallet' : ' to the squad wallet when filed'}
    </p>
  </CasePanel>;
}

function SquadCondition({ actors }) {
  if (!actors.length) return null;
  const standing = actors.filter(actor => actor.hp > 0).length;
  return <details className="squad-condition">
    <summary>Squad condition <span>{standing}/{actors.length} standing</span></summary>
    <div>
      {actors.map(actor => <p key={actor.id}>
        <b>{actor.name}</b>
        <span>{actor.hp}/{actor.maxHp} HP · {actor.chakra}/{actor.maxChakra} Chakra</span>
      </p>)}
    </div>
  </details>;
}

function FieldRecord({ report, actors }) {
  const practice = actors.map(actor => ({
    actor,
    gains: Object.entries(report.gains?.[actor.id] || {}).filter(([, gain]) => gain > 0),
  })).filter(({ gains }) => gains.length > 0);
  const supplies = Object.entries(report.inventory || {}).filter(([, quantity]) => quantity > 0);
  return <details className="case-details">
    <summary>Field record</summary>
    <div className="report-supplement">
      <FiledPackHandoff report={report} />
      <FieldFinds state={report} />
      {report.foundScrolls?.length > 0 && <section>
        <h3>Scrolls kept</h3>
        <ul>{report.foundScrolls.map(scroll => <li key={scroll.id || scroll.title}>{scroll.title}</li>)}</ul>
      </section>}
      {supplies.length > 0 && <section>
        <h3>Supplies remaining</h3>
        <ul>{supplies.map(([id, count]) => <li key={id}>{FIELD_ITEM_LIBRARY[id]?.label || id} ×{count}</li>)}</ul>
      </section>}
      <CampaignMedicalReport report={report} />
      <MissionAttributeGains report={report} />
      {practice.length > 0 && <section>
        <h3>Field practice</h3>
        {practice.map(({ actor, gains }) => <p key={actor.id}>
          <b>{actor.name}</b> · {gains.map(([name, gain]) => `${name} +${gain}`).join(' · ')}
        </p>)}
      </section>}
      {report.relationshipHooks?.length > 0 && <section>
        <h3>Squad relationships</h3>
        <ul>{report.relationshipHooks.map(hook => <li key={hook.id}>{hook.note || hook.trigger}</li>)}</ul>
      </section>}
    </div>
  </details>;
}

export default function CatFinaleReport({ report, onClose, onFile, onBoard, onVillage, error }) {
  const outcome = getOutcome(report);
  const rank = report.actualRank || report.postedRank;
  const location = CAT_LOCATIONS.find(site => site.id === report.searchPlan?.chosen);
  const actors = report.actors || [];
  const journal = report.log || [];
  const days = report.elapsedDays || 1;
  const stops = report.routeMap?.visited?.length;
  const options = <CasePanel title="Case outcome" kind="options">
    <div className="outcome-mark" aria-hidden="true"><img src={finaleArt('icon-case')} alt="" /></div>
    <div className="observations">
      <CaseObservation type={report.outcome} title={location?.title || 'Dawn Market'}>
        {outcome.detail || outcome.description}
      </CaseObservation>
    </div>
    {report.repair > 0 && <p className="panel-note">Cracked roof tiles repaired · {report.repair} minutes included.</p>}
    {report.contaminationLead && <div className="report-supplement" aria-label="Contamination lead">
      <CaseObservation icon="icon-paw" type={report.contaminationLead.status} title={report.contaminationLead.title}>
        {report.contaminationLead.evidence}
      </CaseObservation>
    </div>}
    <SquadCondition actors={actors} />
    <FieldRecord report={report} actors={actors} />
    {journal.length > 0 && <details className="case-details">
      <summary>Mission journal · {journal.length} {journal.length === 1 ? 'entry' : 'entries'}</summary>
      <ol>{journal.map((entry, index) => <li key={index}>{entry.text}</li>)}</ol>
    </details>}
  </CasePanel>;
  const actions = report.finalized ? <>
    <CaseButton kind="secondary" onClick={onBoard}>Mission Board</CaseButton>
    <CaseButton onClick={onVillage}>Return to Village</CaseButton>
  </> : <CaseButton onClick={onFile}>File Mission Report</CaseButton>;

  return <CatFinaleFrame
    mission={report.title}
    destination="Dawn Market"
    view="report"
    artwork={outcome.artwork}
    illustration={outcome.illustration}
    illustrationAlt={outcome.illustrationAlt}
    title={outcome.title}
    ribbon={report.finalized ? 'Dawn Command · Filed report' : 'Dawn Command · Field report'}
    description={outcome.description}
    site={`Dawn Market · ${rank}-rank ${report.mutated ? 'containment' : 'tracking assignment'}`}
    status={`${days} campaign ${days === 1 ? 'day' : 'days'} · ${stops == null ? report.title : `${stops} / 12 stages`}`}
    onPause={onClose}
    options={options}
    evidence={<ReportLedger report={report} />}
    actions={actions}
    error={error} />;
}

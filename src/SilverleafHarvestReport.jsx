import React from 'react';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import MissionAttributeGains from './MissionAttributeGains.jsx';
import MissionPayout from './MissionPayout.jsx';
import {FieldFinds} from './MissionRewards.jsx';
import { FiledPackHandoff } from './PackHandoffLedger.jsx';
import {HarvestEvidenceRow, HarvestIcon, HarvestPanel, HarvestShell} from './SilverleafHarvest.jsx';

const formatRyo = amount => `${Number(amount ?? 0).toLocaleString()} ryō`;

function deliverySummary(report) {
  if (report.leaves === 4) {
    if (!report.rootsIntact) return 'Four verified leaves reach Dawn, but the whole plant came free.';
    if (report.nodeKnown) return 'Four verified leaves reach Dawn. The roots stay in the bank for another harvest.';
    return 'Four verified leaves reach Dawn. The roots stay intact.';
  }
  if (report.leaves === 2) return 'The squad delivers two leaves to Dawn. Nao takes two for her brother.';
  if (report.humanitarian) return 'Nao takes all four leaves for her brother. Dawn’s fever ward is still waiting.';
  const lastEntry = report.log?.at(-1);
  return typeof lastEntry === 'string' ? lastEntry : lastEntry?.text || 'The clinic still needs the silverleaf.';
}

function patchRecord(report) {
  if (!report.rootsIntact) return {
    title: 'Patch destroyed', detail: 'Uprooting prevents future harvests from this patch.', status: 'warning',
  };
  if (!report.nodeKnown) return {
    title: 'Roots intact', detail: 'The site was left unmapped.', status: 'open',
  };
  return {
    title: 'Reusable patch',
    detail: report.finalized ? 'The mapped patch is recorded for a later harvest.' : 'The mapped patch can be registered as a reusable site.',
    status: 'good',
  };
}

function DeliveryTiles({report}) {
  const tiles = [
    {icon: 'bundle', value: `${report.leaves ?? 0} / 4`, label: 'Dawn Clinic'},
    {icon: 'leaf', value: `${report.naoLeaves ?? 0} / 4`, label: 'Nao’s share'},
    {icon: 'roots', value: report.rootsIntact ? 'Intact' : 'Lost', label: 'Silverleaf roots'},
  ];
  return <HarvestPanel type="choices" title="Where the leaves went">
    <div className="choice-list">
      {tiles.map(({icon, value, label}) => <div key={icon} className="choice" data-kind="result">
        <HarvestIcon icon={icon} className="choice-icon"/>
        <span className="choice-copy"><strong>{value}</strong><small>{label}</small></span>
      </div>)}
    </div>
  </HarvestPanel>;
}

function MissionRecord({report}) {
  const {gross = 0, squad = 0} = report.reward ?? {};
  const outcome = `${report.outcome} · ${report.actualRank || report.postedRank || 'D'}-rank`;
  const followUp = report.humanitarian
    ? 'Dawn needs a replacement harvest. The relief reward is included in the payout.'
    : report.won ? 'Nao’s brother still needs medical relief. His camp is recorded for a relief visit.' : '';

  return <HarvestPanel type="field" title="Mission record">
    <div className="evidence">
      <HarvestEvidenceRow icon="chart" title={`${formatRyo(gross)} gross`}
        detail={gross ? `${formatRyo(squad)} to the squad` : 'No completion reward'} status={gross ? 'good' : 'open'}/>
      <HarvestEvidenceRow icon="roots" {...patchRecord(report)}/>
      <HarvestEvidenceRow icon={followUp ? 'chart' : 'tracks'} title={followUp ? outcome : 'Stage 12 of 12'}
        detail={followUp || outcome} status={followUp ? 'open' : 'good'}/>
    </div>
  </HarvestPanel>;
}

function ReportDetails({report}) {
  return <details className="harvest-record-details">
    <summary>Mission details</summary>
    <div className="harvest-disclosure-content">
      {report.reward && <MissionPayout report={report}/>}
      <CampaignMedicalReport report={report}/>
      <MissionAttributeGains report={report}/>
      <FiledPackHandoff report={report}/>
      <FieldFinds state={report}/>
      {Boolean(report.log?.length) && <details>
        <summary>Mission journal · {report.log.length} entries</summary>
        {report.log.map((entry, index) => <p key={index}>{typeof entry === 'string' ? entry : entry.text}</p>)}
      </details>}
    </div>
  </details>;
}

export default function SilverleafHarvestReport({run, report, onFile, onMissionBoard, onReturn, onClose, onOpenBingoBook, error}) {
  const fullHarvest = report.leaves === 4;
  const footer = <>
    <p>{report.finalized ? 'The clinic records the outcome.' : 'Review the delivery and file the mission report.'}</p>
    {report.finalized ? <>
      <button type="button" className="action secondary" onClick={onMissionBoard}>Mission Board <span aria-hidden="true">→</span></button>
      <button type="button" className="action primary" onClick={onReturn}>Return to Village <span aria-hidden="true">→</span></button>
    </> : <button type="button" className="action primary" onClick={onFile}>File mission report <span aria-hidden="true">→</span></button>}
  </>;

  return <HarvestShell run={run} phase="report" title={fullHarvest ? 'Harvest Secured' : 'Back at the Clinic'}
    kicker={report.finalized ? 'Mission report filed' : 'Dawn Clinic · Mission report'} lead={deliverySummary(report)}
    scene={fullHarvest && report.rootsIntact ? 'clinic-wrap' : 'silverleaf-bend'}
    onClose={onClose} onOpenBingoBook={onOpenBingoBook} error={error}
    footer={footer} disclosures={<ReportDetails report={report}/>}>
    <DeliveryTiles report={report}/>
    <MissionRecord report={report}/>
  </HarvestShell>;
}

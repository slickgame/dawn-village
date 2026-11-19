import React from 'react';
import { campaignMedicalReportRows } from './campaignInjuries.js';

export default function CampaignMedicalReport({ report }) {
  const patients = report?.medicalRecords || campaignMedicalReportRows(report);
  if (!patients.length) return null;

  return (
    <section aria-label="Medical handoff">
      <h3>Medical handoff</h3>
      {patients.map(({ actorId, actorName, injury, diagnosis }) => (
        <div key={actorId}>
          <h4>{actorName}</h4>
          {injury && <p><b>{injury.severity[0].toUpperCase() + injury.severity.slice(1)} battle wound.</b> {injury.reason}. {report.finalized ? 'Recorded for hospital care.' : 'Files with the mission report.'}</p>}
          {diagnosis && (
            <details>
              <summary>Chakra Diagnostic{diagnosis.examiner ? ` · ${diagnosis.examiner}` : ''}</summary>
              <ul>
                {diagnosis.rows.map(({ label, tier, text }, index) => (
                  <li key={`${label}-${index}`}><b>{label} · {tier}</b> · {text}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      ))}
    </section>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  admitHospitalPatient, hospitalPatients, hospitalRestReason, restHospitalDay,
  SQUAD_REST_FATIGUE_RECOVERY
} from './hospitalCare.js';
import './hospital-care.css';

export default function HospitalCare({ run, onChange, onClose, battlePending }) {
  const [notice, setNotice] = useState('');
  const closeButton = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    closeButton.current?.focus();
    return () => { if (opener?.isConnected) opener.focus(); };
  }, []);
  const options = { battlePending };
  const patients = hospitalPatients(run, options);
  const restReason = hospitalRestReason(run, options);

  function apply(result) {
    setNotice(result.ok ? result.message : result.reason);
    if (result.ok) onChange(result.run);
  }

  function handleKeys(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll('button:not(:disabled), summary');
    const first = controls[0], last = controls[controls.length - 1];
    if ((!event.shiftKey && event.target === last) || (event.shiftKey && event.target === first)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return <section className="dv-hospital" aria-labelledby="dv-hospital-title" role="dialog" aria-modal="true"
    onKeyDown={handleKeys}>
    <div className="dv-hospital-panel">
      <header className="dv-hospital-header">
        <div><p>Dawn Village Hospital</p><h1 id="dv-hospital-title">Shiori’s patient rounds</h1></div>
        <button type="button" ref={closeButton} onClick={onClose}>Back to village</button>
      </header>
      <div className="dv-hospital-status">
        <span>Day {run.day || 1}</span>
        <span>{Math.max(0, Number(run.ryo) || 0)} ryō</span>
      </div>
      <div className="dv-hospital-list">
        {patients.length === 0 && <p>Shiori has no squad records to review.</p>}
        {patients.map(patient => <article key={patient.id} className="dv-hospital-patient">
          <header><h2>{patient.name}</h2>
            <p>{patient.stay ? 'Admitted · discharge day ' + patient.stay.dischargeDay :
              patient.injuries.length ? patient.injuries.length + (patient.injuries.length === 1 ? ' active wound' : ' active wounds') :
                patient.discharge ? 'Discharged on day ' + patient.discharge.day : 'No active wounds'}</p></header>
          {!!patient.injuries.length && <ul>{patient.injuries.map(injury => <li key={injury.id}>
            <strong>{injury.severity}</strong><span>{injury.missionTitle || 'Field assignment'} · Day {injury.recordedDay}</span>
          </li>)}</ul>}
          {patient.diagnosis && <details>
            <summary>Latest field diagnosis</summary>
            <p>{patient.diagnosis.examiner || 'Field medic'} · {patient.diagnosis.missionTitle || 'Field assignment'}</p>
            <ul>{(patient.diagnosis.rows || []).map((row, index) => <li key={row.label + '-' + index}>
              <strong>{row.label} · {row.tier}</strong><span>{row.text}</span>
            </li>)}</ul>
          </details>}
          {patient.terms && !patient.stay && <div className="dv-hospital-action">
            <button type="button" disabled={!!patient.reason} aria-label={'Admit ' + patient.name} onClick={() => apply(admitHospitalPatient(run, patient.id, options))}>
              Admit · {patient.terms.cost} ryō · {patient.terms.days} {patient.terms.days === 1 ? 'day' : 'days'}
            </button>
            {patient.reason && <small>{patient.reason}</small>}
          </div>}
        </article>)}
      </div>
      <footer className="dv-hospital-footer">
        <button type="button" disabled={!!restReason} onClick={() => apply(restHospitalDay(run, options))}>Rest one day</button>
        <span>{restReason || `Advance one day. Squad members recover up to ${SQUAD_REST_FATIGUE_RECOVERY} fatigue and admitted patients continue treatment.`}</span>
      </footer>
      <p className="dv-hospital-notice" role="status">{notice}</p>
    </div>
  </section>;
}

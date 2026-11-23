import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CALENDAR_PERIOD_DAYS, campaignCalendarEvents, currentCampaignDay, periodStartForDay } from './campaignCalendar.js';
import './campaign-calendar.css';

const COLUMNS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const EVENT_STYLES = new Set(['nomination', 'deadline', 'exam']);
const CALENDAR_PATH = 'M6 3v4m12-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2 9h2m3 0h2m3 0h1M7 17h2m3 0h2';
const CLOSE_PATH = 'm6 6 12 12M18 6 6 18';
const PREVIOUS_PATH = 'm15 5-7 7 7 7';
const NEXT_PATH = 'm9 5 7 7-7 7';

function Icon({ path, size }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

export function CalendarIcon({ size = 19 } = {}) {
  return <Icon path={CALENDAR_PATH} size={size} />;
}

const countLabel = count => `${count} more ${count === 1 ? 'event' : 'events'}`;

function DateCell({ day, today, selected, events, onSelect, onDetails }) {
  const [first, ...rest] = events;
  const style = EVENT_STYLES.has(first?.style) ? first.style : '';
  return <td className={today ? 'is-today' : selected ? 'is-selected' : ''}>
    <div className="date-head">
      <button type="button" className="day-number" aria-label={`Select Day ${day}${today ? ', Today' : ''}`}
        aria-current={today ? 'date' : undefined} aria-pressed={selected} onClick={() => onSelect(day)}>{day}</button>
      {today && <span className="today-label">Today</span>}
    </div>
    {first && <button type="button" className={`event-chip ${style}`} aria-haspopup="dialog"
      aria-label={`View ${first.title} on Day ${day}`} onClick={event => onDetails(day, [first], event.currentTarget)}><span>{first.title}</span></button>}
    {rest.length > 0 && <button type="button" className="overflow-chip" aria-haspopup="dialog"
      aria-label={`${countLabel(rest.length)} on Day ${day}`} onClick={event => onDetails(day, rest, event.currentTarget, true)}>+{rest.length}</button>}
  </td>;
}

function SelectedDay({ day, today, events, otherDates, onDetails }) {
  const [first, ...rest] = events;
  return <aside className="day-panel" aria-label="Selected date details" aria-live="polite">
    <p className="eyebrow">Day {day}{today && ' · Today'}</p>
    {first ? <>
      <h3><button type="button" aria-haspopup="dialog" aria-label={`View ${first.title} details`}
        onClick={event => onDetails(day, [first], event.currentTarget)}>{first.title}</button></h3>
      {first.details && <p className="day-summary">{first.details}</p>}
    </> : <h3>No scheduled events</h3>}
    {rest.length > 0 && <button type="button" className="side-overflow" aria-haspopup="dialog"
      aria-label={`${countLabel(rest.length)} on Day ${day}`} onClick={event => onDetails(day, rest, event.currentTarget, true)}>+{countLabel(rest.length)}</button>}
    {otherDates.length > 0 && <>
      <h4 className="other-dates">Other dates</h4>
      <div className="related-dates">
        {otherDates.map(([date, [event]]) => <button type="button" key={date} className="related-date" aria-haspopup="dialog"
          aria-label={`View ${event.title} on Day ${date}`} onClick={click => onDetails(date, [event], click.currentTarget)}>
          <span>Day {date}</span>{event.title}
        </button>)}
      </div>
    </>}
  </aside>;
}

function CalendarView({ run, onClose }) {
  const today = currentCampaignDay(run);
  const calendar = useRef(null);
  const detailsDialog = useRef(null);
  const detailsOpener = useRef(null);
  const [firstDay, setFirstDay] = useState(() => periodStartForDay(today));
  const [selectedDay, setSelectedDay] = useState(today);
  const [popup, setPopup] = useState(null);
  const lastDay = firstDay + CALENDAR_PERIOD_DAYS - 1;
  const events = campaignCalendarEvents(run);
  const otherDates = Array.from(events).filter(([day]) => day !== selectedDay && day >= firstDay && day <= lastDay);
  const heading = popup && (popup.overflow ? countLabel(popup.events.length) : popup.events[0].title);

  useLayoutEffect(() => {
    const opener = document.activeElement;
    const dialog = calendar.current;
    const details = detailsDialog.current;
    dialog.showModal();
    return () => {
      if (details.open) details.close();
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  useLayoutEffect(() => {
    if (popup && !detailsDialog.current.open) detailsDialog.current.showModal();
  }, [popup]);

  function turnPage(offset) {
    const start = firstDay + offset * CALENDAR_PERIOD_DAYS;
    setFirstDay(start);
    setSelectedDay(today >= start && today < start + CALENDAR_PERIOD_DAYS ? today : start);
  }

  function showDetails(day, entries, opener, overflow = false) {
    detailsOpener.current = opener;
    setPopup({ day, events: entries, overflow });
  }

  function closeDetails() {
    detailsDialog.current.close();
    setPopup(null);
    if (detailsOpener.current?.isConnected) detailsOpener.current.focus();
  }

  return <div className="dv-campaign-calendar" style={{
    '--cloth': `url('${import.meta.env.BASE_URL}images/title/dossier/cloth.webp')`,
    '--paper': `url('${import.meta.env.BASE_URL}images/genin-introductions/academy-parchment.webp')`,
    '--key': `url('${import.meta.env.BASE_URL}images/title/dossier/back.webp')`,
  }}>
    <dialog id="dv-campaign-calendar" className="frame calendar" ref={calendar} aria-labelledby="dv-campaign-calendar-title"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <header className="masthead">
        <span className="crest"><CalendarIcon size={29} /></span>
        <div><h2 id="dv-campaign-calendar-title">Campaign Calendar</h2><p>Today is Day {today}</p></div>
        <button className="icon-button close-button" type="button" aria-label="Close calendar" onClick={onClose}><Icon path={CLOSE_PATH} size={18} /></button>
      </header>
      <div className="calendar-body">
        <section className="paper" aria-labelledby="dv-campaign-calendar-range">
          <header className="period">
            <h3 id="dv-campaign-calendar-range" aria-live="polite">Days {firstDay}–{lastDay}</h3>
            <div className="period-controls">
              <button className="icon-button" type="button" aria-label="Previous dates" disabled={firstDay === 1} onClick={() => turnPage(-1)}><Icon path={PREVIOUS_PATH} size={17} /></button>
              <button className="icon-button" type="button" aria-label="Next dates" onClick={() => turnPage(1)}><Icon path={NEXT_PATH} size={17} /></button>
            </div>
          </header>
          <table aria-labelledby="dv-campaign-calendar-range">
            <thead><tr>{COLUMNS.map((label, index) => <th key={label} scope="col" aria-label={`Weekday ${index + 1}`}>{label}</th>)}</tr></thead>
            <tbody>{Array.from({ length: 4 }, (_, week) => <tr key={week}>
              {COLUMNS.map((_, column) => {
                const day = firstDay + week * COLUMNS.length + column;
                return <DateCell key={day} day={day} today={day === today} selected={day === selectedDay} events={events.get(day) ?? []}
                  onSelect={setSelectedDay} onDetails={(date, entries, opener, overflow) => {
                    setSelectedDay(date);
                    showDetails(date, entries, opener, overflow);
                  }} />;
              })}
            </tr>)}</tbody>
          </table>
        </section>
        <SelectedDay day={selectedDay} today={selectedDay === today} events={events.get(selectedDay) ?? []} otherDates={otherDates} onDetails={showDetails} />
      </div>
      <footer className="foot"><button type="button" className="brass-button" onClick={onClose}>Return to terrace</button></footer>
    </dialog>
    <dialog className="frame event-dialog" ref={detailsDialog} aria-labelledby="dv-campaign-event-title"
      onCancel={event => { event.preventDefault(); closeDetails(); }}>
      {popup && <>
        <header className="event-masthead">
          <div><p className="eyebrow">Day {popup.day}</p><h2 id="dv-campaign-event-title">{heading}</h2></div>
          <button className="icon-button close-button" type="button" aria-label="Close event details" onClick={closeDetails}><Icon path={CLOSE_PATH} size={18} /></button>
        </header>
        <div className="event-details">
          {popup.overflow ? popup.events.map(event => <article key={event.id}>
            <h3>{event.title}</h3>{event.details && <p>{event.details}</p>}
          </article>) : popup.events[0].details && <p>{popup.events[0].details}</p>}
        </div>
        <footer className="foot event-foot"><button className="brass-button" type="button" onClick={closeDetails}>Back to calendar</button></footer>
      </>}
    </dialog>
  </div>;
}

export function CampaignCalendar({ run, open, onClose }) {
  return open ? createPortal(<CalendarView run={run} onClose={onClose} />, document.body) : null;
}

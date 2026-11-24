import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CALENDAR_PERIOD_DAYS, campaignCalendarEvents, currentCampaignDay, periodStartForDay } from './campaignCalendar.js';
import './campaign-calendar.css';

const COLUMNS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const EVENT_STYLES = new Set(['nomination', 'deadline', 'exam', 'mission-departure', 'mission-return']);
const CALENDAR_PATH = 'M6 3v4m12-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2 9h2m3 0h2m3 0h1M7 17h2m3 0h2';
const CLOSE_PATH = 'm6 6 12 12M18 6 6 18';
const PREVIOUS_PATH = 'm15 5-7 7 7 7';
const NEXT_PATH = 'm9 5 7 7-7 7';
const CALENDAR_SURFACES = {
  '--cloth': `url('${import.meta.env.BASE_URL}images/title/dossier/cloth.webp')`,
  '--paper': `url('${import.meta.env.BASE_URL}images/genin-introductions/academy-parchment.webp')`,
  '--key': `url('${import.meta.env.BASE_URL}images/title/dossier/back.webp')`,
};

function Icon({ path, size }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

export function CalendarIcon({ size = 19 } = {}) {
  return <Icon path={CALENDAR_PATH} size={size} />;
}

const countLabel = count => `${count} more ${count === 1 ? 'event' : 'events'}`;

function DateCell({ day, today, selected, projection, events, onSelect, onDetails }) {
  const marker = events.find(event => event.shortTitle);
  const [first, ...rest] = events.filter(event => event !== marker);
  const style = EVENT_STYLES.has(first?.style) ? first.style : '';
  const classes = [today ? 'is-today' : selected ? 'is-selected' : '', projection && `mission-${projection}`].filter(Boolean).join(' ');
  return <td className={classes}>
    <div className="date-head">
      <button type="button" className="day-number" aria-label={`Select Day ${day}${today ? ', Today' : ''}${projection ? `, ${projection === 'away' ? 'on mission' : 'return window'}` : ''}`}
        aria-current={today ? 'date' : undefined} aria-pressed={selected} onClick={() => onSelect(day)}>{day}</button>
      {marker && <button type="button" className={`projection-marker ${marker.style}`} aria-haspopup="dialog"
        aria-label={`View ${marker.title} on Day ${day}`} onClick={event => onDetails(day, [marker], event.currentTarget)}>{marker.shortTitle}</button>}
      {today && !marker && <span className="today-label">Today</span>}
    </div>
    {first && <button type="button" className={`event-chip ${style}`} aria-haspopup="dialog"
      aria-label={`View ${first.title} on Day ${day}`} onClick={event => onDetails(day, [first], event.currentTarget)}><span>{first.shortTitle ?? first.title}</span></button>}
    {rest.length > 0 && <button type="button" className="overflow-chip" aria-haspopup="dialog"
      aria-label={`${countLabel(rest.length)} on Day ${day}`} onClick={event => onDetails(day, rest, event.currentTarget, true)}>+{rest.length}</button>}
  </td>;
}

function SelectedDay({ day, today, projection, events, otherDates, onDetails }) {
  const [first, ...rest] = events;
  return <aside className="day-panel" aria-label="Selected date details" aria-live="polite">
    <p className="eyebrow">Day {day}{today && ' · Today'}</p>
    {first ? <>
      <h3><button type="button" aria-haspopup="dialog" aria-label={`View ${first.title} details`}
        onClick={event => onDetails(day, [first], event.currentTarget)}>{first.title}</button></h3>
      {first.details && <p className="day-summary">{first.details}</p>}
    </> : <h3>{projection === 'away' ? 'On mission' : projection === 'window' ? 'Expected return window' : 'No scheduled events'}</h3>}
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

function scheduleEvents(run, schedule) {
  const events = campaignCalendarEvents(run);
  if (!schedule) return events;
  const { departureDay, earliestReturnDay, latestReturnDay } = schedule;
  function add(day, style, shortTitle, title, details) {
    const marker = { id: `${style}-${day}`, day, style, shortTitle, title, details };
    events.set(day, [...(events.get(day) ?? []), marker]);
  }
  add(departureDay, 'mission-departure', 'Depart', 'Projected departure', 'Departure assumes the squad deploys today.');
  if (earliestReturnDay !== null) {
    if (earliestReturnDay === latestReturnDay) {
      add(earliestReturnDay, 'mission-return', 'Return', 'Expected return', 'The squad is estimated to return on this day.');
    } else {
      add(earliestReturnDay, 'mission-return', 'Earliest', 'Earliest return', 'The squad could return as early as this day.');
      add(latestReturnDay, 'mission-return', 'Latest', 'Latest estimated return', 'This is the later end of the route estimate. Extra delays can extend the mission.');
    }
  }
  return new Map([...events].sort(([a], [b]) => a - b));
}

function dayProjection(day, schedule) {
  if (!schedule || schedule.earliestReturnDay === null || day < schedule.departureDay || day > schedule.latestReturnDay) return '';
  return day < schedule.earliestReturnDay ? 'away' : 'window';
}

function CalendarDates({ run, schedule }) {
  const today = currentCampaignDay(run);
  const detailsDialog = useRef(null);
  const detailsOpener = useRef(null);
  const datesId = useId();
  const eventTitleId = useId();
  const [firstDay, setFirstDay] = useState(() => periodStartForDay(today));
  const [selectedDay, setSelectedDay] = useState(today);
  const [popup, setPopup] = useState(null);
  const lastDay = firstDay + CALENDAR_PERIOD_DAYS - 1;
  const events = scheduleEvents(run, schedule);
  const otherDates = Array.from(events).filter(([day]) => day !== selectedDay && day >= firstDay && day <= lastDay);
  const heading = popup && (popup.overflow ? countLabel(popup.events.length) : popup.events[0].title);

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

  return <>
      <div className="calendar-body">
        <section className="paper" aria-labelledby={datesId}>
          <header className="period">
            <h3 id={datesId} aria-live="polite">Days {firstDay}–{lastDay}</h3>
            {schedule?.earliestReturnDay != null && <div className="projection-key">
              <span className="mission-away">On mission</span>
              <span className="mission-window">{schedule.earliestReturnDay === schedule.latestReturnDay ? 'Expected return' : 'Return window'}</span>
            </div>}
            <div className="period-controls">
              <button className="icon-button" type="button" aria-label="Previous dates" disabled={firstDay === 1} onClick={() => turnPage(-1)}><Icon path={PREVIOUS_PATH} size={17} /></button>
              <button className="icon-button" type="button" aria-label="Next dates" onClick={() => turnPage(1)}><Icon path={NEXT_PATH} size={17} /></button>
            </div>
          </header>
          <table aria-labelledby={datesId}>
            <thead><tr>{COLUMNS.map((label, index) => <th key={label} scope="col" aria-label={`Weekday ${index + 1}`}>{label}</th>)}</tr></thead>
            <tbody>{Array.from({ length: 4 }, (_, week) => <tr key={week}>
              {COLUMNS.map((_, column) => {
                const day = firstDay + week * COLUMNS.length + column;
                return <DateCell key={day} day={day} today={day === today} selected={day === selectedDay}
                  projection={dayProjection(day, schedule)} events={events.get(day) ?? []}
                  onSelect={setSelectedDay} onDetails={(date, entries, opener, overflow) => {
                    setSelectedDay(date);
                    showDetails(date, entries, opener, overflow);
                  }} />;
              })}
            </tr>)}</tbody>
          </table>
        </section>
        <SelectedDay day={selectedDay} today={selectedDay === today} projection={dayProjection(selectedDay, schedule)}
          events={events.get(selectedDay) ?? []} otherDates={otherDates} onDetails={showDetails} />
      </div>
    <dialog className="frame event-dialog" ref={detailsDialog} aria-labelledby={eventTitleId}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); closeDetails(); }}>
      {popup && <>
        <header className="event-masthead">
          <div><p className="eyebrow">Day {popup.day}</p><h2 id={eventTitleId}>{heading}</h2></div>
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
  </>;
}

function CalendarView({ run, onClose, closeLabel }) {
  const calendar = useRef(null);
  useLayoutEffect(() => {
    const opener = document.activeElement;
    const dialog = calendar.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);
  return <div className="dv-campaign-calendar" style={CALENDAR_SURFACES}>
    <dialog id="dv-campaign-calendar" className="frame calendar" ref={calendar} aria-labelledby="dv-campaign-calendar-title"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <header className="masthead">
        <span className="crest"><CalendarIcon size={29} /></span>
        <div><h2 id="dv-campaign-calendar-title">Campaign Calendar</h2><p>Today is Day {currentCampaignDay(run)}</p></div>
        <button className="icon-button close-button" type="button" aria-label="Close calendar" onClick={onClose}><Icon path={CLOSE_PATH} size={18} /></button>
      </header>
      <CalendarDates run={run} />
      <footer className="foot"><button type="button" className="brass-button" onClick={onClose}>{closeLabel}</button></footer>
    </dialog>
  </div>;
}

export function MissionScheduleCalendar({ run, schedule }) {
  return <div className="dv-campaign-calendar mb-calendar" style={CALENDAR_SURFACES}>
    <CalendarDates run={run} schedule={schedule} />
  </div>;
}

export function CampaignCalendar({ run, open, onClose, closeLabel = 'Return to terrace' }) {
  return open ? createPortal(<CalendarView run={run} onClose={onClose} closeLabel={closeLabel} />, document.body) : null;
}

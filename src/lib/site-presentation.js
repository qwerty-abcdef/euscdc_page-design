export const eventCollection = event => event.collection || "events";

export function eventDates(event) {
  return { start: event.date, end: event.endDate || event.date };
}
export function formatEventDate(start, end = start) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start || '')) return start || 'Date to be announced';
  const format = (date, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(`${date}T00:00:00Z`));
  if (end && end !== start && /^\d{4}-\d{2}-\d{2}$/.test(end)) {
    if (start.slice(0,7) === end.slice(0,7)) return `${Number(start.slice(8))}–${format(end, { day:'numeric', month:'short', year:'numeric' })}`;
    return `${format(start, { day:'numeric', month:'short', year:'numeric' })} – ${format(end, { day:'numeric', month:'short', year:'numeric' })}`;
  }
  return format(start, { day:'numeric', month:'short', year:'numeric' });
}

export function eventState(event) {
  return event.status || "Date unconfirmed";
}

export function sortEvents(events) {
  return [...events].sort((left, right) => (right.date || "").localeCompare(left.date || ""));
}

export const currentPanel = panels => panels.find(panel => panel.isCurrent) || panels[0];
export const imageSrc = image => typeof image === "string" ? image : image?.src;
export const eventCover = event => event.cover || event.photos?.[0];
export const eventCoverPreview = eventCover;

// Builds an iCalendar (RFC 5545) file that Google Calendar, Outlook and Apple Calendar can import.

// Text values escape backslash, semicolon, comma and line breaks.
export function escapeIcalText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

// 2026-12-20T10:00:00.000Z becomes 20261220T100000Z (UTC form).
export function icalDate(date) {
  return new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

// Lines longer than 75 octets are folded: continued on the next line, which starts with a space.
function fold(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const parts = [];
  let current = '';
  for (const char of line) {
    if (Buffer.byteLength(current + char, 'utf8') > (parts.length === 0 ? 75 : 74)) {
      parts.push(current);
      current = '';
    }
    current += char;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

const DEFAULT_DURATION_MINUTES = 60;

// events: [{ uid, start, title, description, url, location }]
export function toIcal(events, { now = new Date(), calendarName = 'ApplyTrack AI interviews' } = {}) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ApplyTrack AI//Interviews//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcalText(calendarName)}`,
  ];
  for (const event of events) {
    const start = new Date(event.start);
    const end = new Date(start.getTime() + DEFAULT_DURATION_MINUTES * 60 * 1000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${event.uid}@applytrack-ai`,
      `DTSTAMP:${icalDate(now)}`,
      `DTSTART:${icalDate(start)}`,
      `DTEND:${icalDate(end)}`,
      `SUMMARY:${escapeIcalText(event.title)}`
    );
    if (event.description) lines.push(`DESCRIPTION:${escapeIcalText(event.description)}`);
    if (event.location) lines.push(`LOCATION:${escapeIcalText(event.location)}`);
    if (event.url) lines.push(`URL:${event.url}`);
    // A reminder one hour before the interview.
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Interview reminder', 'TRIGGER:-PT1H', 'END:VALARM');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

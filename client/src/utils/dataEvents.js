// A tiny app-wide signal: "records changed outside this page" (for example, the copilot moved an
// application). Pages that load data with useAsync reload when it fires.
const EVENT = 'applytrack:data-changed';

export function notifyDataChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export function onDataChanged(handler) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

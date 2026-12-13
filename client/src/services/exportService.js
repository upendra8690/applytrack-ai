import { api } from './api.js';

// The file name the server suggested, read from Content-Disposition, or a fallback.
export function fileNameFrom(header, fallback) {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header ?? '');
  return match ? decodeURIComponent(match[1]) : fallback;
}

// Downloads go through axios, not a plain link, so the sign-in token is sent with the request.
async function download(path, fallbackName) {
  const response = await api.get(path, { responseType: 'blob', timeout: 60_000 });
  const name = fileNameFrom(response.headers['content-disposition'], fallbackName);
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before the object URL is released.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return name;
}

export const exportApplicationsCsv = () => download('/applications/export.csv', 'applytrack-applications.csv');
export const exportInterviewCalendar = () => download('/interviews/calendar.ics', 'applytrack-interviews.ics');
export const exportMyData = () => download('/profile/export', 'applytrack-my-data.json');

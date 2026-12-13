import { Link } from 'react-router';
import { Building2, MapPin, Pencil, Trash2 } from 'lucide-react';
import { buttonClass } from '../utils/buttonStyles.js';
import { formatDate, formatSalaryRange } from '../utils/formatters.js';
import { idOf } from '../utils/mappers.js';
import Button from './Button.jsx';
import StatusBadge from './StatusBadge.jsx';

const HEADINGS = ['Role', 'Location', 'Status', 'Applied', 'Salary'];

function RowActions({ application, onDelete }) {
  const id = idOf(application);
  const label = `${application.jobTitle} at ${application.companyName}`;

  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        to={`/applications/${id}/edit`}
        aria-label={`Edit ${label}`}
        title="Edit"
        className={buttonClass({ variant: 'ghost', size: 'sm' })}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </Link>
      <Button
        variant="ghost"
        size="sm"
        icon={Trash2}
        aria-label={`Delete ${label}`}
        title="Delete"
        onClick={() => onDelete(application)}
      />
    </div>
  );
}

// A table on wide screens and a stacked card list on phones. Both show the same information.
export default function ApplicationTable({ applications, onDelete }) {
  return (
    <>
      <div className="card hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <caption className="sr-only">Your job applications</caption>
          <thead className="bg-slate-50/70 dark:bg-slate-900/60">
            <tr>
              {HEADINGS.map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
                >
                  {heading}
                </th>
              ))}
              <th scope="col" className="px-5 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {applications.map((application) => (
              <tr key={idOf(application)} className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td className="px-5 py-4">
                  <p className="font-medium text-slate-900 dark:text-white">{application.jobTitle}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{application.companyName}</span>
                  </p>
                </td>
                <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{application.location || '—'}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={application.status} />
                </td>
                <td className="px-5 py-4 text-sm whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {application.appliedDate ? formatDate(application.appliedDate) : 'Not applied yet'}
                </td>
                <td className="px-5 py-4 text-sm whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {formatSalaryRange(application.salary)}
                </td>
                <td className="px-5 py-4">
                  <RowActions application={application} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {applications.map((application) => (
          <li key={idOf(application)} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900 dark:text-white">{application.jobTitle}</p>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">{application.companyName}</p>
              </div>
              <StatusBadge status={application.status} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Location</dt>
                <dd className="mt-0.5 flex items-center gap-1 text-slate-700 dark:text-slate-200">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {application.location || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Applied</dt>
                <dd className="mt-0.5 text-slate-700 dark:text-slate-200">
                  {application.appliedDate ? formatDate(application.appliedDate) : 'Not applied yet'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Salary</dt>
                <dd className="mt-0.5 text-slate-700 dark:text-slate-200">{formatSalaryRange(application.salary)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
              <RowActions application={application} onDelete={onDelete} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

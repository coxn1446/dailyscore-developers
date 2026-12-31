import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CopyValue from '../components/Developers/CopyValue';
import StatusPill from '../components/Developers/StatusPill';
import { fetchDeveloperApps } from '../helpers/developerHelpers';

const linkClass = 'underline decoration-primary underline-offset-2 hover:text-secondary';

const DevelopersApps = () => {
  const [apps, setApps] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchDeveloperApps()
      .then((payload) => {
        if (!cancelled) setApps(payload.apps || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load apps.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <article className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-baseline justify-between gap-space-md">
        <h1 className="min-w-0 font-masthead text-headline-lg text-primary text-balance">Your apps</h1>
        <Link to="/apps/new" className={`${linkClass} shrink-0`}>Create app</Link>
      </div>
      {error ? <p role="alert" className="mt-space-md font-sans text-body-md text-error">{error}</p> : null}
      {apps && !apps.length ? (
        <p className="mt-space-lg font-masthead text-headline-md text-primary">No apps yet.</p>
      ) : null}
      {apps?.length ? (
        <div className="mt-space-lg overflow-x-auto">
          <table className="w-full min-w-0 border-collapse text-left">
            <thead>
              <tr className="border-b border-primary">
                <th className="py-space-sm pr-space-md font-sans text-kicker uppercase tracking-kicker text-muted">Name</th>
                <th className="py-space-sm pr-space-md font-sans text-kicker uppercase tracking-kicker text-muted">Client ID</th>
                <th className="py-space-sm font-sans text-kicker uppercase tracking-kicker text-muted">Status</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.client_id} className="border-b border-border">
                  <td className="py-space-sm pr-space-md">
                    <Link to={`/apps/${encodeURIComponent(app.client_id)}`} className="font-masthead text-headline-md text-primary hover:text-secondary">
                      {app.name}
                    </Link>
                  </td>
                  <td className="py-space-sm pr-space-md">
                    <CopyValue value={app.client_id} />
                  </td>
                  <td className="py-space-sm">
                    <StatusPill status={app.review_status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </article>
  );
};

export default DevelopersApps;

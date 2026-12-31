import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { fieldClass, inkButtonClass, labelClass, ruleButtonClass } from '../components/Auth/AuthPageLayout';
import { CopyMark, PlusMark } from '../components/Brand/Marks';
import { copyIconButtonClass, copyValue } from '../components/Developers/CopyValue';
import FieldTip from '../components/Developers/FieldTip';
import StatusPill from '../components/Developers/StatusPill';
import {
  createDeveloperApp,
  deleteDeveloperApp,
  fetchDeveloperApp,
  regenerateDeveloperSecret,
  updateDeveloperApp,
} from '../helpers/developerHelpers';

const MAX_ROWS = 10;

const emptyForm = {
  name: '',
  requested_game_name: '',
  allowed_origins: [''],
  redirect_uris: [''],
};

const rowsOf = (values) => (values?.length ? values : ['']);

const DevelopersAppForm = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const editing = Boolean(clientId);
  const [form, setForm] = useState(emptyForm);
  const [app, setApp] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmSecret, setConfirmSecret] = useState(false);
  const [clientSecret, setClientSecret] = useState(location.state?.clientSecret || '');

  useEffect(() => {
    if (!location.state?.clientSecret) return;
    setClientSecret(location.state.clientSecret);
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!editing) return undefined;
    let cancelled = false;
    fetchDeveloperApp(clientId)
      .then((payload) => {
        if (cancelled) return;
        const next = payload.app;
        setApp(next);
        setForm({
          name: next.name || '',
          requested_game_name: next.requested_game_name || '',
          allowed_origins: rowsOf(next.allowed_origins || (next.allowed_origin ? [next.allowed_origin] : [])),
          redirect_uris: rowsOf(next.redirect_uris),
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'App not found');
      });
    return () => {
      cancelled = true;
    };
  }, [clientId, editing]);

  const setField = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const setRow = (key, index) => (event) => {
    const value = event.target.value;
    setForm((current) => ({
      ...current,
      [key]: current[key].map((item, itemIndex) => (itemIndex === index ? value : item)),
    }));
  };

  const addRow = (key) => {
    setForm((current) => (
      current[key].length >= MAX_ROWS ? current : { ...current, [key]: [...current[key], ''] }
    ));
  };

  const removeRow = (key, index) => {
    setForm((current) => ({
      ...current,
      [key]: current[key].length === 1 ? [''] : current[key].filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setPending(true);
    setError('');
    const body = {
      name: form.name,
      requested_game_name: form.requested_game_name,
      allowed_origins: form.allowed_origins.map((line) => line.trim()).filter(Boolean),
      redirect_uris: form.redirect_uris.map((line) => line.trim()).filter(Boolean),
    };
    try {
      const payload = editing
        ? await updateDeveloperApp(clientId, body)
        : await createDeveloperApp(body);
      toast.success(editing ? 'App saved.' : 'App created.');
      navigate(`/apps/${encodeURIComponent(payload.app.client_id)}`, {
        state: payload.client_secret ? { clientSecret: payload.client_secret } : {},
      });
      setApp(payload.app);
      if (payload.client_secret) setClientSecret(payload.client_secret);
    } catch (err) {
      setError(err.message || 'Could not save the app.');
    } finally {
      setPending(false);
    }
  };

  const remove = async () => {
    setPending(true);
    setError('');
    try {
      await deleteDeveloperApp(clientId);
      toast.success('App deleted.');
      navigate('/apps');
    } catch (err) {
      setError(err.message || 'Could not delete the app.');
      setConfirmDelete(false);
    } finally {
      setPending(false);
    }
  };

  const regenerate = async () => {
    setPending(true);
    setError('');
    try {
      const payload = await regenerateDeveloperSecret(clientId);
      setApp(payload.app);
      setClientSecret(payload.client_secret || '');
      setConfirmSecret(false);
      toast.success('Client secret regenerated.');
    } catch (err) {
      setError(err.message || 'Could not regenerate the client secret.');
      setConfirmSecret(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <article className="mx-auto w-full max-w-measure pb-space-xl">
      <p>
        <Link to="/apps" className="font-sans text-kicker uppercase tracking-kicker text-primary hover:text-secondary">
          ← Back
        </Link>
      </p>
      <div className="mt-space-md flex flex-wrap items-start justify-between gap-space-md">
        <h1 className="min-w-0 font-masthead text-headline-lg text-primary text-balance">
          {editing ? (app?.name || 'App') : 'Create app'}
        </h1>
        {app ? <StatusPill status={app.review_status} /> : null}
      </div>
      {app?.review_note ? (
        <p className="mt-space-md whitespace-pre-wrap break-words font-sans text-body-md text-primary">{app.review_note}</p>
      ) : null}
      {error ? <p role="alert" className="mt-space-md font-sans text-body-md text-error">{error}</p> : null}
      <form className="mt-space-lg space-y-space-md" onSubmit={submit}>
        {app ? (
          <div>
            <label htmlFor="app-client-id" className={labelClass}>Client ID</label>
            <div className="mt-space-xs flex items-center gap-space-sm">
              <input
                id="app-client-id"
                className={`${fieldClass} mt-0 min-w-0 font-mono`}
                value={app.client_id}
                readOnly
              />
              <button
                type="button"
                aria-label="Copy"
                className={copyIconButtonClass}
                onClick={() => copyValue(app.client_id)}
              >
                <CopyMark />
              </button>
            </div>
          </div>
        ) : null}
        {app ? (
          <div>
            <div className="flex items-center gap-space-xs">
              <label htmlFor="app-client-secret" className={labelClass}>Client secret</label>
              <FieldTip
                label="What to put in Client secret"
                text="Keep this on your game server. Token exchange needs the current secret. It is shown once."
              />
            </div>
            {clientSecret ? (
              <>
                <div className="mt-space-xs flex items-center gap-space-sm">
                  <input
                    id="app-client-secret"
                    className={`${fieldClass} mt-0 min-w-0 font-mono`}
                    value={clientSecret}
                    readOnly
                  />
                  <button
                    type="button"
                    aria-label="Copy client secret"
                    className={copyIconButtonClass}
                    onClick={() => copyValue(clientSecret)}
                  >
                    <CopyMark />
                  </button>
                </div>
                <p className="mt-space-xs font-sans text-caption text-muted">Copy this now. It will not be shown again.</p>
              </>
            ) : (
              <input
                id="app-client-secret"
                className={`${fieldClass} font-mono`}
                value={app.has_client_secret ? 'Shown once. Regenerate if you need a new one.' : 'No secret yet. Generate one to require it.'}
                readOnly
              />
            )}
            {confirmSecret ? (
              <div className="mt-space-md border border-primary p-space-md">
                <p className="font-sans text-body-md text-primary">Regenerate this client secret? The current secret will stop working.</p>
                <div className="mt-space-md flex flex-wrap gap-space-sm">
                  <button type="button" className={inkButtonClass} disabled={pending} onClick={regenerate}>
                    Regenerate secret
                  </button>
                  <button type="button" className={ruleButtonClass} disabled={pending} onClick={() => setConfirmSecret(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className={`${ruleButtonClass} mt-space-sm`} onClick={() => setConfirmSecret(true)}>
                {app.has_client_secret || clientSecret ? 'Regenerate secret' : 'Generate secret'}
              </button>
            )}
          </div>
        ) : null}
        <div>
          <div className="flex items-center gap-space-xs">
            <label htmlFor="app-name" className={labelClass}>App Name</label>
            <FieldTip label="What to put in App Name" text="The app name shown on the consent screen." />
          </div>
          <input id="app-name" className={fieldClass} value={form.name} onChange={setField('name')} required />
        </div>
        <div>
          <div className="flex items-center gap-space-xs">
            <label htmlFor="app-game" className={labelClass}>Game name</label>
            <FieldTip label="What to put in Game name" text="The daily game this app posts for." />
          </div>
          <input id="app-game" className={fieldClass} value={form.requested_game_name} onChange={setField('requested_game_name')} required />
        </div>
        <div>
          <div className="flex items-center gap-space-xs">
            <p className={labelClass}>Origin</p>
            <FieldTip
              label="What to put in Origin"
              text="The site where players open your game, such as https://game.example. Add http://localhost:5173 while you develop. Scheme and host only — no path."
            />
          </div>
          {form.allowed_origins.map((origin, index) => (
            <div key={`origin-${index}`} className="mt-space-xs flex items-center gap-space-sm">
              <input
                id={index === 0 ? 'app-origin' : `app-origin-${index}`}
                aria-label={index === 0 ? 'Origin' : `Origin ${index + 1}`}
                className={fieldClass}
                value={origin}
                placeholder="https://game.example"
                onChange={setRow('allowed_origins', index)}
                required={index === 0}
              />
              {form.allowed_origins.length > 1 ? (
                <button type="button" className="font-sans text-caption uppercase tracking-kicker text-primary hover:text-secondary" onClick={() => removeRow('allowed_origins', index)}>
                  Remove
                </button>
              ) : null}
            </div>
          ))}
          {form.allowed_origins.length < MAX_ROWS ? (
            <button
              type="button"
              aria-label="Add origin"
              className="mt-space-sm inline-flex text-primary hover:text-secondary"
              onClick={() => addRow('allowed_origins')}
            >
              <PlusMark />
            </button>
          ) : null}
        </div>
        <div>
          <div className="flex items-center gap-space-xs">
            <p className={labelClass}>Redirect URI</p>
            <FieldTip label="What to put in Redirect URI" text="The full callback URL on a registered origin." />
          </div>
          {form.redirect_uris.map((uri, index) => (
            <div key={`redirect-${index}`} className="mt-space-xs flex items-center gap-space-sm">
              <input
                id={index === 0 ? 'app-redirect' : `app-redirect-${index}`}
                aria-label={index === 0 ? 'Redirect URI' : `Redirect URI ${index + 1}`}
                className={fieldClass}
                value={uri}
                placeholder="https://game.example/callback"
                onChange={setRow('redirect_uris', index)}
                required={index === 0}
              />
              {form.redirect_uris.length > 1 ? (
                <button type="button" className="font-sans text-caption uppercase tracking-kicker text-primary hover:text-secondary" onClick={() => removeRow('redirect_uris', index)}>
                  Remove
                </button>
              ) : null}
            </div>
          ))}
          {form.redirect_uris.length < MAX_ROWS ? (
            <button
              type="button"
              aria-label="Add redirect URI"
              className="mt-space-sm inline-flex text-primary hover:text-secondary"
              onClick={() => addRow('redirect_uris')}
            >
              <PlusMark />
            </button>
          ) : null}
        </div>
        <button type="submit" className={inkButtonClass} disabled={pending}>
          {editing ? 'Save' : 'Create'}
        </button>
      </form>
      {editing ? (
        <div className="mt-space-xl pb-space-xl">
          {confirmDelete ? (
            <div className="border border-primary p-space-md">
              <p className="font-sans text-body-md text-primary">Delete this app? This is permanent.</p>
              <div className="mt-space-md flex flex-wrap gap-space-sm">
                <button type="button" className={inkButtonClass} disabled={pending} onClick={remove}>
                  Delete app
                </button>
                <button type="button" className={ruleButtonClass} disabled={pending} onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className={ruleButtonClass} onClick={() => setConfirmDelete(true)}>
              Delete app
            </button>
          )}
        </div>
      ) : null}
    </article>
  );
};

export default DevelopersAppForm;

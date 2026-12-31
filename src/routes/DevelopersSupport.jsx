import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fieldClass, inkButtonClass, labelClass } from '../components/Auth/AuthPageLayout';
import { portraitInitial } from '../helpers/portrait';
import { fetchDeveloperSupport, fileDeveloperSupport, sendDeveloperSupportMessage } from '../helpers/developerHelpers';
import { selectUser } from '../store/auth.reducer';

const Face = ({ user, brand = false }) => {
  if (brand) {
    return <img src="/favicon-32x32.png" alt="" className="h-8 w-8 shrink-0 border border-primary object-cover" />;
  }
  const name = user?.display_name || user?.handle || '';
  if (user?.portrait_url) {
    return <img src={user.portrait_url} alt="" className="portrait h-8 w-8 shrink-0 border border-primary object-cover" />;
  }
  return (
    <span
      aria-hidden="true"
      className="portrait flex h-8 w-8 shrink-0 items-center justify-center border border-primary bg-background font-masthead text-body-md text-primary"
    >
      {portraitInitial(name)}
    </span>
  );
};

const threadMessages = (row, user) => {
  if (row.messages?.length) return row.messages;
  return [
    { message_id: `${row.support_request_id}-open`, body: row.body, from_admin: false, author: user },
    ...(row.reply ? [{ message_id: `${row.support_request_id}-reply`, body: row.reply, from_admin: true }] : []),
  ];
};

const lastMessage = (row) => {
  const messages = row.messages || [];
  if (messages.length) return messages[messages.length - 1].body;
  return row.reply || row.body;
};

const DevelopersSupport = () => {
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const { supportRequestId } = useParams();
  const viewingId = supportRequestId ? Number(supportRequestId) : null;
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [draft, setDraft] = useState('');
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchDeveloperSupport()
      .then((payload) => {
        if (!cancelled) setRequests(payload.requests || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load support requests.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const payload = await fileDeveloperSupport({ subject, body });
      setRequests((current) => [payload.request, ...(current || [])]);
      setSubject('');
      setBody('');
      toast.success('Sent.');
      navigate(`/support/${payload.request.support_request_id}`);
    } catch (err) {
      setError(err.message || 'Could not send the request.');
    } finally {
      setPending(false);
    }
  };

  const sendFollowUp = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !viewingId) return;
    setPending(true);
    setError('');
    try {
      const payload = await sendDeveloperSupportMessage(viewingId, text);
      setRequests((current) => (current || []).map((row) => (
        row.support_request_id === viewingId
          ? { ...row, messages: [...(row.messages || []), payload.message] }
          : row
      )));
      setDraft('');
    } catch (err) {
      setError(err.message || 'Could not send the message.');
    } finally {
      setPending(false);
    }
  };

  const active = viewingId
    ? (requests || []).find((row) => row.support_request_id === viewingId) || null
    : null;

  if (viewingId) {
    return (
      <article className="mx-auto w-full max-w-measure">
        <p>
          <Link to="/support" className="font-sans text-kicker uppercase tracking-kicker text-primary hover:text-secondary">
            ← Back
          </Link>
        </p>
        {error ? <p role="alert" className="mt-space-md font-sans text-body-md text-error">{error}</p> : null}
        {requests && !active ? (
          <p className="mt-space-lg font-masthead text-headline-md text-primary">Conversation not found.</p>
        ) : null}
        {active ? (
          <>
            <h1 className="mt-space-md font-masthead text-headline-lg text-primary text-balance">{active.subject}</h1>
            <ol className="mt-space-lg space-y-space-md">
              {threadMessages(active, user).map((message) => (
                <li
                  key={message.message_id}
                  className={`flex min-w-0 items-start gap-space-sm ${message.from_admin ? 'flex-row-reverse' : ''}`}
                >
                  <Face user={message.from_admin ? null : (message.author || user)} brand={message.from_admin} />
                  <p className="min-w-0 whitespace-pre-wrap break-words font-sans text-body-md text-primary">
                    {message.body}
                  </p>
                </li>
              ))}
            </ol>
            <form className="mt-space-lg space-y-space-md" onSubmit={sendFollowUp}>
              <div>
                <label htmlFor="support-follow-up" className={labelClass}>Message</label>
                <textarea
                  id="support-follow-up"
                  className={`${fieldClass} resize-none`}
                  rows={3}
                  maxLength={500}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  required
                />
              </div>
              <button type="submit" className={inkButtonClass} disabled={pending}>Send</button>
            </form>
          </>
        ) : null}
      </article>
    );
  }

  return (
    <article className="mx-auto w-full max-w-measure">
      <h1 className="font-masthead text-headline-lg text-primary text-balance">Support</h1>
      {error ? <p role="alert" className="mt-space-md font-sans text-body-md text-error">{error}</p> : null}
      <form className="mt-space-lg space-y-space-md" onSubmit={submit}>
        <div>
          <label htmlFor="support-subject" className={labelClass}>Subject</label>
          <input
            id="support-subject"
            className={fieldClass}
            maxLength={80}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="support-body" className={labelClass}>How can we help?</label>
          <textarea
            id="support-body"
            className={`${fieldClass} resize-none`}
            rows={5}
            maxLength={500}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
        </div>
        <button type="submit" className={inkButtonClass} disabled={pending}>Send</button>
      </form>
      {requests && !requests.length ? (
        <p className="mt-space-lg font-masthead text-headline-md text-primary">No requests yet.</p>
      ) : null}
      {requests?.length ? (
        <ul className="mt-space-lg space-y-space-md">
          {requests.map((row) => (
            <li key={row.support_request_id}>
              <Link
                to={`/support/${row.support_request_id}`}
                className="block border border-primary p-space-md hover:border-secondary"
              >
                <h2 className="font-masthead text-headline-md text-primary text-balance">{row.subject}</h2>
                <p className="mt-space-xs truncate font-sans text-body-md text-muted">{lastMessage(row)}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
};

export default DevelopersSupport;

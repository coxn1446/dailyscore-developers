import { apiJson } from './sessionClient';

export const fetchDeveloperApps = () => apiJson('/api/developer/apps');

export const fetchDeveloperApp = (clientId) =>
  apiJson(`/api/developer/apps/${encodeURIComponent(clientId)}`);

export const createDeveloperApp = (body) =>
  apiJson('/api/developer/apps', {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const updateDeveloperApp = (clientId, body) =>
  apiJson(`/api/developer/apps/${encodeURIComponent(clientId)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

export const deleteDeveloperApp = (clientId) =>
  apiJson(`/api/developer/apps/${encodeURIComponent(clientId)}`, {
    method: 'DELETE',
  });

export const regenerateDeveloperSecret = (clientId) =>
  apiJson(`/api/developer/apps/${encodeURIComponent(clientId)}/secret`, {
    method: 'POST',
  });

export const fetchDeveloperSupport = () => apiJson('/api/developer/support');

export const fileDeveloperSupport = ({ subject, body }) =>
  apiJson('/api/developer/support', {
    method: 'POST',
    body: JSON.stringify({ subject, body }),
  });

export const sendDeveloperSupportMessage = (supportRequestId, body) =>
  apiJson(`/api/developer/support/${encodeURIComponent(supportRequestId)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  });

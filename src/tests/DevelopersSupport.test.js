import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import authReducer from '../store/auth.reducer';
import DevelopersSupport from '../routes/DevelopersSupport';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const renderSupport = (path = '/support') => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: { user_id: 4, handle: 'ada', display_name: 'Ada', portrait_url: null },
        isAuthenticated: true,
        isLoading: false,
      },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/support" element={<DevelopersSupport />} />
          <Route path="/support/:supportRequestId" element={<DevelopersSupport />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe('DevelopersSupport', () => {
  test('sends a named conversation and opens its card', async () => {
    const user = userEvent.setup();
    let filed = false;
    const request = {
      support_request_id: 3,
      subject: 'Redirect URI',
      body: 'Need a redirect example.',
      messages: [{
        message_id: 1,
        body: 'Need a redirect example.',
        from_admin: false,
        author: { display_name: 'Ada', handle: 'ada' },
      }],
    };
    global.fetch = jest.fn(async (url, options = {}) => {
      if (String(url).includes('/api/developer/support') && options.method === 'POST') {
        filed = true;
        return { ok: true, json: async () => ({ request }) };
      }
      if (String(url).includes('/api/developer/support')) {
        return { ok: true, json: async () => ({ requests: filed ? [request] : [] }) };
      }
      return { ok: true, json: async () => ({}) };
    });
    renderSupport();
    expect(await screen.findByText('No requests yet.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Subject'), 'Redirect URI');
    await user.type(screen.getByLabelText('How can we help?'), 'Need a redirect example.');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByLabelText('Message')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Redirect URI' })).toBeInTheDocument();
    expect(screen.getByText('Need a redirect example.')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/developer/support',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ subject: 'Redirect URI', body: 'Need a redirect example.' }),
      })
    );
  });

  test('lists conversation cards and opens one', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn(async (url) => {
      if (String(url).includes('/api/developer/support')) {
        return {
          ok: true,
          json: async () => ({
            requests: [{
              support_request_id: 3,
              subject: 'Redirect URI',
              body: 'Need a redirect example.',
              messages: [
                {
                  message_id: 1,
                  body: 'Need a redirect example.',
                  from_admin: false,
                  author: { display_name: 'Ada', handle: 'ada' },
                },
                {
                  message_id: 2,
                  body: 'Use the full callback URL.',
                  from_admin: true,
                },
              ],
            }],
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });
    renderSupport();
    expect(await screen.findByRole('link', { name: /Redirect URI/ })).toHaveAttribute('href', '/support/3');
    expect(screen.queryByLabelText('Message')).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Redirect URI/ }));
    expect(await screen.findByLabelText('Message')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Redirect URI' })).toBeInTheDocument();
    expect(screen.getByText('Need a redirect example.')).toBeInTheDocument();
    expect(screen.getByText('Use the full callback URL.')).toBeInTheDocument();
    expect(document.querySelector('img[src="/favicon-32x32.png"]')).toBeInTheDocument();
  });
});

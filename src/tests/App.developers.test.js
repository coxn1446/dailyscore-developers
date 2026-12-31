import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import App from '../components/App';
import { resetSessionClientForTests } from '../helpers/sessionClient';
import rootReducer from '../store/rootReducer';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  Toaster: () => null,
}));

const renderApp = (path = '/') => {
  const store = configureStore({ reducer: rootReducer });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>
  );
};

describe('developers site', () => {
  beforeEach(() => {
    resetSessionClientForTests();
    global.fetch = jest.fn(async (url) => {
      if (String(url).includes('/api/auth/config')) {
        return { ok: true, json: async () => ({ googleClientId: null, appleClientId: null }) };
      }
      return { ok: false, status: 401, json: async () => ({ error: 'Not authenticated' }) };
    });
  });

  test('opens the landing page without the desk chrome', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'The Daily Score for developers' })).toBeInTheDocument();
    expect(screen.queryByText('factoroid')).not.toBeInTheDocument();
    expect(screen.queryByTestId('masthead')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Sign in' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: 'Brand kit' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Learn More' })).toBeInTheDocument();
    const github = screen.getAllByRole('link', { name: 'GitHub' })[0];
    expect(github).toHaveAttribute('target', '_blank');
    expect(github.querySelector('svg')).toBeTruthy();
    expect(github).not.toHaveTextContent('GitHub');
    expect(screen.getByRole('region', { name: 'Games on The Daily Score' })).toBeInTheDocument();
  });

  test('opens generic docs on /docs', async () => {
    renderApp('/docs');
    expect(await screen.findByRole('heading', { name: 'For Developers' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in with The Daily Score' })).toBeInTheDocument();
  });

  test('shows the signed-in portrait and signs out from the account menu', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn(async (url, options = {}) => {
      if (String(url).includes('/api/auth/config')) {
        return { ok: true, json: async () => ({ googleClientId: null, appleClientId: null }) };
      }
      if (String(url).includes('/api/auth/me')) {
        return {
          ok: true,
          json: async () => ({
            user: { user_id: 4, handle: 'ada', display_name: 'Ada', portrait_url: null },
          }),
        };
      }
      if (String(url).includes('/api/auth/logout') && options.method === 'POST') {
        return { ok: true, json: async () => ({}) };
      }
      return { ok: false, status: 401, json: async () => ({ error: 'Not authenticated' }) };
    });
    renderApp('/docs');
    expect(await screen.findByRole('button', { name: 'Account' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByRole('menuitem', { name: 'Sign Out' })).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Sign Out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  });

  test('opens the sign-in panel on /login', async () => {
    renderApp('/login?next=/apps');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByTestId('auth-panel')).toBeInTheDocument();
    expect(screen.getByLabelText('Email or handle')).toBeInTheDocument();
  });
});

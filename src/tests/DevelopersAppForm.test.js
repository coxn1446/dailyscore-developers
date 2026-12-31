import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DevelopersAppForm from '../routes/DevelopersAppForm';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

describe('DevelopersAppForm', () => {
  test('explains each create-app field', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DevelopersAppForm />
      </MemoryRouter>
    );
    expect(screen.getByLabelText('App Name')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'What to put in Origin' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('The site where players open your game');
  });

  test('shows why an origin was rejected', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Origin cannot include a path' }),
    }));
    render(
      <MemoryRouter>
        <DevelopersAppForm />
      </MemoryRouter>
    );
    await user.type(screen.getByLabelText('App Name'), 'Puzzle Desk');
    await user.type(screen.getByLabelText('Game name'), 'Daily Puzzle');
    expect(screen.getByPlaceholderText('https://game.example')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('https://game.example/callback')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Origin'), 'https://puzzle.example/play');
    await user.type(screen.getByLabelText('Redirect URI'), 'https://puzzle.example/callback');
    await user.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Origin cannot include a path');
  });

  test('shows a back control, labeled client id, and a permanent delete warning', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn(async (url) => {
      if (String(url).includes('/api/developer/apps/ds_abc')) {
        return {
          ok: true,
          json: async () => ({
            app: {
              client_id: 'ds_abc',
              name: 'Daily Puzzle',
              requested_game_name: 'Daily Puzzle',
              allowed_origins: ['https://puzzle.example'],
              redirect_uris: ['https://puzzle.example/callback'],
              game_slug: 'daily-puzzle',
              review_status: 'rejected',
              review_note: 'Not a fit.',
              has_client_secret: true,
            },
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });
    render(
      <MemoryRouter initialEntries={['/apps/ds_abc']}>
        <Routes>
          <Route path="/apps/:clientId" element={<DevelopersAppForm />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByText('Not Approved')).toBeInTheDocument();
    expect(screen.getByText('Not a fit.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Back' })).toHaveAttribute('href', '/apps');
    expect(screen.getByLabelText('Client ID')).toHaveValue('ds_abc');
    expect(screen.getByLabelText('Client ID')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Client secret')).toHaveValue('Shown once. Regenerate if you need a new one.');
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Regenerate secret' })).toBeInTheDocument();
    expect(screen.queryByText('daily-puzzle')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Your apps' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete app' }));
    expect(screen.getByText('Delete this app? This is permanent.')).toBeInTheDocument();
  });

  test('shows a newly issued client secret once', async () => {
    global.fetch = jest.fn(async (url) => {
      if (String(url).includes('/api/developer/apps/ds_abc')) {
        return {
          ok: true,
          json: async () => ({
            app: {
              client_id: 'ds_abc',
              name: 'Daily Puzzle',
              requested_game_name: 'Daily Puzzle',
              allowed_origins: ['https://puzzle.example'],
              redirect_uris: ['https://puzzle.example/callback'],
              review_status: 'pending',
              has_client_secret: true,
            },
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });
    render(
      <MemoryRouter initialEntries={[{ pathname: '/apps/ds_abc', state: { clientSecret: 'dss_once' } }]}>
        <Routes>
          <Route path="/apps/:clientId" element={<DevelopersAppForm />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByLabelText('Client secret')).toHaveValue('dss_once');
    expect(screen.getByText('Copy this now. It will not be shown again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy client secret' })).toBeInTheDocument();
  });

  test('adds another origin row', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DevelopersAppForm />
      </MemoryRouter>
    );
    await user.click(screen.getByRole('button', { name: 'Add origin' }));
    expect(screen.getByLabelText('Origin 2')).toBeInTheDocument();
    expect(screen.getByLabelText('Origin 2')).toHaveAttribute('placeholder', 'https://game.example');
    await user.click(screen.getByRole('button', { name: 'Add redirect URI' }));
    expect(screen.getByLabelText('Redirect URI 2')).toHaveAttribute('placeholder', 'https://game.example/callback');
  });
});

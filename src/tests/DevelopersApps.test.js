import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DevelopersApps from '../routes/DevelopersApps';

describe('DevelopersApps', () => {
  test('lists apps in a table with client id and a status pill', async () => {
    global.fetch = jest.fn(async (url) => {
      if (String(url).includes('/api/developer/apps')) {
        return {
          ok: true,
          json: async () => ({
            apps: [{
              client_id: 'ds_abc',
              name: 'Daily Puzzle',
              review_status: 'pending',
            }],
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });
    render(
      <MemoryRouter>
        <DevelopersApps />
      </MemoryRouter>
    );
    expect(await screen.findByRole('columnheader', { name: 'Client ID' })).toBeInTheDocument();
    expect(screen.getByText('Daily Puzzle')).toBeInTheDocument();
    expect(screen.getByText('ds_abc')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create app' })).toHaveAttribute('href', '/apps/new');
  });

  test('lists a rejected app as Not Approved', async () => {
    global.fetch = jest.fn(async (url) => {
      if (String(url).includes('/api/developer/apps')) {
        return {
          ok: true,
          json: async () => ({
            apps: [{
              client_id: 'ds_abc',
              name: 'Daily Puzzle',
              review_status: 'rejected',
              review_note: 'Not a fit.',
            }],
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });
    render(
      <MemoryRouter>
        <DevelopersApps />
      </MemoryRouter>
    );
    expect(await screen.findByText('Daily Puzzle')).toBeInTheDocument();
    expect(screen.getByText('Not Approved')).toBeInTheDocument();
  });
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import authReducer from '../store/auth.reducer';
import Developers from '../routes/Developers';
import DevelopersBrand from '../routes/DevelopersBrand';
import DevelopersLanding from '../routes/DevelopersLanding';
import { copyText } from '../utils/copyText';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

jest.mock('../utils/copyText', () => ({
  copyText: jest.fn(async () => {}),
}));


const renderPage = (ui, auth = { user: null, isAuthenticated: false, isLoading: false }) => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        {ui}
      </MemoryRouter>
    </Provider>
  );
};

describe('Developers', () => {
  test('opens a landing page whose main action is sign in', () => {
    renderPage(<DevelopersLanding />);
    expect(screen.getByRole('heading', { name: 'The Daily Score for developers' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=/apps');
    expect(screen.getByRole('link', { name: 'Learn More' })).toHaveAttribute('href', '/docs');
    expect(screen.getByRole('region', { name: 'Games on The Daily Score' })).toBeInTheDocument();
    expect(screen.getByText('Wordle')).toBeInTheDocument();
    expect(screen.getByText('Map Tap')).toBeInTheDocument();
    expect(screen.queryByText('Travle')).not.toBeInTheDocument();
  });

  test('sends a signed-in developer to the console', () => {
    renderPage(<DevelopersLanding />, {
      user: { user_id: 4, handle: 'ada' },
      isAuthenticated: true,
      isLoading: false,
    });
    expect(screen.getByRole('link', { name: 'Open console →' })).toHaveAttribute('href', '/apps');
  });

  test('explains how to add Sign in with The Daily Score without naming a game', () => {
    renderPage(<Developers />);
    expect(screen.getByRole('heading', { name: 'For Developers' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in with The Daily Score' })).toBeInTheDocument();
    expect(screen.getByText(/PKCE verifier and S256 challenge/)).toBeInTheDocument();
    expect(screen.getByText(/CLIENT_ID/)).toBeInTheDocument();
    expect(screen.getAllByText(/client_secret/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/There is no client secret/)).not.toBeInTheDocument();
    expect(screen.queryByText('factoroid')).not.toBeInTheDocument();
    expect(screen.queryByText('https://factoroid.io/oauth/callback')).not.toBeInTheDocument();
    expect(screen.getAllByText(/This game is not set up with The Daily Score/).length).toBeGreaterThan(0);
    expect(screen.getByText(/This game is still in review/)).toBeInTheDocument();
    expect(screen.queryByText(/Questions:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Your apps/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Hosts' })).not.toBeInTheDocument();
    expect(screen.queryByText('Production: https://thedailyscore.site')).not.toBeInTheDocument();
  });

  test('switches docs samples by language and copies the visible sample', async () => {
    const user = userEvent.setup();
    renderPage(<Developers />);
    expect(screen.getAllByRole('tab', { name: 'JavaScript' })[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/crypto\.getRandomValues/)).toBeInTheDocument();
    expect(screen.getByText(/addEventListener/)).toBeInTheDocument();
    await user.click(screen.getAllByRole('tab', { name: 'Python' })[1]);
    expect(screen.getAllByRole('tab', { name: 'Python' })[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('tab', { name: 'JavaScript' })[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/hashlib\.sha256/)).toBeInTheDocument();
    expect(screen.queryByText(/crypto\.getRandomValues/)).not.toBeInTheDocument();
    expect(screen.getByText(/addEventListener/)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Copy' })[1]);
    expect(copyText).toHaveBeenCalled();
  });

  test('offers the Post button downloads without a leftover Docs link', () => {
    renderPage(<DevelopersBrand />);
    expect(screen.queryByRole('heading', { name: 'Brand kit' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Post to The Daily Score' })).toBeInTheDocument();
    expect(document.querySelector('img[src="/favicon-32x32.png"]')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Download SVG' })).toHaveAttribute('href', '/brand/post-to-the-daily-score.svg');
    expect(screen.getByRole('link', { name: 'Download PNG' })).toHaveAttribute('href', '/brand/post-to-the-daily-score.png');
    expect(screen.queryByRole('link', { name: 'Download HTML' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Icon' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Docs' })).not.toBeInTheDocument();
  });

  test('lets a developer restyle the button and copy the generated code', async () => {
    const user = userEvent.setup();
    renderPage(<DevelopersBrand />);

    await user.selectOptions(screen.getByLabelText('Text'), 'sign-in');
    expect(screen.getByRole('button', { name: 'Sign in with The Daily Score' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Paper' }));
    await user.click(screen.getByRole('button', { name: 'Full' }));

    await user.click(screen.getByRole('button', { name: 'Get code' }));
    expect(screen.getByRole('dialog', { name: 'HTML code' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'HTML code' })).toHaveTextContent('Sign in with The Daily Score');

    await user.click(screen.getByRole('tab', { name: 'CSS' }));
    expect(screen.getByText(/background: #FBF9F5/)).toBeInTheDocument();
  });
});


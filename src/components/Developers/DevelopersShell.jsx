import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import BrandMark from '../Brand/BrandMark';
import { GitHubMark } from '../Brand/Marks';
import { logout } from '../../helpers/authHelpers';
import { GITHUB_REPO_URL } from '../../helpers/developersHost';
import { portraitInitial } from '../../helpers/portrait';
import { clearUser, selectIsAuthenticated, selectUser } from '../../store/auth.reducer';

const navClass = ({ isActive }) =>
  `font-sans text-kicker uppercase tracking-kicker ${isActive ? 'text-secondary' : 'text-primary hover:text-secondary'}`;

const AccountPortrait = ({ user }) => {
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

const AccountMenu = ({ user, onSignOut }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const signOut = async () => {
    setOpen(false);
    await onSignOut();
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label="Account"
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex"
        onClick={() => setOpen((current) => !current)}
      >
        <AccountPortrait user={user} />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-space-xs border border-primary bg-background"
        >
          <button
            type="button"
            role="menuitem"
            className="block w-full whitespace-nowrap px-space-md py-space-sm text-left font-sans text-kicker uppercase tracking-kicker text-primary hover:text-secondary"
            onClick={signOut}
          >
            Sign Out
          </button>
        </div>
      ) : null}
    </div>
  );
};

const DevelopersShell = ({ children }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const landing = useLocation().pathname === '/';

  const signOut = async () => {
    await logout().catch(() => {});
    dispatch(clearUser());
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-primary px-margin py-space-md md:px-margin-desktop">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-space-md md:flex-row md:items-center md:justify-between">
          <Link to="/" className="min-w-0">
            <BrandMark compact />
          </Link>
          <nav className="flex flex-wrap items-center gap-space-md">
            <NavLink to="/docs" className={navClass}>Docs</NavLink>
            <NavLink to="/brand" className={navClass}>Brand kit</NavLink>
            <NavLink to="/support" className={navClass}>Support</NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/apps" className={navClass}>Apps</NavLink>
                <AccountMenu user={user} onSignOut={signOut} />
              </>
            ) : (
              <NavLink to="/login?next=/apps" className={navClass}>Sign in</NavLink>
            )}
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex text-primary hover:text-secondary"
            >
              <GitHubMark />
            </a>
          </nav>
        </div>
      </header>
      <main className={landing
        ? 'flex min-h-0 flex-1 flex-col overflow-y-auto pb-safe-bottom'
        : 'min-h-0 flex-1 overflow-y-auto px-margin py-space-lg pb-safe-bottom'}
      >
        {children}
      </main>
    </div>
  );
};

export default DevelopersShell;

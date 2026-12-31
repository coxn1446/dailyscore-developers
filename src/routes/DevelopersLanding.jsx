import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { inkButtonClass, ruleButtonClass } from '../components/Auth/AuthPageLayout';
import GameLogoCarousel from '../components/Developers/GameLogoCarousel';
import { selectIsAuthenticated } from '../store/auth.reducer';

const DevelopersLanding = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <article className="flex min-h-full flex-1 flex-col animate-fade-up">
      <GameLogoCarousel />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-start px-margin pb-space-md pt-space-lg text-center md:px-margin-desktop md:pb-space-lg md:pt-space-xl">
        <p className="font-sans text-kicker uppercase tracking-kicker text-secondary">For developers</p>
        <h1 className="mt-space-md font-masthead text-masthead-mobile text-primary text-balance md:text-masthead">
          The Daily Score for developers
        </h1>
        <p className="mt-space-lg max-w-measure font-sans text-deck text-primary">
          Let a reader sign in with The Daily Score, then post that game’s share text to the global board.
        </p>
        <div className="mt-space-lg flex flex-wrap justify-center gap-space-sm">
          {isAuthenticated ? (
            <Link to="/apps" className={inkButtonClass}>Open console →</Link>
          ) : (
            <Link to="/login?next=/apps" className={inkButtonClass}>Sign in</Link>
          )}
          <Link to="/docs" className={ruleButtonClass}>Learn More</Link>
        </div>
      </div>
    </article>
  );
};

export default DevelopersLanding;

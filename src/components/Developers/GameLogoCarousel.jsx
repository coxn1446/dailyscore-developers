import React from 'react';
import GameLogo from '../Brand/GameLogo';
import { GAME_LINKS } from '../../helpers/gameCatalog';

const gamesWithLogos = GAME_LINKS.filter((game) => game.logo);

const LogoRow = ({ hidden = false }) => (
  <ul
    className="flex shrink-0 items-center gap-space-md pr-space-md"
    aria-hidden={hidden || undefined}
  >
    {gamesWithLogos.map((game) => (
      <li
        key={`${hidden ? 'loop' : 'lead'}-${game.slug}`}
        className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-border-strong bg-inset p-space-sm md:h-24 md:w-24"
      >
        <GameLogo slug={game.slug} className="h-full w-full" />
        {hidden ? null : <span className="sr-only">{game.name}</span>}
      </li>
    ))}
  </ul>
);

const GameLogoCarousel = () => (
  <div
    className="logo-marquee-viewport w-full overflow-hidden border-y border-primary bg-background py-space-lg"
    role="region"
    aria-label="Games on The Daily Score"
  >
    <div className="logo-marquee flex w-max">
      <LogoRow />
      <LogoRow hidden />
    </div>
  </div>
);

export default GameLogoCarousel;

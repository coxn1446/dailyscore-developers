import React from 'react';
import BrandButtonConfigurator from '../components/Developers/BrandButtonConfigurator';

const linkClass = 'underline decoration-primary underline-offset-2 hover:text-secondary';

const DevelopersBrand = () => (
  <article className="mx-auto w-full max-w-5xl">
    <BrandButtonConfigurator />
    <div className="mt-space-lg space-y-space-md font-sans text-body-md text-primary">
      <h2 className="font-masthead text-headline-md text-primary text-balance">Downloads</h2>
      <ul className="list-disc space-y-space-xs pl-space-lg">
        <li>
          <a href="/brand/post-to-the-daily-score.svg" download className={linkClass}>Download SVG</a>
        </li>
        <li>
          <a href="/brand/post-to-the-daily-score.png" download className={linkClass}>Download PNG</a>
        </li>
      </ul>
    </div>
  </article>
);

export default DevelopersBrand;

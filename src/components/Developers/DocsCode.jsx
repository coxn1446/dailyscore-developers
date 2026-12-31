import React, { useState } from 'react';
import { CopyMark } from '../Brand/Marks';
import { copyIconButtonClass, copyValue } from './CopyValue';

export const DOC_LANGS = [
  { id: 'http', label: 'HTTP' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'curl', label: 'curl' },
  { id: 'python', label: 'Python' },
  { id: 'node', label: 'Node.js' },
];

const tabClass = (selected) =>
  `shrink-0 whitespace-nowrap border-b-2 px-space-sm py-space-sm font-sans text-kicker uppercase tracking-kicker md:px-space-md ${
    selected ? 'border-secondary text-secondary' : 'border-transparent text-primary hover:text-secondary'
  }`;

const DocsCode = ({ samples }) => {
  const [lang, setLang] = useState('javascript');
  const code = samples[lang] || samples.javascript || '';

  return (
    <div className="border border-primary bg-module">
      <div className="flex items-stretch justify-between gap-space-sm border-b border-primary">
        <div className="flex min-w-0 flex-1 overflow-x-auto" role="tablist" aria-label="Sample language">
          {DOC_LANGS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={lang === item.id}
              className={tabClass(lang === item.id)}
              onClick={() => setLang(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Copy"
          className={`${copyIconButtonClass} shrink-0 items-center justify-center px-space-sm`}
          onClick={() => copyValue(code)}
        >
          <CopyMark />
        </button>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap break-words p-space-md font-mono text-caption text-primary">
        {code}
      </pre>
    </div>
  );
};

export default DocsCode;

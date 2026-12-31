import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { fieldClass, inkButtonClass, labelClass, primaryButtonClass, ruleButtonClass } from '../Auth/AuthPageLayout';
import {
  BRAND_BUTTON_PREVIEW_MARK,
  BRAND_BUTTON_TEXT,
  DEFAULT_BRAND_BUTTON,
  brandButtonLabel,
  generateBrandButtonCss,
  generateBrandButtonHtml,
} from '../../helpers/brandButton';
import { copyText } from '../../utils/copyText';

const tabClass = (selected) =>
  `flex-1 border-b-2 px-space-md py-space-sm font-sans text-kicker uppercase tracking-kicker ${
    selected ? 'border-secondary text-secondary' : 'border-transparent text-primary hover:text-secondary'
  }`;

const choiceClass = (selected) => (selected ? inkButtonClass : ruleButtonClass);

const previewButtonClass = (options) => {
  const classes = ['brand-kit-preview-button'];
  classes.push(options.theme === 'paper' ? 'brand-kit-preview-button-paper' : 'brand-kit-preview-button-ink');
  if (options.width === 'full') classes.push('brand-kit-preview-button-full');
  if (options.align === 'center') classes.push('brand-kit-preview-button-center');
  return classes.join(' ');
};

const BrandButtonConfigurator = () => {
  const textId = useId();
  const [options, setOptions] = useState(DEFAULT_BRAND_BUTTON);
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeTab, setCodeTab] = useState('html');
  const label = brandButtonLabel(options);
  const html = generateBrandButtonHtml(options);
  const css = generateBrandButtonCss(options);
  const code = codeTab === 'css' ? css : html;

  const setField = (key) => (value) => {
    setOptions((current) => ({ ...current, [key]: value }));
  };

  useEffect(() => {
    if (!codeOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setCodeOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [codeOpen]);

  const copyCode = async () => {
    try {
      await copyText(code);
      toast.success('Copied.');
    } catch {
      toast.error('Could not copy');
    }
  };

  return (
    <div className="border border-primary md:grid md:grid-cols-2">
      <div className={`flex min-h-40 items-center justify-center px-space-lg py-space-xl md:border-r md:border-primary ${options.theme === 'paper' ? 'story-ink' : 'bg-inset'}`}>
        <button type="button" className={previewButtonClass(options)}>
          <img src={BRAND_BUTTON_PREVIEW_MARK} alt="" width="20" height="20" className="h-5 w-5" />
          {label}
        </button>
      </div>
      <div className="flex flex-col border-t border-primary p-space-lg md:border-t-0">
        <div className="space-y-space-md">
          <fieldset>
            <legend className={labelClass}>Theme</legend>
            <div className="mt-space-xs flex flex-wrap gap-space-sm">
              <button type="button" className={choiceClass(options.theme === 'ink')} aria-pressed={options.theme === 'ink'} onClick={() => setField('theme')('ink')}>
                Ink
              </button>
              <button type="button" className={choiceClass(options.theme === 'paper')} aria-pressed={options.theme === 'paper'} onClick={() => setField('theme')('paper')}>
                Paper
              </button>
            </div>
          </fieldset>
          <div>
            <label className={labelClass} htmlFor={textId}>Text</label>
            <select
              id={textId}
              className={fieldClass}
              value={options.text}
              onChange={(event) => setField('text')(event.target.value)}
            >
              <option value="post">{BRAND_BUTTON_TEXT.post}</option>
              <option value="sign-in">{BRAND_BUTTON_TEXT['sign-in']}</option>
            </select>
          </div>
          <fieldset>
            <legend className={labelClass}>Width</legend>
            <div className="mt-space-xs flex flex-wrap gap-space-sm">
              <button type="button" className={choiceClass(options.width === 'content')} aria-pressed={options.width === 'content'} onClick={() => setField('width')('content')}>
                Content
              </button>
              <button type="button" className={choiceClass(options.width === 'full')} aria-pressed={options.width === 'full'} onClick={() => setField('width')('full')}>
                Full
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend className={labelClass}>Logo alignment</legend>
            <div className="mt-space-xs flex flex-wrap gap-space-sm">
              <button type="button" className={choiceClass(options.align === 'left')} aria-pressed={options.align === 'left'} onClick={() => setField('align')('left')}>
                Left
              </button>
              <button type="button" className={choiceClass(options.align === 'center')} aria-pressed={options.align === 'center'} onClick={() => setField('align')('center')}>
                Center
              </button>
            </div>
          </fieldset>
        </div>
        <div className="mt-space-lg border-t border-primary pt-space-lg">
          <button type="button" className={primaryButtonClass} onClick={() => { setCodeTab('html'); setCodeOpen(true); }}>
            Get code
          </button>
        </div>
      </div>
      {codeOpen
        ? createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/20 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="brand-code-title"
              className="flex max-h-full min-h-0 w-full max-w-lg flex-col overflow-hidden border border-primary bg-background"
            >
              <div className="flex shrink-0 items-start justify-between gap-space-md border-b border-primary p-space-lg">
                <h2 id="brand-code-title" className="font-masthead text-headline-md text-primary">HTML code</h2>
                <button
                  type="button"
                  className="font-sans text-kicker uppercase tracking-kicker text-primary hover:text-secondary"
                  onClick={() => setCodeOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className="min-h-0 overflow-y-auto overscroll-contain p-space-lg">
                <div className="flex border-b border-primary" role="tablist" aria-label="Code format">
                  <button type="button" role="tab" aria-selected={codeTab === 'html'} className={tabClass(codeTab === 'html')} onClick={() => setCodeTab('html')}>
                    HTML
                  </button>
                  <button type="button" role="tab" aria-selected={codeTab === 'css'} className={tabClass(codeTab === 'css')} onClick={() => setCodeTab('css')}>
                    CSS
                  </button>
                </div>
                <pre className="mt-space-md whitespace-pre-wrap break-words font-mono text-caption text-primary">{code}</pre>
                <div className="mt-space-lg flex flex-wrap gap-space-sm">
                  <button type="button" className={inkButtonClass} onClick={copyCode}>Copy</button>
                  <button type="button" className={ruleButtonClass} onClick={() => setCodeOpen(false)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
        : null}
    </div>
  );
};

export default BrandButtonConfigurator;

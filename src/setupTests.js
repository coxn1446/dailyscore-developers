import { cacheClear } from './utils/sessionCache';
import { visitClear } from './utils/visitCache';
import { resetSessionClientForTests } from './helpers/sessionClient';
import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder;
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder;
}

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
}

jest.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: jest.fn(() => false),
    getPlatform: jest.fn(() => 'web'),
  },
  registerPlugin: jest.fn(() => ({})),
}));

jest.mock('@capacitor/browser', () => ({
  Browser: {
    open: jest.fn(() => Promise.resolve()),
    close: jest.fn(() => Promise.resolve()),
  },
}));

afterEach(() => {
  cacheClear();
  visitClear();
  resetSessionClientForTests();
  document.documentElement.classList.remove('night');
  try {
    sessionStorage.clear();
  } catch {
    /* ignore */
  }
});

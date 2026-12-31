import {
  DEFAULT_BRAND_BUTTON,
  generateBrandButtonCss,
  generateBrandButtonHtml,
} from '../helpers/brandButton';

describe('brandButton', () => {
  test('writes the default Post button snippet', () => {
    expect(generateBrandButtonHtml(DEFAULT_BRAND_BUTTON)).toContain('Post to The Daily Score');
    expect(generateBrandButtonHtml(DEFAULT_BRAND_BUTTON)).toContain('https://developers.thedailyscore.site/favicon-32x32.png');
    expect(generateBrandButtonCss(DEFAULT_BRAND_BUTTON)).toContain('background: #111111');
    expect(generateBrandButtonCss(DEFAULT_BRAND_BUTTON)).toContain('justify-content: flex-start');
  });

  test('writes a paper Sign in button that can stretch', () => {
    const options = {
      ...DEFAULT_BRAND_BUTTON,
      theme: 'paper',
      text: 'sign-in',
      width: 'full',
      align: 'center',
    };
    expect(generateBrandButtonHtml(options)).toContain('Sign in with The Daily Score');
    expect(generateBrandButtonCss(options)).toContain('background: #FBF9F5');
    expect(generateBrandButtonCss(options)).toContain('width: 100%');
    expect(generateBrandButtonCss(options)).toContain('justify-content: center');
  });
});

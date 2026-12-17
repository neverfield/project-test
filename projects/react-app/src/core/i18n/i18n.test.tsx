import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RtlBox } from './RtlBox';
import i18n from './i18n';
import { SUPPORTED_LANGUAGES, getTextDirection, isRtlLanguage } from './rtl';

describe('i18n and RTL support', () => {
  it('loads all 9 languages including main and examples keys', async () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(9);

    for (const lang of SUPPORTED_LANGUAGES) {
      await i18n.changeLanguage(lang);
      expect(i18n.t('anms.menu.about')).not.toBe('anms.menu.about');
      expect(i18n.t('anms.examples.menu.todos')).not.toBe(
        'anms.examples.menu.todos'
      );
    }

    await i18n.changeLanguage('en');
  });

  it('identifies he and ar as RTL languages', () => {
    expect(isRtlLanguage('he')).toBe(true);
    expect(isRtlLanguage('ar')).toBe(true);
    expect(getTextDirection('he')).toBe('rtl');
    expect(getTextDirection('ar')).toBe('rtl');
    expect(isRtlLanguage('en')).toBe(false);
    expect(getTextDirection('de')).toBe('ltr');
  });

  it('applies RTL styles to RtlBox for Hebrew/Arabic and switches back to LTR', async () => {
    await act(async () => {
      await i18n.changeLanguage('he');
    });

    render(
      <RtlBox data-testid="rtl-box">
        <span>RTL content</span>
      </RtlBox>
    );

    const box = screen.getByTestId('rtl-box');
    expect(box).toHaveAttribute('dir', 'rtl');
    expect(box.style.direction).toBe('rtl');
    expect(box.style.textAlign).toBe('right');

    await act(async () => {
      await i18n.changeLanguage('de');
    });

    expect(box).toHaveAttribute('dir', 'ltr');
    expect(box.style.direction).toBe('ltr');
    expect(box.style.textAlign).toBe('left');

    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });
});

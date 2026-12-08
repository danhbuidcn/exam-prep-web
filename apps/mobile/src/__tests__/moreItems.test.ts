import { describe, expect, it } from '@jest/globals';
import { NAV_DEFS } from '@exam-prep/shared';

import en from '@/locales/en.json';
import vi from '@/locales/vi.json';
import { moreGroups, navLabelKey, routeFor } from '@/features/shell/moreItems';

describe('More dialog', () => {
  it('lists every IELTS item (17) in 3 groups and every TOEIC item (14) in 2', () => {
    const count = (p: 'ielts' | 'toeic') => moreGroups(p).reduce((n, g) => n + g.keys.length, 0);
    expect(count('ielts')).toBe(17);
    expect(moreGroups('ielts')).toHaveLength(3);
    expect(count('toeic')).toBe(14);
    expect(moreGroups('toeic')).toHaveLength(2);
  });
  it('tab items go to their tab, the rest to "Coming soon"', () => {
    expect(routeFor('dashboard')).toBe('/');
    expect(routeFor('progress')).toBe('/stats');
    expect(routeFor('mock-tests')).toBe('/mock-tests');
    expect(routeFor('vocab')).toBe('/soon?key=vocab');
  });
  it('every menu item has a label in both languages', () => {
    for (const defs of Object.values(NAV_DEFS)) {
      for (const [key] of defs) {
        const path = navLabelKey(key).split('.');
        for (const dict of [vi, en]) expect(typeof (dict as Record<string, any>)[path[0]][path[1]]).toBe('string');
      }
    }
  });
});

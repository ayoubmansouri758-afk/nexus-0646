import { describe, expect, it } from 'vitest';
import { buildTour, eraComment, tourIntro, yearComment } from './tour';

describe('Nexi auto-tour', () => {
  it('walks forward to the target and always ends on an arrival', () => {
    const steps = buildTour(2026, 2046);
    expect(steps.length).toBeGreaterThan(1);
    expect(steps.length).toBeLessThanOrEqual(17);
    expect(steps.at(-1)).toMatchObject({ year: 2046, kind: 'arrival' });
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]!.year).toBeGreaterThan(steps[i - 1]!.year);
    }
    expect(steps.some((step) => step.kind === 'era' && step.comment?.includes('Horizon'))).toBe(true);
  });

  it('walks backwards without skipping the end', () => {
    const steps = buildTour(2046, 2006);
    expect(steps.at(-1)?.year).toBe(2006);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]!.year).toBeLessThan(steps[i - 1]!.year);
    }
  });

  it('treats the current year as a single arrival', () => {
    const steps = buildTour(2026, 2026);
    expect(steps).toHaveLength(1);
    expect(steps[0]).toMatchObject({ year: 2026, kind: 'arrival' });
    expect(steps[0]!.comment).toContain('2026');
  });

  it('writes the intro, era and year comments from museum data', () => {
    expect(tourIntro(2026, 2046)).toContain('2026');
    expect(tourIntro(2026, 2046)).toContain('2046');
    expect(eraComment('horizon')).toContain('Horizon');
    expect(eraComment('horizon')).toContain('2036');
    expect(yearComment(2046)).toContain('2046');
    expect(yearComment(2046).length).toBeGreaterThan(20);
  });

  it('is deterministic', () => {
    expect(buildTour(2013, 2039)).toEqual(buildTour(2013, 2039));
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { useExperience } from '../../stores/useExperience';
import { useNexiTour } from '../../stores/useNexiTour';
import { useTimeline } from '../../stores/useTimeline';
import { NexiTour } from './NexiTour';

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="loc">{location.pathname}</span>;
}

function renderTour() {
  return render(
    <MemoryRouter initialEntries={['/musee/2026']}>
      <NexiTour />
      <LocationProbe />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useTimeline.setState({ currentYear: 2026, isPlaying: false });
  useExperience.setState({ reducedMotion: false });
  useNexiTour.setState({ active: false, comment: '', from: 2026, target: 2026, year: 2026, step: 0 });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('NexiTour', () => {
  it('moves the timeline to the target, then lands on its URL', () => {
    vi.useFakeTimers();
    renderTour();
    act(() => {
      useNexiTour.getState().start(2006, 2026);
    });
    expect(useNexiTour.getState().comment).toMatch(/2026/);

    act(() => {
      vi.advanceTimersByTime(6000);
    });

    expect(useTimeline.getState().currentYear).toBe(2006);
    expect(screen.getByTestId('loc').textContent).toBe('/musee/2006');
    expect(useNexiTour.getState().active).toBe(false);
    expect(useNexiTour.getState().comment).toContain('2006');
  });

  it('jumps straight to the target when motion is reduced', () => {
    vi.useFakeTimers();
    useExperience.setState({ reducedMotion: true });
    renderTour();
    act(() => {
      useNexiTour.getState().start(2046, 2026);
    });
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(useTimeline.getState().currentYear).toBe(2046);
    expect(useNexiTour.getState().active).toBe(false);
  });
});

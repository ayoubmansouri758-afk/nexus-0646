import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { useAssistant } from '../../stores/useAssistant';
import { useNexiTour } from '../../stores/useNexiTour';
import { NexiPanel } from './NexiPanel';

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="loc">{`${location.pathname}${location.search}`}</span>;
}

function renderPanel() {
  return render(
    <MemoryRouter initialEntries={['/musee/2026']}>
      <NexiPanel />
      <LocationProbe />
    </MemoryRouter>,
  );
}

function typeAndSend(question: string) {
  const textarea = screen.getByLabelText('Votre question');
  fireEvent.change(textarea, { target: { value: question } });
  const form = screen.getByRole('button', { name: 'Envoyer' }).closest('form');
  if (!form) throw new Error('form not found');
  fireEvent.submit(form);
}

beforeEach(() => {
  window.sessionStorage.clear();
  useAssistant.setState({ open: true, skin: 'resilience', messages: [], typing: false, live: false });
  useNexiTour.setState({ active: false, comment: '', from: 2026, target: 2026, year: 2026 });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('NexiPanel', () => {
  it('renders a labelled dialog and focuses the visible textarea', () => {
    renderPanel();
    expect(screen.getByRole('dialog', { name: 'Nexi 3.0' })).toBeInTheDocument();
    const textarea = screen.getByLabelText('Votre question');
    expect(document.activeElement).toBe(textarea);
  });

  it('shows typing, then an answer with an action chip that starts the guided tour', () => {
    vi.useFakeTimers();
    renderPanel();
    typeAndSend('Que s’est-il passé en 2006 ?');

    expect(screen.getByText('Nexi écrit…')).toBeInTheDocument();
    expect(useAssistant.getState().typing).toBe(true);

    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(useAssistant.getState().typing).toBe(false);
    expect(screen.getByText(/En 2006/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Aller en 2006' }));
    expect(useNexiTour.getState()).toMatchObject({ active: true, target: 2006, year: 2026 });
    expect(useAssistant.getState().open).toBe(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape and restores the closed state', () => {
    renderPanel();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(useAssistant.getState().open).toBe(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the character counter after 400 characters', () => {
    renderPanel();
    fireEvent.change(screen.getByLabelText('Votre question'), { target: { value: 'a'.repeat(401) } });
    expect(screen.getByText('401/500')).toBeInTheDocument();
  });

  it('never leaves an unknown question without a way out', () => {
    vi.useFakeTimers();
    renderPanel();
    typeAndSend('quelle est la recette du gratin ?');
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText(/Je n’ai pas encore cette entrée/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voir le plan du musée' })).toBeInTheDocument();
  });

  it('keeps the conversation in sessionStorage and resets it', () => {
    vi.useFakeTimers();
    renderPanel();
    typeAndSend('bonjour');
    act(() => {
      vi.advanceTimersByTime(400);
    });
    const stored = window.sessionStorage.getItem('nexus0646:nexi-messages');
    expect(stored).toContain('bonjour');

    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser la conversation' }));
    expect(useAssistant.getState().messages).toHaveLength(0);
    expect(window.sessionStorage.getItem('nexus0646:nexi-messages')).toBeNull();
  });
});

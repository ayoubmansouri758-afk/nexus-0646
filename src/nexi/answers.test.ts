import { describe, expect, it } from 'vitest';
import { isSourceId } from '../data/sources';
import { buildAnswer } from './answers';
import { matchIntent } from './intents';
import { containsForbiddenTerm } from './skins';

const QUESTIONS = [
  'bonjour',
  'qui es-tu ?',
  'que peux-tu faire ?',
  'merci',
  'au revoir',
  'c’est quoi ce musée ?',
  'que s’est-il passé en 2006 ?',
  'parle-moi des années 2010',
  'combien de degrés en 2024 ?',
  'le climat en 2046',
  'le trou dans l’ozone',
  'le niveau de la mer',
  'le Casse-site ?',
  'c’est quoi GreenSkill ?',
  'c’est quoi l’IA qu’à demander ?',
  'aide-moi à me protéger',
  'la vidéo',
  'emmène-moi en 2046',
  'quelle est la recette du gratin ?',
];

describe('answers', () => {
  it.each(QUESTIONS)('answers « %s » with text and at least one action', (question) => {
    const answer = buildAnswer(matchIntent(question));
    expect(answer.text.length).toBeGreaterThan(10);
    expect(answer.actions.length).toBeGreaterThan(0);
    for (const action of answer.actions) {
      expect(action.label.length).toBeGreaterThan(0);
    }
  });

  it('every cited source is valid and uses https', () => {
    for (const question of QUESTIONS) {
      const answer = buildAnswer(matchIntent(question));
      if (answer.sourceId) expect(isSourceId(answer.sourceId)).toBe(true);
      if (answer.source) {
        expect(answer.source.label.length).toBeGreaterThan(0);
        expect(answer.source.url).toMatch(/^https:\/\//);
      }
    }
  });

  it('mentions the year and offers to go there', () => {
    const answer = buildAnswer(matchIntent('que s’est-il passé en 2017 ?'));
    expect(answer.text).toContain('2017');
    expect(answer.actions).toContainEqual({ kind: 'year', label: 'Aller en 2017', year: 2017 });
  });

  it('reports the 2024 temperature with its baseline and source', () => {
    const answer = buildAnswer(matchIntent('combien de degrés en 2024 ?'));
    expect(answer.text).toContain('1,28');
    expect(answer.text).toContain('1951–1980');
    expect(answer.sourceId).toBe('gistemp');
  });

  it('labels the post-2025 climate as a projection with a different baseline', () => {
    const answer = buildAnswer(matchIntent('le climat en 2046'));
    expect(answer.text).toMatch(/GIEC/);
    expect(answer.text).toContain('1850–1900');
    expect(answer.sourceId).toBe('ipccAr6');
  });

  it('never claims the ozone hole is healed', () => {
    const answer = buildAnswer(matchIntent('le trou dans l’ozone'));
    expect(answer.text).toContain('pas guéri');
  });

  it('explains the sea-level projection as a floor', () => {
    const answer = buildAnswer(matchIntent('le niveau de la mer'));
    expect(answer.text).toMatch(/plancher/);
    expect(answer.text).toMatch(/minimum/);
  });

  it('routes the Casse-site to its challenge page', () => {
    const answer = buildAnswer(matchIntent('le Casse-site ?'));
    expect(answer.actions).toContainEqual({ kind: 'route', label: 'Ouvrir Casse-site', to: '/defi/casse-site' });
  });

  it('introduces Nexi when asked who it is', () => {
    const answer = buildAnswer(matchIntent('Qui es-tu ?'));
    expect(answer.text).toContain('Nexi');
    expect(answer.text).toContain('archiviste');
    expect(answer.text).not.toContain('Je n’ai pas encore cette entrée');
  });

  it('explains the MCP challenge when asked about the IA', () => {
    const answer = buildAnswer(matchIntent('c’est quoi l’IA qu’à demander ?'));
    expect(answer.text).toContain('serveur MCP');
    expect(answer.actions).toContainEqual({ kind: 'route', label: 'Découvrir le défi IA', to: '/defi/ia' });
  });

  it('falls back with a useful menu, never a dead end', () => {
    const answer = buildAnswer(matchIntent('quelle est la recette du gratin ?'));
    expect(answer.text).toContain('Je n’ai pas encore cette entrée');
    expect(answer.actions[0]).toEqual({ kind: 'route', label: 'Voir le plan du musée', to: '/musee' });
  });

  it('keeps every answer free of imitated assistant names', () => {
    for (const question of QUESTIONS) {
      expect(containsForbiddenTerm(buildAnswer(matchIntent(question)).text)).toBe(false);
    }
  });
});

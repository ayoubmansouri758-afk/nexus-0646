import { describe, expect, it } from 'vitest';
import {
  extractChallenge,
  extractEra,
  extractYear,
  hasPhrase,
  matchIntent,
  normalize,
  type IntentId,
} from './intents';

const EXAMPLES: Array<[string, IntentId]> = [
  ['bonjour', 'greet'],
  ['Bonsoir Nexi', 'greet'],
  ['Qui es-tu ?', 'identity'],
  ['Que peux-tu faire ?', 'help'],
  ['Merci beaucoup', 'thanks'],
  ['Au revoir', 'bye'],
  ['c’est quoi ce musée ?', 'about'],
  ['que s’est-il passé en 2017 ?', 'year'],
  ['parle-moi des années 2000', 'era'],
  ['combien de degrés en 2024 ?', 'climate'],
  ['le trou dans l’ozone', 'ozone'],
  ['le niveau de la mer', 'sea'],
  ['le Casse-site ?', 'challenge'],
  ['c’est quoi GreenSkill ?', 'greenskill'],
  ['aide-moi à me protéger', 'cyber'],
  ['la vidéo', 'televora'],
  ['c’est quoi l’IA qu’à demander ?', 'ia'],
  ['emmène-moi en 2046', 'navigate'],
  ['take me to 2046', 'navigate'],
  ['bring me to year 2032', 'navigate'],
];

describe('intents', () => {
  it('normalises accents, punctuation and spacing', () => {
    expect(normalize('  ÉTÉ, 2024 !  ')).toBe('ete 2024');
    expect(normalize('l’ozone')).toBe('l ozone');
  });

  it.each(EXAMPLES)('matches %s as %s', (question, expected) => {
    expect(matchIntent(question).id).toBe(expected);
  });

  it('falls back to unknown instead of inventing an intent', () => {
    const match = matchIntent('quelle est la recette du gratin dauphinois ?');
    expect(match.id).toBe('unknown');
    expect(match.confidence).toBe(0);
  });

  it('extracts a year inside the museum range only', () => {
    expect(extractYear('en 2017')).toBe(2017);
    expect(extractYear('en 1999')).toBeUndefined();
    expect(extractYear('en 2050')).toBeUndefined();
    expect(extractYear('rien')).toBeUndefined();
  });

  it('extracts the era named in the sentence', () => {
    expect(extractEra('les annees 2000')).toBe('origines');
    expect(extractEra('la salle horizon')).toBe('horizon');
    expect(extractEra('bonjour')).toBeUndefined();
  });

  it('extracts the challenge named in the sentence', () => {
    expect(extractChallenge('le casse-site')).toBe('casse-site');
    expect(extractChallenge('green skill')).toBe('greenskill');
    expect(extractChallenge('cyber escape')).toBe('cyber-escape');
    expect(extractChallenge('bonjour')).toBeUndefined();
  });

  it('is deterministic', () => {
    const a = matchIntent('Le climat en 2024');
    const b = matchIntent('Le climat en 2024');
    expect(a).toEqual(b);
  });

  it('keeps the year on a climate question', () => {
    const match = matchIntent('le climat en 2046');
    expect(match.id).toBe('climate');
    expect(match.year).toBe(2046);
  });

  it('does not treat a bare navigation verb as navigation', () => {
    expect(matchIntent('emmène-moi').id).toBe('unknown');
  });

  it('hasPhrase respects word boundaries', () => {
    expect(hasPhrase('le climat', 'climat')).toBe(true);
    expect(hasPhrase('climatique', 'climat')).toBe(false);
  });
});

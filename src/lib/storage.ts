// Namespaced localStorage. Experience state only (preferences, cooldown, progress):
// never personal data. Quota and privacy-mode errors are swallowed on purpose.
export const STORAGE_NS = 'nexus0646:';

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(STORAGE_NS + key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      window.localStorage.setItem(STORAGE_NS + key, JSON.stringify(value));
    } catch {
      /* quota exceeded or storage disabled: the experience still works */
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(STORAGE_NS + key);
    } catch {
      /* ignore */
    }
  },
  clearAll(): void {
    try {
      const keys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_NS)) keys.push(k);
      }
      keys.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
  },
};

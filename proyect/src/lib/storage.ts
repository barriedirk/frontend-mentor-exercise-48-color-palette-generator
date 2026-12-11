/** Small versioned localStorage adapter for the session snapshot. */
export interface StateStore<T> {
  load(): T | null;
  save(value: T): void;
}

export function createLocalStore<T>(key: string, version: number): StateStore<T> {
  return {
    load() {
      if (typeof localStorage === "undefined") return null;
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as unknown;
        if (!parsed || typeof parsed !== "object") return null;
        const record = parsed as Record<string, unknown>;
        if (record.v !== version) return null;
        return (record.data as T) ?? null;
      } catch {
        return null;
      }
    },
    save(value) {
      if (typeof localStorage === "undefined") return;
      try {
        localStorage.setItem(key, JSON.stringify({ v: version, data: value }));
      } catch {
        // Ignore quota / availability errors.
      }
    },
  };
}

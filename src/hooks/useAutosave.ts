import { useEffect, useRef, useState } from 'react';
import type { Newsletter } from '../types/blocks';
import { useLocalStorage } from './useLocalStorage';

const AUTOSAVE_INTERVAL_MS = 60_000;

export function useAutosave(newsletter: Newsletter) {
  const { saveDraft } = useLocalStorage();
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const lastSerialized = useRef<string | null>(null);
  const pending = useRef<Newsletter>(newsletter);

  pending.current = newsletter;

  useEffect(() => {
    const id = window.setInterval(() => {
      const current = pending.current;
      const serialized = JSON.stringify({
        ...current,
        updatedAt: '',
      });
      if (serialized === lastSerialized.current) return;
      if (current.blocks.length === 0) return;
      saveDraft(current);
      lastSerialized.current = serialized;
      setLastSavedAt(new Date());
    }, AUTOSAVE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [saveDraft]);

  return { lastSavedAt };
}

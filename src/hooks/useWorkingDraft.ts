import { useEffect, useRef } from 'react';
import type { Newsletter } from '../types/blocks';
import { migrateNewsletter } from '../utils/migration';

const WORKING_DRAFT_KEY = 'axmed-working-draft';
const DEBOUNCE_MS = 500;

export function loadWorkingDraft(): Newsletter | null {
  try {
    const raw = localStorage.getItem(WORKING_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Newsletter;
    return migrateNewsletter(parsed);
  } catch {
    return null;
  }
}

export function clearWorkingDraft(): void {
  try {
    localStorage.removeItem(WORKING_DRAFT_KEY);
  } catch {
    // ignore quota / privacy errors
  }
}

export function useWorkingDraftPersistence(newsletter: Newsletter) {
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      try {
        localStorage.setItem(WORKING_DRAFT_KEY, JSON.stringify(newsletter));
      } catch {
        // ignore quota errors
      }
    }, DEBOUNCE_MS);
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, [newsletter]);
}

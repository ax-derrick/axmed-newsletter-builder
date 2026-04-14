import { useState, useEffect, useCallback } from 'react';
import type { Newsletter } from '../types/blocks';

const STORAGE_KEY = 'axmed-newsletter-drafts';

interface StoredDrafts {
  [id: string]: Newsletter;
}

export function useLocalStorage() {
  const [drafts, setDrafts] = useState<StoredDrafts>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Persist drafts to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch (error) {
      console.error('Failed to save drafts to localStorage:', error);
    }
  }, [drafts]);

  const saveDraft = useCallback((newsletter: Newsletter) => {
    setDrafts((prev) => ({
      ...prev,
      [newsletter.id]: {
        ...newsletter,
        updatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const deleteDraft = useCallback((id: string) => {
    setDrafts((prev) => {
      const newDrafts = { ...prev };
      delete newDrafts[id];
      return newDrafts;
    });
  }, []);

  const getDraft = useCallback((id: string): Newsletter | undefined => {
    return drafts[id];
  }, [drafts]);

  const getAllDrafts = useCallback((): Newsletter[] => {
    return Object.values(drafts).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [drafts]);

  return {
    drafts: getAllDrafts(),
    saveDraft,
    deleteDraft,
    getDraft,
  };
}

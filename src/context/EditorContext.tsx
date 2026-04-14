import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Newsletter, SectionId } from '../types/blocks';
import { defaultNewsletter } from '../types/blocks';

interface EditorContextType {
  newsletter: Newsletter;
  updateField: <K extends keyof Newsletter>(field: K, value: Newsletter[K]) => void;
  moveSection: (sectionId: SectionId, direction: 'up' | 'down') => void;
  setNewsletterName: (name: string) => void;
  clearAll: () => void;
  loadNewsletter: (newsletter: Newsletter) => void;
}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

const createEmptyNewsletter = (): Newsletter => ({
  ...defaultNewsletter,
  id: uuidv4(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export function EditorProvider({ children }: { children: ReactNode }) {
  const [newsletter, setNewsletter] = useState<Newsletter>(createEmptyNewsletter);

  const updateField = useCallback(<K extends keyof Newsletter>(field: K, value: Newsletter[K]) => {
    setNewsletter((prev) => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const moveSection = useCallback((sectionId: SectionId, direction: 'up' | 'down') => {
    setNewsletter((prev) => {
      const order = [...prev.sectionOrder];
      const index = order.indexOf(sectionId);
      if (index === -1) return prev;
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= order.length) return prev;
      [order[index], order[newIndex]] = [order[newIndex], order[index]];
      return { ...prev, sectionOrder: order, updatedAt: new Date().toISOString() };
    });
  }, []);

  const setNewsletterName = useCallback((name: string) => {
    updateField('name', name);
  }, [updateField]);

  const clearAll = useCallback(() => {
    setNewsletter(createEmptyNewsletter());
  }, []);

  const loadNewsletter = useCallback((loaded: Newsletter) => {
    setNewsletter(loaded);
  }, []);

  return (
    <EditorContext.Provider
      value={{
        newsletter,
        updateField,
        moveSection,
        setNewsletterName,
        clearAll,
        loadNewsletter,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (context === undefined) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
}

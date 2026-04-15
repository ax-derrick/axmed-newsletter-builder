import { useState, useEffect } from 'react';
import type { Newsletter } from '../types/blocks';

const KEY = 'axmed-newsletter-templates';

export interface CustomTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  newsletter: Newsletter;
  createdAt: string;
}

function load(): CustomTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(templates: CustomTemplate[]) {
  localStorage.setItem(KEY, JSON.stringify(templates));
}

export function useTemplateStorage() {
  const [templates, setTemplates] = useState<CustomTemplate[]>(() => load());

  useEffect(() => {
    save(templates);
  }, [templates]);

  return {
    templates,
    addTemplate: (t: CustomTemplate) => setTemplates((ts) => [...ts, t]),
    deleteTemplate: (id: string) => setTemplates((ts) => ts.filter((t) => t.id !== id)),
  };
}

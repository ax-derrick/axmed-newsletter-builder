import { useState, useEffect, useMemo } from 'react';
import { DEFAULT_VARIABLES, type VariableDefinition } from '../data/variableCatalog';

const KEY = 'axmed-custom-variables';

export function useVariableLibrary() {
  const [custom, setCustom] = useState<VariableDefinition[]>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(custom));
  }, [custom]);

  function addVariable(v: VariableDefinition) {
    setCustom((cs) => (cs.some((x) => x.key === v.key) ? cs : [...cs, v]));
  }
  function removeVariable(key: string) {
    setCustom((cs) => cs.filter((x) => x.key !== key));
  }

  const all = useMemo(() => {
    const defaultKeys = new Set(DEFAULT_VARIABLES.map((v) => v.key));
    const customFiltered = custom.filter((v) => !defaultKeys.has(v.key));
    return [...DEFAULT_VARIABLES, ...customFiltered];
  }, [custom]);

  return { all, defaults: DEFAULT_VARIABLES, custom, addVariable, removeVariable };
}

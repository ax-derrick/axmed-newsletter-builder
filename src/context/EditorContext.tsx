import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Block, BlockType, Newsletter } from '../types/blocks';
import type { BlockLocation } from '../hooks/useBlockTree';
import {
  findBlock,
  updateBlock as updateBlockInTree,
  deleteBlock as deleteBlockInTree,
  insertBlock as insertBlockInTree,
  moveBlock as moveBlockInTree,
} from '../hooks/useBlockTree';
import { createBlock, createNewsletter } from '../utils/blockFactory';
import {
  loadWorkingDraft,
  clearWorkingDraft,
  useWorkingDraftPersistence,
} from '../hooks/useWorkingDraft';

interface State {
  newsletter: Newsletter;
  selectedBlockId: string | null;
  history: Newsletter[];
  historyIndex: number;
}

type Action =
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_SUBJECT'; subject: string }
  | { type: 'SET_PREHEADER'; preheader: string }
  | { type: 'SET_SAMPLE_DATA'; sampleData: Record<string, unknown> }
  | { type: 'ADD_BLOCK'; block: Block; location: BlockLocation }
  | { type: 'UPDATE_BLOCK'; id: string; updates: Partial<Block> }
  | { type: 'DELETE_BLOCK'; id: string }
  | { type: 'MOVE_BLOCK'; id: string; destination: BlockLocation }
  | { type: 'DUPLICATE_BLOCK'; id: string }
  | { type: 'SELECT_BLOCK'; id: string | null }
  | { type: 'LOAD'; newsletter: Newsletter }
  | { type: 'CLEAR' }
  | { type: 'UNDO' }
  | { type: 'REDO' };

const HISTORY_CAP = 50;

function touch(n: Newsletter): Newsletter {
  return { ...n, updatedAt: new Date().toISOString(), isFresh: false };
}

function pushHistory(state: State, next: Newsletter): State {
  const trimmed = state.history.slice(0, state.historyIndex + 1);
  const withNew = [...trimmed, next];
  const capped = withNew.length > HISTORY_CAP ? withNew.slice(-HISTORY_CAP) : withNew;
  return {
    ...state,
    newsletter: next,
    history: capped,
    historyIndex: capped.length - 1,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_NAME':
      return pushHistory(state, touch({ ...state.newsletter, name: action.name }));
    case 'SET_SUBJECT':
      return pushHistory(state, touch({ ...state.newsletter, subject: action.subject }));
    case 'SET_PREHEADER':
      return pushHistory(state, touch({ ...state.newsletter, preheader: action.preheader }));
    case 'SET_SAMPLE_DATA':
      return pushHistory(state, touch({ ...state.newsletter, sampleData: action.sampleData }));
    case 'ADD_BLOCK': {
      const blocks = insertBlockInTree(state.newsletter.blocks, action.block, action.location);
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'UPDATE_BLOCK': {
      const blocks = updateBlockInTree(
        state.newsletter.blocks,
        action.id,
        (existing) => ({ ...existing, ...action.updates } as Block)
      );
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'DELETE_BLOCK': {
      const blocks = deleteBlockInTree(state.newsletter.blocks, action.id);
      return {
        ...pushHistory(state, touch({ ...state.newsletter, blocks })),
        selectedBlockId:
          state.selectedBlockId === action.id ? null : state.selectedBlockId,
      };
    }
    case 'MOVE_BLOCK': {
      const blocks = moveBlockInTree(
        state.newsletter.blocks,
        action.id,
        action.destination
      );
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'DUPLICATE_BLOCK': {
      const existing = findBlock(state.newsletter.blocks, action.id);
      if (!existing) return state;
      // shallow clone with new ids (columns' children keep original ids — edit later if needed)
      const clone: Block = JSON.parse(JSON.stringify(existing));
      clone.id = crypto.randomUUID();
      const blocks = insertBlockInTree(state.newsletter.blocks, clone, {
        parentId: null,
      });
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'SELECT_BLOCK':
      return { ...state, selectedBlockId: action.id };
    case 'LOAD':
      return {
        newsletter: action.newsletter,
        selectedBlockId: null,
        history: [action.newsletter],
        historyIndex: 0,
      };
    case 'CLEAR': {
      const fresh = createNewsletter();
      return {
        newsletter: fresh,
        selectedBlockId: null,
        history: [fresh],
        historyIndex: 0,
      };
    }
    case 'UNDO': {
      if (state.historyIndex <= 0) return state;
      const idx = state.historyIndex - 1;
      return { ...state, newsletter: state.history[idx], historyIndex: idx };
    }
    case 'REDO': {
      if (state.historyIndex >= state.history.length - 1) return state;
      const idx = state.historyIndex + 1;
      return { ...state, newsletter: state.history[idx], historyIndex: idx };
    }
  }
}

interface EditorContextValue {
  newsletter: Newsletter;
  selectedBlockId: string | null;
  selectedBlock: Block | null;
  canUndo: boolean;
  canRedo: boolean;
  setName: (name: string) => void;
  setSubject: (s: string) => void;
  setPreheader: (p: string) => void;
  setSampleData: (data: Record<string, unknown>) => void;
  addBlock: (type: BlockType, location?: BlockLocation) => void;
  addBlockInstance: (block: Block, location?: BlockLocation) => void;
  updateBlock: (id: string, updates: Partial<Block>) => void;
  deleteBlock: (id: string) => void;
  moveBlock: (id: string, destination: BlockLocation) => void;
  duplicateBlock: (id: string) => void;
  selectBlock: (id: string | null) => void;
  loadNewsletter: (n: Newsletter) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
}

const EditorContext = createContext<EditorContextValue | null>(null);

export function EditorProvider({
  children,
  initialNewsletter,
}: {
  children: ReactNode;
  initialNewsletter?: Newsletter;
}) {
  const initial = initialNewsletter ?? loadWorkingDraft() ?? createNewsletter();
  const [state, dispatch] = useReducer(reducer, {
    newsletter: initial,
    selectedBlockId: null,
    history: [initial],
    historyIndex: 0,
  });

  useWorkingDraftPersistence(state.newsletter);

  const selectedBlock = useMemo(
    () =>
      state.selectedBlockId ? findBlock(state.newsletter.blocks, state.selectedBlockId) : null,
    [state.newsletter.blocks, state.selectedBlockId]
  );

  const value: EditorContextValue = {
    newsletter: state.newsletter,
    selectedBlockId: state.selectedBlockId,
    selectedBlock,
    canUndo: state.historyIndex > 0,
    canRedo: state.historyIndex < state.history.length - 1,
    setName: useCallback((name: string) => dispatch({ type: 'SET_NAME', name }), []),
    setSubject: useCallback((subject: string) => dispatch({ type: 'SET_SUBJECT', subject }), []),
    setPreheader: useCallback(
      (preheader: string) => dispatch({ type: 'SET_PREHEADER', preheader }),
      []
    ),
    setSampleData: useCallback(
      (sampleData: Record<string, unknown>) =>
        dispatch({ type: 'SET_SAMPLE_DATA', sampleData }),
      []
    ),
    addBlock: useCallback(
      (type: BlockType, location: BlockLocation = { parentId: null }) =>
        dispatch({ type: 'ADD_BLOCK', block: createBlock(type), location }),
      []
    ),
    addBlockInstance: useCallback(
      (block: Block, location: BlockLocation = { parentId: null }) =>
        dispatch({ type: 'ADD_BLOCK', block, location }),
      []
    ),
    updateBlock: useCallback(
      (id: string, updates: Partial<Block>) =>
        dispatch({ type: 'UPDATE_BLOCK', id, updates }),
      []
    ),
    deleteBlock: useCallback((id: string) => dispatch({ type: 'DELETE_BLOCK', id }), []),
    moveBlock: useCallback(
      (id: string, destination: BlockLocation) =>
        dispatch({ type: 'MOVE_BLOCK', id, destination }),
      []
    ),
    duplicateBlock: useCallback(
      (id: string) => dispatch({ type: 'DUPLICATE_BLOCK', id }),
      []
    ),
    selectBlock: useCallback((id: string | null) => dispatch({ type: 'SELECT_BLOCK', id }), []),
    loadNewsletter: useCallback(
      (n: Newsletter) => dispatch({ type: 'LOAD', newsletter: n }),
      []
    ),
    clear: useCallback(() => {
      clearWorkingDraft();
      dispatch({ type: 'CLEAR' });
    }, []),
    undo: useCallback(() => dispatch({ type: 'UNDO' }), []),
    redo: useCallback(() => dispatch({ type: 'REDO' }), []),
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used inside EditorProvider');
  return ctx;
}

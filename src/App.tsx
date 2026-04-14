import { useState } from 'react';
import { Layout, message, Modal } from 'antd';
import { EditorProvider, useEditor } from './context/EditorContext';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Header } from './components/Layout';
import { NewsletterEditor } from './components/Editor';
import { EmailPreview } from './components/Preview';
import { ExportModal, LoadDraftsModal } from './components/Export';
import type { Newsletter } from './types/blocks';

function AppContent() {
  const { newsletter, clearAll, loadNewsletter } = useEditor();
  const { saveDraft } = useLocalStorage();
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [loadModalOpen, setLoadModalOpen] = useState(false);

  const hasContent = newsletter.headline || newsletter.body;

  const handleSave = () => {
    saveDraft(newsletter);
    message.success('Draft saved!');
  };

  const handleExport = () => {
    if (!hasContent) {
      message.warning('Add some content before exporting');
      return;
    }
    setExportModalOpen(true);
  };

  const handleNew = () => {
    if (hasContent) {
      Modal.confirm({
        title: 'Create new newsletter?',
        content: 'Any unsaved changes will be lost. Make sure to save your current work first.',
        okText: 'Create New',
        cancelText: 'Cancel',
        onOk: () => clearAll(),
      });
    } else {
      clearAll();
    }
  };

  const handleLoad = (loaded: Newsletter) => {
    if (hasContent) {
      Modal.confirm({
        title: 'Load draft?',
        content: 'Any unsaved changes to your current newsletter will be lost.',
        okText: 'Load Draft',
        cancelText: 'Cancel',
        onOk: () => loadNewsletter(loaded),
      });
    } else {
      loadNewsletter(loaded);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        onSave={handleSave}
        onExport={handleExport}
        onLoad={() => setLoadModalOpen(true)}
        onNew={handleNew}
      />
      <div className="editor-container">
        <NewsletterEditor />
        <EmailPreview />
      </div>
      <ExportModal open={exportModalOpen} onClose={() => setExportModalOpen(false)} />
      {loadModalOpen && (
        <LoadDraftsModal
          open
          onClose={() => setLoadModalOpen(false)}
          onLoad={handleLoad}
        />
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <EditorProvider>
      <AppContent />
    </EditorProvider>
  );
}

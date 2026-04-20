import { Layout, Typography, Space, Button, Modal, Drawer, message, Segmented, Menu } from 'antd';
import type { MenuProps } from 'antd';
import {
  SaveOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  FileAddOutlined,
  EyeOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  MobileOutlined,
  BookOutlined,
  UndoOutlined,
  RedoOutlined,
  DeleteOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { Suspense, lazy, useEffect, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useAutosave } from '../../hooks/useAutosave';
import type { Newsletter } from '../../types/blocks';

// Lazy-loaded — none of these are needed on initial page paint
const ExportModal = lazy(() => import('../Export/ExportModal'));
const LoadDraftsModal = lazy(() => import('../Export/LoadDraftsModal'));
const EmailPreview = lazy(() => import('../Preview/EmailPreview'));
const TemplatePickerModal = lazy(() =>
  import('../Templates').then((m) => ({ default: m.TemplatePickerModal })),
);
const SaveTemplateModal = lazy(() =>
  import('../Templates').then((m) => ({ default: m.SaveTemplateModal })),
);
const SampleDataPanel = lazy(() =>
  import('../Properties/SampleDataPanel').then((m) => ({ default: m.SampleDataPanel })),
);

const { Header: AntHeader } = Layout;
const { Title } = Typography;

function shortcutLabel(text: string, shortcut: string) {
  return `${text}   ${shortcut}`;
}

function formatRelativeTime(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Header() {
  const { newsletter, loadNewsletter, clear, undo, redo, canUndo, canRedo } = useEditor();
  const { saveDraft } = useLocalStorage();
  const [exportOpen, setExportOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewColorScheme, setPreviewColorScheme] = useState<'light' | 'dark'>('light');

  const { lastSavedAt } = useAutosave(newsletter);

  const hasContent = newsletter.blocks.length > 0;

  const handleSave = () => {
    saveDraft(newsletter);
    message.success('Draft saved!');
  };

  const handleNew = () => setTemplateOpen(true);

  const handleClearDraft = () => {
    Modal.confirm({
      title: 'Clear current draft?',
      content:
        'This wipes the auto-saved working draft and starts a fresh blank email. Saved drafts in "Load draft…" are not affected.',
      okText: 'Clear draft',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      onOk: () => {
        clear();
        message.success('Draft cleared');
      },
    });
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

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key.toLowerCase() !== 's' || e.shiftKey) return;
      const t = e.target;
      if (t instanceof HTMLElement) {
        const tag = t.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable) return;
      }
      e.preventDefault();
      handleSave();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newsletter]);

  const menuItems: MenuProps['items'] = [
    {
      key: 'file',
      label: 'File',
      children: [
        { key: 'new', icon: <FileAddOutlined />, label: 'New newsletter' },
        { key: 'load', icon: <FolderOpenOutlined />, label: 'Load draft…' },
        { key: 'save', icon: <SaveOutlined />, label: shortcutLabel('Save draft', '⌘S') },
        { type: 'divider' },
        { key: 'export', icon: <DownloadOutlined />, label: 'Export HTML…' },
        { type: 'divider' },
        { key: 'clear-draft', icon: <DeleteOutlined />, label: 'Clear draft…', danger: true },
      ],
    },
    {
      key: 'edit',
      label: 'Edit',
      children: [
        { key: 'undo', icon: <UndoOutlined />, label: shortcutLabel('Undo', '⌘Z'), disabled: !canUndo },
        { key: 'redo', icon: <RedoOutlined />, label: shortcutLabel('Redo', '⌘⇧Z'), disabled: !canRedo },
      ],
    },
    {
      key: 'templates',
      label: 'Templates',
      children: [
        { key: 'browse-templates', icon: <AppstoreOutlined />, label: 'Browse templates…' },
        { key: 'save-template', icon: <BookOutlined />, label: 'Save current as template…' },
      ],
    },
    {
      key: 'view',
      label: 'View',
      children: [
        { key: 'preview', icon: <EyeOutlined />, label: 'Preview' },
        { key: 'data', icon: <DatabaseOutlined />, label: 'Sample data…' },
      ],
    },
  ];

  const onMenuClick: MenuProps['onClick'] = ({ key }) => {
    switch (key) {
      case 'new': return handleNew();
      case 'load': return setLoadOpen(true);
      case 'save': return handleSave();
      case 'browse-templates': return setTemplateOpen(true);
      case 'save-template': return setSaveTemplateOpen(true);
      case 'export': return setExportOpen(true);
      case 'clear-draft': return handleClearDraft();
      case 'undo': return undo();
      case 'redo': return redo();
      case 'preview': return setPreviewOpen(true);
      case 'data': return setDataOpen(true);
    }
  };

  return (
    <>
      <AntHeader
        style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--color-border)',
          height: 'var(--header-height)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          gap: 16,
        }}
      >
        <Space align="center" size="middle">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              A
            </div>
            <Title level={4} style={{ margin: 0, color: 'var(--color-primary)' }}>
              Email Builder
            </Title>
          </div>
          <div style={{ width: 1, height: 24, background: 'var(--color-border)' }} />
          <Menu
            mode="horizontal"
            selectable={false}
            items={menuItems}
            onClick={onMenuClick}
            disabledOverflow
            style={{ border: 'none', minWidth: 360, background: 'transparent' }}
          />
        </Space>

        <Space>
          {lastSavedAt && (
            <span style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>
              Autosaved {formatRelativeTime(lastSavedAt)}
            </span>
          )}
          <Button icon={<EyeOutlined />} onClick={() => setPreviewOpen(true)}>
            Preview
          </Button>
          <Button type="primary" icon={<DownloadOutlined />} onClick={() => setExportOpen(true)}>
            Export
          </Button>
        </Space>
      </AntHeader>
      <Suspense fallback={null}>
        {exportOpen && <ExportModal open onClose={() => setExportOpen(false)} />}
        {previewOpen && (
          <Drawer
            open
            onClose={() => setPreviewOpen(false)}
            placement="bottom"
            title={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span>Preview</span>
                <Space size="middle">
                  <Segmented
                    value={previewViewport}
                    onChange={(v) => setPreviewViewport(v as 'desktop' | 'mobile')}
                    options={[
                      { value: 'desktop', label: 'Desktop', icon: <DesktopOutlined /> },
                      { value: 'mobile', label: 'Mobile', icon: <MobileOutlined /> },
                    ]}
                  />
                  <Segmented
                    value={previewColorScheme}
                    onChange={(v) => setPreviewColorScheme(v as 'light' | 'dark')}
                    options={[
                      { value: 'light', label: '☀️ Light' },
                      { value: 'dark', label: '🌙 Dark' },
                    ]}
                  />
                </Space>
              </div>
            }
            styles={{
              wrapper: { height: '80vh' },
              body: {
                padding: 24,
                background: '#eef1f5',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
              },
            }}
          >
            <EmailPreview viewport={previewViewport} colorScheme={previewColorScheme} />
          </Drawer>
        )}
        {loadOpen && (
          <LoadDraftsModal open onClose={() => setLoadOpen(false)} onLoad={handleLoad} />
        )}
        {templateOpen && (
          <TemplatePickerModal open onClose={() => setTemplateOpen(false)} />
        )}
        {saveTemplateOpen && (
          <SaveTemplateModal open onClose={() => setSaveTemplateOpen(false)} />
        )}
        {dataOpen && (
          <Drawer
            title="Sample Data (Preview)"
            open
            onClose={() => setDataOpen(false)}
            size={480}
          >
            <SampleDataPanel />
          </Drawer>
        )}
      </Suspense>
    </>
  );
}

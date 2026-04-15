import { Layout, Typography, Space, Button, Tooltip, Input, Modal, Drawer, message, Segmented, Alert, Menu } from 'antd';
import type { MenuProps } from 'antd';
import {
  SaveOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  FileAddOutlined,
  EditOutlined,
  CheckOutlined,
  EyeOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  MobileOutlined,
  SendOutlined,
  BookOutlined,
  UndoOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import ExportModal from '../Export/ExportModal';
import LoadDraftsModal from '../Export/LoadDraftsModal';
import EmailPreview from '../Preview/EmailPreview';
import { TemplatePickerModal, SaveTemplateModal } from '../Templates';
import { SampleDataPanel } from '../Properties/SampleDataPanel';
import type { Newsletter } from '../../types/blocks';

const { Header: AntHeader } = Layout;
const { Title } = Typography;

function shortcutLabel(text: string, shortcut: string) {
  return (
    <span style={{ display: 'inline-flex', justifyContent: 'space-between', width: '100%', gap: 32 }}>
      <span>{text}</span>
      <span style={{ color: '#999', fontSize: 12 }}>{shortcut}</span>
    </span>
  );
}

export default function Header() {
  const { newsletter, setName, loadNewsletter, undo, redo, canUndo, canRedo } = useEditor();
  const { saveDraft } = useLocalStorage();
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(newsletter.name);
  const [exportOpen, setExportOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [sendTestOpen, setSendTestOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');

  const hasContent = newsletter.blocks.length > 0;

  const handleEditName = () => {
    setTempName(newsletter.name);
    setIsEditing(true);
  };

  const handleSaveName = () => {
    if (tempName.trim()) setName(tempName.trim());
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSaveName();
    else if (e.key === 'Escape') setIsEditing(false);
  };

  const handleSave = () => {
    saveDraft(newsletter);
    message.success('Draft saved!');
  };

  const handleNew = () => setTemplateOpen(true);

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
      if (mod && e.key.toLowerCase() === 's' && !e.shiftKey) {
        e.preventDefault();
        handleSave();
      }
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
        { key: 'save-template', icon: <BookOutlined />, label: 'Save as template…' },
        { type: 'divider' },
        { key: 'export', icon: <DownloadOutlined />, label: 'Export HTML…' },
        { key: 'send-test', icon: <SendOutlined />, label: 'Send test email… (beta)' },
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
      case 'save-template': return setSaveTemplateOpen(true);
      case 'export': return setExportOpen(true);
      case 'send-test': return setSendTestOpen(true);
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
              Newsletter Builder
            </Title>
          </div>
          <div style={{ width: 1, height: 24, background: 'var(--color-border)' }} />
          <Menu
            mode="horizontal"
            selectable={false}
            items={menuItems}
            onClick={onMenuClick}
            style={{ border: 'none', minWidth: 240, background: 'transparent' }}
          />
        </Space>

        <Space>
          {isEditing ? (
            <Space.Compact>
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleSaveName}
                autoFocus
                style={{ width: 200 }}
              />
              <Button icon={<CheckOutlined />} onClick={handleSaveName} type="primary" />
            </Space.Compact>
          ) : (
            <Space size={4}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                {newsletter.name}
              </span>
              <Tooltip title="Rename">
                <Button type="text" size="small" icon={<EditOutlined />} onClick={handleEditName} />
              </Tooltip>
            </Space>
          )}
          <Button type="primary" icon={<DownloadOutlined />} onClick={() => setExportOpen(true)}>
            Export
          </Button>
        </Space>
      </AntHeader>
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
      <Modal
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        width={previewViewport === 'mobile' ? 480 : 720}
        footer={null}
        title={
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingRight: 24,
            }}
          >
            <span>Preview</span>
            <Segmented
              value={previewViewport}
              onChange={(v) => setPreviewViewport(v as 'desktop' | 'mobile')}
              options={[
                { value: 'desktop', label: 'Desktop', icon: <DesktopOutlined /> },
                { value: 'mobile', label: 'Mobile', icon: <MobileOutlined /> },
              ]}
            />
          </div>
        }
      >
        <EmailPreview viewport={previewViewport} />
      </Modal>
      <Modal
        open={sendTestOpen}
        onCancel={() => setSendTestOpen(false)}
        title="Send a test email"
        okText="Send test"
        onOk={() => {
          message.info('Test send integration coming soon — this is a placeholder.');
          setSendTestOpen(false);
          setTestEmail('');
        }}
      >
        <Alert
          type="info"
          showIcon
          message="Coming soon"
          description="Integration with HubSpot and SendGrid APIs to send a real test email is planned for a future release. For now, use Preview to check rendering, or Export HTML and send manually."
          style={{ marginBottom: 16 }}
        />
        <div style={{ marginBottom: 6, fontSize: 13 }}>Recipient email (when available):</div>
        <Input
          placeholder="you@example.com"
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          disabled
        />
        <div style={{ marginTop: 12, fontSize: 12, color: '#999' }}>
          Will use the current sample data as the dynamic payload.
        </div>
      </Modal>
      {loadOpen && (
        <LoadDraftsModal open onClose={() => setLoadOpen(false)} onLoad={handleLoad} />
      )}
      <TemplatePickerModal open={templateOpen} onClose={() => setTemplateOpen(false)} />
      <SaveTemplateModal
        open={saveTemplateOpen}
        onClose={() => setSaveTemplateOpen(false)}
      />
      <Drawer
        title="Sample Data (Preview)"
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        size={480}
      >
        <SampleDataPanel />
      </Drawer>
    </>
  );
}

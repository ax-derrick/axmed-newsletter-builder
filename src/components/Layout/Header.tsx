import { Layout, Typography, Space, Button, Tooltip, Input, Modal, Drawer, message, Segmented, Alert } from 'antd';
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
} from '@ant-design/icons';
import { useState } from 'react';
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

export default function Header() {
  const { newsletter, setName, loadNewsletter } = useEditor();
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
    if (tempName.trim()) {
      setName(tempName.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleSave = () => {
    saveDraft(newsletter);
    message.success('Draft saved!');
  };

  const handleNew = () => {
    setTemplateOpen(true);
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
            <Space>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                {newsletter.name}
              </span>
              <Tooltip title="Edit name">
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={handleEditName}
                />
              </Tooltip>
            </Space>
          )}
        </Space>

        <Space>
          <Tooltip title="New newsletter">
            <Button icon={<FileAddOutlined />} onClick={handleNew}>
              New
            </Button>
          </Tooltip>
          <Tooltip title="Load draft">
            <Button icon={<FolderOpenOutlined />} onClick={() => setLoadOpen(true)}>
              Load
            </Button>
          </Tooltip>
          <Tooltip title="Save draft">
            <Button icon={<SaveOutlined />} onClick={handleSave}>
              Save
            </Button>
          </Tooltip>
          <Tooltip title="Save as Template">
            <Button onClick={() => setSaveTemplateOpen(true)}>Save as Template</Button>
          </Tooltip>
          <Tooltip title="Preview">
            <Button icon={<EyeOutlined />} onClick={() => setPreviewOpen(true)}>
              Preview
            </Button>
          </Tooltip>
          <Tooltip title="Sample data">
            <Button icon={<DatabaseOutlined />} onClick={() => setDataOpen(true)}>
              Data
            </Button>
          </Tooltip>
          <Tooltip title="Send test email">
            <Button icon={<SendOutlined />} onClick={() => setSendTestOpen(true)}>
              Send test
            </Button>
          </Tooltip>
          <Button type="primary" icon={<DownloadOutlined />} onClick={() => setExportOpen(true)}>
            Export HTML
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
        width={480}
      >
        <SampleDataPanel />
      </Drawer>
    </>
  );
}

import { Layout, Typography, Space, Button, Tooltip, Input } from 'antd';
import {
  SaveOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  FileAddOutlined,
  EditOutlined,
  CheckOutlined,
} from '@ant-design/icons';
import { useState } from 'react';
import { useEditor } from '../../context/EditorContext';

const { Header: AntHeader } = Layout;
const { Title } = Typography;

interface HeaderProps {
  onSave: () => void;
  onExport: () => void;
  onLoad: () => void;
  onNew: () => void;
}

export default function Header({ onSave, onExport, onLoad, onNew }: HeaderProps) {
  const { newsletter, setNewsletterName } = useEditor();
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(newsletter.name);

  const handleEditName = () => {
    setTempName(newsletter.name);
    setIsEditing(true);
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      setNewsletterName(tempName.trim());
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

  return (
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
          <Button icon={<FileAddOutlined />} onClick={onNew}>
            New
          </Button>
        </Tooltip>
        <Tooltip title="Load draft">
          <Button icon={<FolderOpenOutlined />} onClick={onLoad}>
            Load
          </Button>
        </Tooltip>
        <Tooltip title="Save draft">
          <Button icon={<SaveOutlined />} onClick={onSave}>
            Save
          </Button>
        </Tooltip>
        <Button type="primary" icon={<DownloadOutlined />} onClick={onExport}>
          Export HTML
        </Button>
      </Space>
    </AntHeader>
  );
}

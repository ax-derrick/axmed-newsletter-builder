import { Modal, Button, Space, Input, Typography, message } from 'antd';
import { CopyOutlined, DownloadOutlined, CheckOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ExportModal({ open, onClose }: ExportModalProps) {
  const { newsletter } = useEditor();
  const [copied, setCopied] = useState(false);

  const htmlContent = generateEmailHtml(newsletter);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlContent);
      setCopied(true);
      message.success('HTML copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      message.error('Failed to copy. Please try again.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${newsletter.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message.success('HTML file downloaded!');
  };

  return (
    <Modal
      title="Export Newsletter"
      open={open}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Paragraph type="secondary">
          Your newsletter is ready! Copy the HTML code or download it as a file to use in
          HubSpot, Mailchimp, or any other email platform.
        </Paragraph>

        <div
          style={{
            background: 'var(--color-bg-secondary)',
            padding: 16,
            borderRadius: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <Text strong>HTML Code</Text>
            <Space>
              <Button
                icon={copied ? <CheckOutlined /> : <CopyOutlined />}
                onClick={handleCopy}
                type={copied ? 'primary' : 'default'}
              >
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </Button>
              <Button icon={<DownloadOutlined />} onClick={handleDownload} type="primary">
                Download .html
              </Button>
            </Space>
          </div>
          <TextArea
            value={htmlContent}
            readOnly
            rows={15}
            style={{
              fontFamily: 'monospace',
              fontSize: 12,
              background: '#1e1e1e',
              color: '#d4d4d4',
            }}
          />
        </div>

        <Paragraph type="secondary" style={{ fontSize: 12 }}>
          <strong>Tip:</strong> This HTML is optimized for email clients. Simply paste it into
          your email platform's HTML editor.
        </Paragraph>
      </Space>
    </Modal>
  );
}

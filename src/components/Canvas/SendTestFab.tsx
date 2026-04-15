import { useState } from 'react';
import { Button, Modal, Input, Alert, Tooltip, message } from 'antd';
import { SendOutlined } from '@ant-design/icons';

export function SendTestFab() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');

  return (
    <>
      <Tooltip title="Send a test email to yourself" placement="left">
        <Button
          type="primary"
          icon={<SendOutlined />}
          className="send-test-fab"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
        >
          Send test
        </Button>
      </Tooltip>
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        title="Send a test email"
        okText="Send test"
        onOk={() => {
          message.info('Test send integration coming soon — this is a placeholder.');
          setOpen(false);
          setEmail('');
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled
        />
        <div style={{ marginTop: 12, fontSize: 12, color: '#999' }}>
          Will use the current sample data as the dynamic payload.
        </div>
      </Modal>
    </>
  );
}

import { Modal, List, Button, Empty, Typography, Space, Popconfirm } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import type { Newsletter } from '../../types/blocks';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const { Text } = Typography;

interface LoadDraftsModalProps {
  open: boolean;
  onClose: () => void;
  onLoad: (newsletter: Newsletter) => void;
}

export default function LoadDraftsModal({ open, onClose, onLoad }: LoadDraftsModalProps) {
  const { drafts, deleteDraft } = useLocalStorage();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <Modal
      title="Load Draft"
      open={open}
      onCancel={onClose}
      footer={null}
      width={500}
    >
      {drafts.length === 0 ? (
        <Empty
          description="No saved drafts"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Text type="secondary">
            Save your current work to access it later
          </Text>
        </Empty>
      ) : (
        <List
          dataSource={drafts}
          renderItem={(draft) => (
            <List.Item
              actions={[
                <Button
                  key="load"
                  type="primary"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => {
                    onLoad(draft);
                    onClose();
                  }}
                >
                  Load
                </Button>,
                <Popconfirm
                  key="delete"
                  title="Delete this draft?"
                  description="This action cannot be undone."
                  onConfirm={() => deleteDraft(draft.id)}
                  okText="Delete"
                  cancelText="Cancel"
                  okButtonProps={{ danger: true }}
                >
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                  />
                </Popconfirm>,
              ]}
            >
              <List.Item.Meta
                title={draft.name}
                description={
                  <Space orientation="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {draft.blocks.length} block{draft.blocks.length === 1 ? '' : 's'}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Last edited: {formatDate(draft.updatedAt)}
                    </Text>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Modal>
  );
}

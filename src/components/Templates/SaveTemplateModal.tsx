import { Modal, Form, Input, Select, Button, message } from 'antd';
import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useEditor } from '../../context/EditorContext';
import { useTemplateStorage } from '../../hooks/useTemplateStorage';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SaveTemplateModal({ open, onClose }: Props) {
  const { newsletter } = useEditor();
  const { addTemplate } = useTemplateStorage();
  const [name, setName] = useState(newsletter.name);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Custom');

  function submit() {
    addTemplate({
      id: uuid(),
      name,
      description,
      category,
      newsletter: { ...newsletter, id: uuid(), name },
      createdAt: new Date().toISOString(),
    });
    message.success('Template saved');
    onClose();
  }

  return (
    <Modal open={open} onCancel={onClose} title="Save as Template" footer={null} width={480}>
      <Form layout="vertical" onFinish={submit}>
        <Form.Item label="Name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Form.Item>
        <Form.Item label="Description">
          <Input.TextArea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </Form.Item>
        <Form.Item label="Category">
          <Select
            value={category}
            onChange={setCategory}
            options={[
              { value: 'Custom', label: 'Custom' },
              { value: 'Product Update', label: 'Product Update' },
              { value: 'Newsletter', label: 'Newsletter' },
              { value: 'Transactional', label: 'Transactional' },
              { value: 'Announcement', label: 'Announcement' },
            ]}
          />
        </Form.Item>
        <Button type="primary" htmlType="submit" disabled={!name.trim()}>
          Save
        </Button>
      </Form>
    </Modal>
  );
}

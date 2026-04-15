import { Modal, Card, Tag, Row, Col } from 'antd';
import { STARTER_TEMPLATES, type StarterTemplate } from '../../data/starterTemplates';
import { useEditor } from '../../context/EditorContext';

interface Props { open: boolean; onClose: () => void; }

export function TemplatePickerModal({ open, onClose }: Props) {
  const { loadNewsletter } = useEditor();

  function pick(tpl: StarterTemplate) {
    loadNewsletter(tpl.build());
    onClose();
  }

  return (
    <Modal open={open} onCancel={onClose} title="Start a new email" footer={null} width={720}>
      <Row gutter={[12, 12]}>
        {STARTER_TEMPLATES.map((tpl) => (
          <Col span={12} key={tpl.id}>
            <Card hoverable onClick={() => pick(tpl)} style={{ height: '100%' }}>
              <Card.Meta
                title={<><span>{tpl.name}</span>{' '}<Tag>{tpl.category}</Tag></>}
                description={tpl.description}
              />
            </Card>
          </Col>
        ))}
      </Row>
    </Modal>
  );
}

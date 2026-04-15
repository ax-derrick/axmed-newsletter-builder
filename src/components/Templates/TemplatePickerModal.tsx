import { Modal, Card, Tag, Row, Col, Tabs } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { STARTER_TEMPLATES, type StarterTemplate } from '../../data/starterTemplates';
import { useEditor } from '../../context/EditorContext';
import { useTemplateStorage } from '../../hooks/useTemplateStorage';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function TemplatePickerModal({ open, onClose }: Props) {
  const { loadNewsletter } = useEditor();
  const { templates: customTemplates, deleteTemplate } = useTemplateStorage();

  function pickStarter(tpl: StarterTemplate) {
    loadNewsletter(tpl.build());
    onClose();
  }

  return (
    <Modal open={open} onCancel={onClose} title="Start a new email" footer={null} width={720}>
      <Tabs
        items={[
          {
            key: 'starters',
            label: 'Starters',
            children: (
              <Row gutter={[12, 12]}>
                {STARTER_TEMPLATES.map((tpl) => (
                  <Col span={12} key={tpl.id}>
                    <Card hoverable onClick={() => pickStarter(tpl)} style={{ height: '100%' }}>
                      <Card.Meta
                        title={
                          <>
                            <span>{tpl.name}</span> <Tag>{tpl.category}</Tag>
                          </>
                        }
                        description={tpl.description}
                      />
                    </Card>
                  </Col>
                ))}
              </Row>
            ),
          },
          {
            key: 'custom',
            label: `Your templates (${customTemplates.length})`,
            children:
              customTemplates.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#999' }}>
                  No custom templates yet. Use "Save as Template" in the header.
                </p>
              ) : (
                <Row gutter={[12, 12]}>
                  {customTemplates.map((t) => (
                    <Col span={12} key={t.id}>
                      <Card
                        hoverable
                        onClick={() => {
                          loadNewsletter(t.newsletter);
                          onClose();
                        }}
                        actions={[
                          <DeleteOutlined
                            key="del"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTemplate(t.id);
                            }}
                          />,
                        ]}
                      >
                        <Card.Meta
                          title={
                            <>
                              <span>{t.name}</span> <Tag>{t.category}</Tag>
                            </>
                          }
                          description={t.description || 'Custom template'}
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              ),
          },
        ]}
      />
    </Modal>
  );
}

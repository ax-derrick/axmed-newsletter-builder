import { useMemo } from 'react';
import { Modal, Card, Tag, Row, Col, Tabs } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { STARTER_TEMPLATES, type StarterTemplate } from '../../data/starterTemplates';
import { useEditor } from '../../context/EditorContext';
import { useTemplateStorage } from '../../hooks/useTemplateStorage';
import { TemplateThumbnail } from './TemplateThumbnail';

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

  // Build starter template newsletters once per modal open so thumbnails stay
  // stable across re-renders instead of rebuilding (and regenerating UUIDs)
  // each time a tab switches.
  const starterBuilds = useMemo(
    () => (open ? STARTER_TEMPLATES.map((tpl) => ({ tpl, newsletter: tpl.build() })) : []),
    [open]
  );

  return (
    <Modal open={open} onCancel={onClose} title="Start a new email" footer={null} width={720}>
      <Tabs
        items={[
          {
            key: 'starters',
            label: 'Starters',
            children: (
              <Row gutter={[12, 12]}>
                {starterBuilds.map(({ tpl, newsletter }) => (
                  <Col span={12} key={tpl.id}>
                    <Card
                      hoverable
                      onClick={() => pickStarter(tpl)}
                      cover={<TemplateThumbnail newsletter={newsletter} />}
                      style={{ height: '100%' }}
                    >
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
                        cover={<TemplateThumbnail newsletter={t.newsletter} />}
                        style={{ height: '100%' }}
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

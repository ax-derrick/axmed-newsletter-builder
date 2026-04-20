import { useMemo, useState, useEffect } from 'react';
import { Modal, Card, Tag, Row, Col, Tabs, Pagination } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { STARTER_TEMPLATES, type StarterTemplate } from '../../data/starterTemplates';
import { useEditor } from '../../context/EditorContext';
import { useTemplateStorage } from '../../hooks/useTemplateStorage';
import { TemplateThumbnail } from './TemplateThumbnail';

interface Props {
  open: boolean;
  onClose: () => void;
}

const PAGE_SIZE = 6; // 3 columns × 2 rows

export function TemplatePickerModal({ open, onClose }: Props) {
  const { loadNewsletter } = useEditor();
  const { templates: customTemplates, deleteTemplate } = useTemplateStorage();
  const [starterPage, setStarterPage] = useState(1);
  const [customPage, setCustomPage] = useState(1);

  useEffect(() => {
    if (open) {
      setStarterPage(1);
      setCustomPage(1);
    }
  }, [open]);

  function pickStarter(tpl: StarterTemplate) {
    loadNewsletter(tpl.build());
    onClose();
  }

  const starterBuilds = useMemo(
    () => (open ? STARTER_TEMPLATES.map((tpl) => ({ tpl, newsletter: tpl.build() })) : []),
    [open]
  );

  const starterSlice = starterBuilds.slice((starterPage - 1) * PAGE_SIZE, starterPage * PAGE_SIZE);
  const customSlice = customTemplates.slice((customPage - 1) * PAGE_SIZE, customPage * PAGE_SIZE);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Start a new email"
      footer={null}
      width={1080}
      styles={{
        body: { maxHeight: '70vh', overflowY: 'auto', padding: 0 },
        header: {
          position: 'sticky',
          top: 0,
          zIndex: 2,
          background: '#fff',
          borderBottom: '1px solid var(--color-border)',
          marginBottom: 0,
          padding: '16px 24px',
        },
      }}
    >
      <Tabs
        tabBarStyle={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          background: '#fff',
          padding: '0 24px',
          margin: 0,
          borderBottom: '1px solid var(--color-border)',
        }}
        items={[
          {
            key: 'starters',
            label: `Starters (${starterBuilds.length})`,
            children: (
              <div style={{ padding: 24 }}>
                <Row gutter={[16, 16]}>
                  {starterSlice.map(({ tpl, newsletter }) => (
                    <Col span={8} key={tpl.id}>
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
                {starterBuilds.length > PAGE_SIZE && (
                  <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
                    <Pagination
                      current={starterPage}
                      onChange={setStarterPage}
                      total={starterBuilds.length}
                      pageSize={PAGE_SIZE}
                      showSizeChanger={false}
                    />
                  </div>
                )}
              </div>
            ),
          },
          {
            key: 'custom',
            label: `Your templates (${customTemplates.length})`,
            children:
              customTemplates.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#999', padding: 48 }}>
                  No custom templates yet. Use "Save as Template" in the header.
                </p>
              ) : (
                <div style={{ padding: 24 }}>
                  <Row gutter={[16, 16]}>
                    {customSlice.map((t) => (
                      <Col span={8} key={t.id}>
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
                  {customTemplates.length > PAGE_SIZE && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
                      <Pagination
                        current={customPage}
                        onChange={setCustomPage}
                        total={customTemplates.length}
                        pageSize={PAGE_SIZE}
                        showSizeChanger={false}
                      />
                    </div>
                  )}
                </div>
              ),
          },
        ]}
      />
    </Modal>
  );
}

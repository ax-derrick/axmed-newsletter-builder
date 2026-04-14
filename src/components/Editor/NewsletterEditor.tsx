import { Input, Collapse, Typography, Button, Tooltip } from 'antd';
import {
  EyeInvisibleOutlined,
  UserOutlined,
  UpOutlined,
  DownOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useEditor } from '../../context/EditorContext';
import BodyEditor from './BodyEditor';
import type { SectionId } from '../../types/blocks';

const { Text } = Typography;

export default function NewsletterEditor() {
  const { newsletter, updateField, moveSection } = useEditor();
  const { sectionOrder } = newsletter;

  const renderMoveButtons = (sectionId: SectionId) => {
    const index = sectionOrder.indexOf(sectionId);
    const isFirst = index === 0;
    const isLast = index === sectionOrder.length - 1;

    return (
      <span className="section-move-buttons" onClick={(e) => e.stopPropagation()}>
        <Tooltip title="Move up">
          <Button
            type="text"
            size="small"
            icon={<UpOutlined />}
            disabled={isFirst}
            onClick={() => moveSection(sectionId, 'up')}
            className="move-btn"
          />
        </Tooltip>
        <Tooltip title="Move down">
          <Button
            type="text"
            size="small"
            icon={<DownOutlined />}
            disabled={isLast}
            onClick={() => moveSection(sectionId, 'down')}
            className="move-btn"
          />
        </Tooltip>
      </span>
    );
  };

  const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
    body: () => (
      <div key="body" className="reorderable-section">
        <div className="section-header">
          <span className="collapse-label">
            <FileTextOutlined />
            <span>Email body</span>
          </span>
          {renderMoveButtons('body')}
        </div>
        <div className="greeting-hint">
          <Text type="secondary" style={{ fontSize: 13 }}>
            Hi {'{{ contact.firstname }}'},
          </Text>
        </div>
        <BodyEditor />
      </div>
    ),

    signoff: () => (
      <div key="signoff" className="reorderable-section">
        <Collapse
          ghost
          size="small"
          defaultActiveKey={['signoff']}
          items={[
            {
              key: 'signoff',
              label: (
                <span className="collapse-label-row">
                  <span className="collapse-label">
                    <UserOutlined />
                    <span>Sign-off</span>
                    {newsletter.signOffName && (
                      <Text type="secondary" ellipsis style={{ fontSize: 12, maxWidth: 200 }}>
                        — {newsletter.signOffName}
                      </Text>
                    )}
                  </span>
                  {renderMoveButtons('signoff')}
                </span>
              ),
              children: (
                <div className="signoff-fields">
                  <Input
                    placeholder="Name (e.g. Axmed team)"
                    value={newsletter.signOffName}
                    onChange={(e) => updateField('signOffName', e.target.value)}
                    variant="borderless"
                    className="compact-input"
                  />
                  <Input
                    placeholder="Title (optional, e.g. Head of Growth)"
                    value={newsletter.signOffTitle}
                    onChange={(e) => updateField('signOffTitle', e.target.value)}
                    variant="borderless"
                    className="compact-input"
                  />
                </div>
              ),
            },
          ]}
          className="section-collapse"
        />
      </div>
    ),
  };

  return (
    <div className="editor-panel">
      <div className="newsletter-editor">
        {/* Preheader — always at the top, meta field */}
        <Collapse
          ghost
          size="small"
          items={[
            {
              key: 'preheader',
              label: (
                <span className="collapse-label">
                  <EyeInvisibleOutlined />
                  <span>Preheader text</span>
                  {newsletter.preheader && (
                    <Text type="secondary" ellipsis style={{ fontSize: 12, maxWidth: 200 }}>
                      — {newsletter.preheader}
                    </Text>
                  )}
                </span>
              ),
              children: (
                <div className="field-compact">
                  <Input.TextArea
                    placeholder="Preview text shown in inbox (keep under 100 characters)"
                    value={newsletter.preheader}
                    onChange={(e) => updateField('preheader', e.target.value)}
                    maxLength={100}
                    showCount
                    autoSize={{ minRows: 1, maxRows: 2 }}
                    variant="borderless"
                    className="compact-input"
                  />
                </div>
              ),
            },
          ]}
          className="preheader-collapse"
        />

        {/* Headline — always after preheader */}
        <div className="headline-field">
          <Input
            placeholder="Email headline..."
            value={newsletter.headline}
            onChange={(e) => updateField('headline', e.target.value)}
            variant="borderless"
            className="headline-input"
          />
        </div>

        {/* Reorderable sections */}
        {sectionOrder.map((sectionId) => sectionRenderers[sectionId]())}
      </div>
    </div>
  );
}

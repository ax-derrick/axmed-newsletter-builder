import { Tabs } from 'antd';
import { useEditor } from '../../context/EditorContext';
import { NewsletterProps } from './NewsletterProps';
import { TextProps } from './TextProps';
import { ImageProps } from './ImageProps';
import { ButtonProps } from './ButtonProps';
import { DividerProps } from './DividerProps';
import { SpacerProps } from './SpacerProps';
import { ColumnsProps } from './ColumnsProps';
import { HeaderProps } from './HeaderProps';
import { FooterProps } from './FooterProps';
import { ConditionalProps } from './ConditionalProps';
import { SmartTableProps } from './SmartTableProps';
import { RepeaterProps } from './RepeaterProps';
import { HtmlProps } from './HtmlProps';
import { VideoProps } from './VideoProps';
import { UnresolvedVariables } from './UnresolvedVariables';
import { AccessibilityPanel } from './AccessibilityPanel';
import { StyleFields } from './StyleFields';

export function PropertiesPanel() {
  const { selectedBlock } = useEditor();

  return (
    <div className="properties-panel">
      <div className="properties-panel__header">
        {selectedBlock ? `Block: ${selectedBlock.type}` : 'Email settings'}
      </div>
      <div className="properties-panel__body">
        {!selectedBlock && (
          <Tabs
            defaultActiveKey="email"
            items={[
              { key: 'email', label: 'Email', children: <NewsletterProps /> },
              { key: 'vars', label: 'Variables', children: <UnresolvedVariables /> },
              { key: 'a11y', label: 'A11y', children: <AccessibilityPanel /> },
            ]}
            tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          />
        )}
        {selectedBlock?.type === 'text' && <TextProps block={selectedBlock} />}
        {selectedBlock?.type === 'image' && <ImageProps block={selectedBlock} />}
        {selectedBlock?.type === 'button' && <ButtonProps block={selectedBlock} />}
        {selectedBlock?.type === 'divider' && <DividerProps block={selectedBlock} />}
        {selectedBlock?.type === 'spacer' && <SpacerProps block={selectedBlock} />}
        {selectedBlock?.type === 'columns' && <ColumnsProps block={selectedBlock} />}
        {selectedBlock?.type === 'header' && <HeaderProps block={selectedBlock} />}
        {selectedBlock?.type === 'footer' && <FooterProps block={selectedBlock} />}
        {selectedBlock?.type === 'conditional' && <ConditionalProps block={selectedBlock} />}
        {selectedBlock?.type === 'smart-table' && <SmartTableProps block={selectedBlock} />}
        {selectedBlock?.type === 'repeater' && <RepeaterProps block={selectedBlock} />}
        {selectedBlock?.type === 'html' && <HtmlProps block={selectedBlock} />}
        {selectedBlock?.type === 'video' && <VideoProps block={selectedBlock} />}
        {selectedBlock && <StyleFields block={selectedBlock} />}
      </div>
    </div>
  );
}

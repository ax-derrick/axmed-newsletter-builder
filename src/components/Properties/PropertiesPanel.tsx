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

export function PropertiesPanel() {
  const { selectedBlock } = useEditor();

  return (
    <div className="properties-panel">
      <div className="properties-panel__header">
        {selectedBlock ? `Block: ${selectedBlock.type}` : 'Email settings'}
      </div>
      <div className="properties-panel__body">
        {!selectedBlock && <NewsletterProps />}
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
      </div>
    </div>
  );
}

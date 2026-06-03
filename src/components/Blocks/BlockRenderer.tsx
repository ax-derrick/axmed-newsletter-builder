import type { Block } from '../../types/blocks';
import { TextBlockEditor } from './TextBlockEditor';
import { ImageBlockEditor } from './ImageBlockEditor';
import { ButtonBlockEditor } from './ButtonBlockEditor';
import { DividerBlockEditor } from './DividerBlockEditor';
import { SpacerBlockEditor } from './SpacerBlockEditor';
import { ColumnsBlockEditor } from './ColumnsBlockEditor';
import { HeaderBlockEditor } from './HeaderBlockEditor';
import { FooterBlockEditor } from './FooterBlockEditor';
import { ConditionalBlockEditor } from './ConditionalBlockEditor';
import { SmartTableBlockEditor } from './SmartTableBlockEditor';
import { RepeaterBlockEditor } from './RepeaterBlockEditor';
import { HtmlBlockEditor } from './HtmlBlockEditor';
import { VideoBlockEditor } from './VideoBlockEditor';

export function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return <TextBlockEditor block={block} />;
    case 'image':
      return <ImageBlockEditor block={block} />;
    case 'button':
      return <ButtonBlockEditor block={block} />;
    case 'divider':
      return <DividerBlockEditor block={block} />;
    case 'spacer':
      return <SpacerBlockEditor block={block} />;
    case 'columns':
      return <ColumnsBlockEditor block={block} />;
    case 'header':
      return <HeaderBlockEditor block={block} />;
    case 'footer':
      return <FooterBlockEditor block={block} />;
    case 'conditional':
      return <ConditionalBlockEditor block={block} />;
    case 'smart-table':
      return <SmartTableBlockEditor block={block} />;
    case 'repeater':
      return <RepeaterBlockEditor block={block} />;
    case 'html':
      return <HtmlBlockEditor block={block} />;
    case 'video':
      return <VideoBlockEditor block={block} />;
  }
}

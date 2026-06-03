import type { Block } from '../../types/blocks';
import type { TemplateSyntax } from './variablePills';
import { renderText } from './textRenderer';
import { renderImage } from './imageRenderer';
import { renderButton } from './buttonRenderer';
import { renderDivider } from './dividerRenderer';
import { renderSpacer } from './spacerRenderer';
import { renderHeader } from './headerRenderer';
import { renderFooter } from './footerRenderer';
import { renderColumns } from './columnsRenderer';
import { renderConditional } from './conditionalRenderer';
import { renderSmartTable } from './smartTableRenderer';
import { renderRepeater } from './repeaterRenderer';
import { renderHtml } from './htmlRenderer';
import { renderVideo } from './videoRenderer';

export interface RenderContext {
  mode: 'email' | 'preview';
  syntax: TemplateSyntax;
  sampleData: Record<string, unknown>;
  depth: number;
}

export function renderBlock(block: Block, ctx: RenderContext): string {
  switch (block.type) {
    case 'text':    return renderText(block, ctx);
    case 'image':   return renderImage(block);
    case 'button':  return renderButton(block);
    case 'divider': return renderDivider(block);
    case 'spacer':  return renderSpacer(block);
    case 'header':  return renderHeader(block);
    case 'footer':  return renderFooter(block, ctx);
    case 'columns': return renderColumns(block, ctx);
    case 'conditional': return renderConditional(block, ctx);
    case 'smart-table': return renderSmartTable(block, ctx);
    case 'repeater': return renderRepeater(block, ctx);
    case 'video': return renderVideo(block);
    case 'html': return renderHtml(block);
  }
}

export function renderBlocks(blocks: Block[], ctx: RenderContext): string {
  return blocks.map((b) => renderBlock(b, ctx)).join('\n');
}

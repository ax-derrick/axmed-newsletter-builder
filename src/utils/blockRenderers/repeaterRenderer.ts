import type { RepeaterBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { renderBlocks } from './index';

function resolvePath(path: string, data: Record<string, unknown>): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, data);
}

export function renderRepeater(block: RepeaterBlock, ctx: RenderContext): string {
  if (ctx.mode === 'preview') {
    const items = resolvePath(block.dataSource, ctx.sampleData);
    const arr = Array.isArray(items) ? items : [{}];
    return arr
      .map((item) => {
        const childCtx: RenderContext = {
          ...ctx,
          sampleData: { ...ctx.sampleData, [block.itemAlias]: item },
        };
        return renderBlocks(block.children, childCtx);
      })
      .join('\n');
  }

  const inner = renderBlocks(block.children, ctx);

  if (ctx.syntax === 'mailchimp') {
    return `<!-- MAILCHIMP: Repeater (${block.dataSource}) rendered as single static iteration -->\n${inner}\n<!-- /MAILCHIMP REPEATER -->`;
  }

  if (ctx.syntax === 'hubl') {
    return `{% for ${block.itemAlias} in ${block.dataSource} %}\n${inner}\n{% endfor %}`;
  }

  const source = block.dataSource.split('.').pop() ?? block.dataSource;
  return `{{#each ${source}}}\n${inner}\n{{/each}}`;
}

import type { ConditionalBlock, Condition } from '../../types/blocks';
import { renderBlocks, type RenderContext } from './index';
import { evalCondition } from './evalCondition';
import { toMailchimpMergeTag } from './variablePills';

function hublCondition(c: Condition): string {
  const v = c.variable;
  const val = (c.value ?? '').replace(/"/g, '\\"');
  switch (c.operator) {
    case 'equals':     return `${v} == "${val}"`;
    case 'not_equals': return `${v} != "${val}"`;
    case 'contains':   return `"${val}" in ${v}`;
    case 'exists':     return v;
    case 'not_exists': return `not ${v}`;
  }
}

function handlebarsCondition(c: Condition): string {
  const last = c.variable.split('.').pop() ?? c.variable;
  const val = (c.value ?? '').replace(/"/g, '\\"');
  switch (c.operator) {
    case 'equals':     return `(eq ${last} "${val}")`;
    case 'not_equals': return `(not (eq ${last} "${val}"))`;
    case 'contains':   return `(includes ${last} "${val}")`;
    case 'exists':     return last;
    case 'not_exists': return `(not ${last})`;
  }
}

export function renderConditional(block: ConditionalBlock, ctx: RenderContext): string {
  if (ctx.mode === 'preview') {
    for (const branch of block.branches) {
      if (evalCondition(branch.condition, ctx.sampleData)) {
        return renderBlocks(branch.blocks, ctx);
      }
    }
    return renderBlocks(block.elseBlocks, ctx);
  }

  if (ctx.syntax === 'mailchimp') {
    const parts: string[] = [];
    block.branches.forEach((branch, i) => {
      const tag = toMailchimpMergeTag(branch.condition.variable);
      const op = branch.condition.operator;
      if (op === 'not_exists') {
        parts.push(i === 0 ? `*|IFNOT:${tag}|*` : `<!-- MAILCHIMP: additional branch ignored -->`);
      } else if (op === 'exists') {
        parts.push(i === 0 ? `*|IF:${tag}|*` : `<!-- MAILCHIMP: additional branch ignored -->`);
      } else {
        // equals/not_equals/contains — MailChimp doesn't support these; render with comment
        parts.push(i === 0
          ? `<!-- MAILCHIMP: operator "${op}" not supported; showing branch content statically -->`
          : `<!-- MAILCHIMP: additional branch ignored -->`);
      }
      parts.push(renderBlocks(branch.blocks, ctx));
    });
    if (block.elseBlocks.length > 0) {
      parts.push('*|ELSE:|*');
      parts.push(renderBlocks(block.elseBlocks, ctx));
    }
    parts.push('*|END:IF|*');
    return parts.join('\n');
  }

  const fmt = ctx.syntax === 'hubl' ? hublCondition : handlebarsCondition;
  const parts: string[] = [];

  block.branches.forEach((branch, i) => {
    if (ctx.syntax === 'hubl') {
      parts.push(i === 0 ? `{% if ${fmt(branch.condition)} %}` : `{% elif ${fmt(branch.condition)} %}`);
    } else {
      parts.push(i === 0
        ? `{{#if ${fmt(branch.condition)}}}`
        : `{{else if ${fmt(branch.condition)}}}`);
    }
    parts.push(renderBlocks(branch.blocks, ctx));
  });

  if (block.elseBlocks.length > 0) {
    parts.push(ctx.syntax === 'hubl' ? '{% else %}' : '{{else}}');
    parts.push(renderBlocks(block.elseBlocks, ctx));
  }

  parts.push(ctx.syntax === 'hubl' ? '{% endif %}' : '{{/if}}');
  return parts.join('\n');
}

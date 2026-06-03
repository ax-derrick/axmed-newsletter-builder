import juice from 'juice';
import { toHubSpotTokens } from './blockRenderers/variablePills';

function inlineAndStrip(html: string): string {
  const inlined = juice(html);
  return stripDocWrappers(inlined);
}

export function stripDocWrappers(html: string): string {
  let out = html;
  out = out.replace(/<!DOCTYPE[^>]*>/i, '');
  out = out.replace(/<html[^>]*>/i, '');
  out = out.replace(/<\/html>/i, '');
  out = out.replace(/<head[\s\S]*?<\/head>/i, '');
  out = out.replace(/<body[^>]*>/i, '');
  out = out.replace(/<\/body>/i, '');
  out = out.replace(/<style[\s\S]*?<\/style>/gi, '');
  out = out.replace(/<link[^>]*>/gi, '');
  out = out.replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, '');
  return out.trim();
}

export function toHubSpot(html: string): string {
  const fragment = inlineAndStrip(html);
  return toHubSpotTokens(fragment);
}

export function toSendGrid(html: string): string {
  return inlineAndStrip(html);
}

export function toMailChimp(html: string): string {
  return inlineAndStrip(html);
}

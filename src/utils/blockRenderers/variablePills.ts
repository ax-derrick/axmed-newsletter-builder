export type TemplateSyntax = 'hubl' | 'handlebars';

const PILL_REGEX =
  /<span([^>]*)data-variable="([^"]+)"([^>]*)class="variable-pill"([^>]*)>([\s\S]*?)<\/span>/g;

function extractAttr(attrs: string, name: string): string | null {
  const m = new RegExp(`${name}="([^"]*)"`).exec(attrs);
  return m ? m[1] : null;
}

/**
 * Replace variable pill spans in TipTap HTML with template syntax for the chosen platform.
 */
export function serializeVariablesInHtml(html: string, syntax: TemplateSyntax): string {
  return html.replace(
    PILL_REGEX,
    (_match, pre: string, key: string, mid: string, post: string, _body: string) => {
      const allAttrs = `${pre}${mid}${post}`;
      const defaultValue = extractAttr(allAttrs, 'data-default');
      if (syntax === 'hubl') {
        return defaultValue
          ? `{{ ${key} | default:"${defaultValue}" }}`
          : `{{ ${key} }}`;
      }
      // handlebars: use the last segment (e.g. contact.firstname → firstname)
      const lastSeg = key.split('.').pop() ?? key;
      return `{{${lastSeg}}}`;
    }
  );
}

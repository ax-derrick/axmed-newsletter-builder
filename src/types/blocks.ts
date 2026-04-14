// Newsletter data model — simplified for document-style editor
// The email template constants (header, footer, styles) are baked into the HTML generator.
// Only dynamic content is stored here.
// CTA buttons are embedded within the body HTML via a custom TipTap node.

export type SectionId = 'body' | 'signoff';

export interface Newsletter {
  id: string;
  name: string;
  preheader: string;
  headline: string;
  body: string; // HTML content from TipTap rich text editor (includes CTA nodes)
  signOffName: string;
  signOffTitle: string;
  sectionOrder: SectionId[];
  createdAt: string;
  updatedAt: string;
}

export const defaultNewsletter: Omit<Newsletter, 'id' | 'createdAt' | 'updatedAt'> = {
  name: 'Untitled Newsletter',
  preheader: '',
  headline: '',
  body: '',
  signOffName: 'Axmed team',
  signOffTitle: '',
  sectionOrder: ['body', 'signoff'],
};

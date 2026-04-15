// Discriminated union of block types for the email template builder.
// Container blocks hold Block[] children recursively.

export type BlockType =
  | 'text'
  | 'image'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'header'
  | 'footer'
  | 'columns';

export type Alignment = 'left' | 'center' | 'right';

export interface BlockStyle {
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  backgroundColor?: string;
  borderRadius?: number;
}

export interface BaseBlock {
  id: string;
  type: BlockType;
  style?: BlockStyle;
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string; // TipTap HTML (may contain variable pill spans)
  align: Alignment;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  src: string;
  alt: string;
  width: number; // percentage (1–100)
  align: Alignment;
  linkUrl?: string;
}

export interface ButtonBlock extends BaseBlock {
  type: 'button';
  text: string;
  url: string;
  bgColor: string;
  textColor: string;
  borderRadius: number;
  align: Alignment;
}

export interface DividerBlock extends BaseBlock {
  type: 'divider';
  color: string;
  thickness: number; // px
}

export interface SpacerBlock extends BaseBlock {
  type: 'spacer';
  height: number; // px
}

export interface HeaderBlock extends BaseBlock {
  type: 'header';
  logoUrl: string;
  logoWidth: number; // px
  logoAlt: string;
}

export interface FooterSocialLink {
  platform: 'linkedin' | 'x' | 'instagram';
  url: string;
  iconUrl: string;
}

export interface FooterBlock extends BaseBlock {
  type: 'footer';
  companyName: string;
  address: string;
  unsubscribeUrl: string;
  socialLinks: FooterSocialLink[];
}

export interface Column {
  id: string;
  width: number; // percentage of total, columns sum to 100
  children: Block[];
}

export interface ColumnsBlock extends BaseBlock {
  type: 'columns';
  columns: Column[]; // length 2 or 3
  gap: number; // px
}

export type Block =
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | HeaderBlock
  | FooterBlock
  | ColumnsBlock;

export interface Newsletter {
  id: string;
  name: string;
  preheader: string;
  blocks: Block[];
  sampleData: Record<string, unknown>;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export const NEWSLETTER_VERSION = 1;

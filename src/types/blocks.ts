// Discriminated union of block types for the email template builder.
// Container blocks hold Block[] children recursively.

export type BlockType =
  | 'text'
  | 'image'
  | 'video'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'header'
  | 'footer'
  | 'columns'
  | 'conditional'
  | 'smart-table'
  | 'repeater'
  | 'html';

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
  /** Optional maximum height in px. Tall images clip to this height. */
  maxHeight?: number;
  /** How the image fills the container when maxHeight is set. Defaults to 'cover'. */
  fit?: 'cover' | 'contain';
}

export interface VideoBlock extends BaseBlock {
  type: 'video';
  src: string;           // YouTube URL, SharePoint URL, or raw <iframe> embed code
  title?: string;        // optional label shown in email card and as iframe title
  thumbnailUrl?: string; // optional custom thumbnail override
  align: Alignment;
  width: number;         // percentage (10–100)
  height: number;        // px — iframe height in canvas, thumbnail crop height in email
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
  align: Alignment;
  /** Optional "View in browser" link rendered as a pill strip above the logo. */
  browserViewUrl?: string;
  browserViewLabel?: string;
}

export interface FooterSocialLink {
  platform: 'linkedin' | 'x' | 'instagram' | 'youtube';
  url: string;
  iconUrl: string;
}

export interface FooterBlock extends BaseBlock {
  type: 'footer';
  companyName: string;
  address: string;
  unsubscribeUrl: string;
  socialLinks: FooterSocialLink[];
  logoUrl: string;
  logoWidth: number; // px
  copyright: string;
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

export type ConditionOperator = 'equals' | 'not_equals' | 'contains' | 'exists' | 'not_exists';

export interface Condition {
  variable: string;   // e.g. "contact.product_type"
  operator: ConditionOperator;
  value?: string;     // comparison value (omitted for exists / not_exists)
}

export interface ConditionalBranch {
  id: string;
  condition: Condition;
  blocks: Block[];
}

export interface ConditionalBlock extends BaseBlock {
  type: 'conditional';
  branches: ConditionalBranch[]; // IF + ELSE IF*
  elseBlocks: Block[];           // ELSE
}

export interface SmartTableColumn {
  id: string;
  header: string;
  variable: string;    // e.g. "item.name" — resolved against the loop item
  width?: number;      // percentage; optional
}

export interface SmartTableBlock extends BaseBlock {
  type: 'smart-table';
  dataSource: string;  // e.g. "contact.products" — array variable
  itemAlias: string;   // e.g. "item" — used inside column.variable
  columns: SmartTableColumn[];
  headerBg: string;
  headerText: string;
}

export interface RepeaterBlock extends BaseBlock {
  type: 'repeater';
  dataSource: string;  // e.g. "digest.organisations"
  itemAlias: string;   // e.g. "org"
  children: Block[];
}

export interface HtmlBlock extends BaseBlock {
  type: 'html';
  content: string; // Raw email HTML, rendered as-is in canvas/preview/export
  label?: string;  // Optional user-friendly label shown as a small tag on the canvas block
}

export type Block =
  | TextBlock
  | ImageBlock
  | VideoBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | HeaderBlock
  | FooterBlock
  | ColumnsBlock
  | ConditionalBlock
  | SmartTableBlock
  | RepeaterBlock
  | HtmlBlock;

export interface Newsletter {
  id: string;
  name: string;
  subject: string;
  preheader: string;
  blocks: Block[];
  sampleData: Record<string, unknown>;
  version: number;
  createdAt: string;
  updatedAt: string;
  /** True for a newly-created newsletter that the user hasn't touched yet.
   *  Cleared by any edit action. When true, the canvas shows the EmptyCanvas
   *  start screen instead of the block list. */
  isFresh?: boolean;
}

export const NEWSLETTER_VERSION = 1;

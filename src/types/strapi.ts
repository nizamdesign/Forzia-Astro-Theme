/** Types for the Strapi 5 REST API responses used by the theme. */

export interface StrapiImageFormat {
  url: string;
  width: number;
  height: number;
  mime?: string;
}

export interface StrapiMedia {
  id: number;
  documentId: string;
  name: string;
  alternativeText: string | null;
  caption: string | null;
  url: string;
  width: number | null;
  height: number | null;
  mime: string;
  formats: Partial<Record<'thumbnail' | 'small' | 'medium' | 'large', StrapiImageFormat>> | null;
}

/** Strapi "Blocks" rich text nodes. */
export interface TextNode {
  type: 'text';
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}
export interface LinkNode {
  type: 'link';
  url: string;
  children: TextNode[];
}
export type InlineNode = TextNode | LinkNode;
export interface ListItemNode {
  type: 'list-item';
  children: InlineNode[];
}
export type BlockNode =
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: 'list'; format: 'ordered' | 'unordered'; children: (ListItemNode | BlockNode)[] }
  | { type: 'quote'; children: InlineNode[] }
  | { type: 'code'; children: TextNode[] }
  | { type: 'image'; image: Pick<StrapiMedia, 'url' | 'alternativeText' | 'width' | 'height'>; children: TextNode[] };

interface Document {
  id: number;
  documentId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface Service extends Document {
  title: string;
  slug: string;
  summary: string;
  icon: StrapiMedia | null;
  thumbnail: StrapiMedia | null;
  banner: StrapiMedia | null;
  content: BlockNode[] | null;
}

export interface BlogPost extends Document {
  title: string;
  slug: string;
  summary: string | null;
  thumbnail: StrapiMedia | null;
  banner: StrapiMedia | null;
  authorName: string;
  publishDate: string;
  readingTime: string | null;
  content: BlockNode[] | null;
}

export interface StrapiListResponse<T> {
  data: T[];
  meta: { pagination: { page: number; pageSize: number; pageCount: number; total: number } };
}

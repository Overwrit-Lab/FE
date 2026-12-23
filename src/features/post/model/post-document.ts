/** 저장하는 글의 형식. 블록 속성을 바꾸면 버전을 올리고 BE의 블록 정의도 바꾼다. */
export const SCHEMA_VERSION = 1;

export type Metric = { name: string; before: string; after: string };

export const EVIDENCE_RESULTS = [
  "",
  "reproduced",
  "partial",
  "failed",
] as const;

export type EvidenceCardProps = {
  environment: string;
  repositoryUrl: string;
  errorLog: string;
  metrics: Metric[];
  result: (typeof EVIDENCE_RESULTS)[number];
  note: string;
};

export type PaperCardProps = {
  title: string;
  authors: string;
  url: string;
  license: string;
};

export type TextStyles = {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
};
export type StyledText = { type: "text"; text: string; styles: TextStyles };
export type Inline =
  | StyledText
  | { type: "link"; href: string; content: StyledText[] }
  | { type: "math"; content: string };

type Aligned = { textAlignment?: "left" | "center" | "right" | "justify" };

export type TableCell = {
  content: Inline[];
  props: Aligned & { colspan?: number; rowspan?: number };
};

type BlockOf<Type extends string, Props, Content = undefined> = {
  id: string;
  type: Type;
  props: Props;
  content?: Content;
  children: PostBlock[];
};

export type PostBlock =
  | BlockOf<"heading", Aligned & { level: number }, Inline[]>
  | BlockOf<"paragraph", Aligned, Inline[]>
  | BlockOf<"bulletListItem", Aligned, Inline[]>
  | BlockOf<"numberedListItem", Aligned & { start?: number }, Inline[]>
  | BlockOf<"quote", object, Inline[]>
  | BlockOf<"codeBlock", { language: string }, StyledText[]>
  | BlockOf<"image", Aligned & { url: string; name: string; caption: string }>
  | BlockOf<
      "table",
      object,
      { headerRows?: number; rows: { cells: TableCell[] }[] }
    >
  | BlockOf<"mathBlock", object, StyledText[]>
  | BlockOf<"paperCard", PaperCardProps>
  | BlockOf<"evidenceCard", EvidenceCardProps>;

export type PostDocument = {
  schemaVersion: typeof SCHEMA_VERSION;
  blocks: PostBlock[];
};

/** 에디터가 다루는 블록. 속성에 문자열, 숫자, 참거짓만 담을 수 있다. */
export type EditorBlock = {
  type: string;
  props: object;
  children: EditorBlock[];
};

export function parseMetrics(json: string): Metric[] {
  return JSON.parse(json) as Metric[];
}

export function toPostDocument(blocks: EditorBlock[]): PostDocument {
  const convert = (block: EditorBlock): EditorBlock => ({
    ...block,
    props:
      block.type === "evidenceCard" && "metrics" in block.props
        ? { ...block.props, metrics: parseMetrics(String(block.props.metrics)) }
        : block.props,
    children: block.children.map(convert),
  });
  return {
    schemaVersion: SCHEMA_VERSION,
    blocks: blocks.map(convert) as PostBlock[],
  };
}

export function toEditorBlocks(document: PostDocument): EditorBlock[] {
  const convert = (block: PostBlock): EditorBlock => ({
    ...block,
    props:
      block.type === "evidenceCard"
        ? { ...block.props, metrics: JSON.stringify(block.props.metrics) }
        : block.props,
    children: block.children.map(convert),
  });
  return document.blocks.map(convert);
}

export function parsePostDocument(json: string): PostDocument {
  const document = JSON.parse(json) as PostDocument;
  if (document.schemaVersion !== SCHEMA_VERSION) {
    throw new Error(`지원하지 않는 schemaVersion: ${document.schemaVersion}`);
  }
  return document;
}

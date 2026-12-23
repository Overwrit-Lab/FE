import {
  BlockNoteSchema,
  createHeadingBlockSpec,
  defaultBlockSpecs,
  defaultStyleSpecs,
} from "@blocknote/core";
import {
  createReactInlineMathSpec,
  createReactMathBlockSpec,
} from "@blocknote/math-block";
import { createReactBlockSpec } from "@blocknote/react";
import { EVIDENCE_RESULTS, parseMetrics } from "../../model/post-document";
import { EvidenceCard } from "../EvidenceCard";
import { PaperCard } from "../PaperCard";
import { EvidenceCardForm, PaperCardForm } from "./CardForms";

const text = { default: "" };

const createPaperCard = createReactBlockSpec(
  {
    type: "paperCard",
    propSchema: { title: text, authors: text, url: text, license: text },
    content: "none",
  },
  {
    render: ({ block, editor }) => (
      <PaperCardForm
        value={block.props}
        onChange={(props) => editor.updateBlock(block.id, { props })}
      />
    ),
    toExternalHTML: ({ block }) => <PaperCard {...block.props} />,
  },
);

const createEvidenceCard = createReactBlockSpec(
  {
    type: "evidenceCard",
    propSchema: {
      environment: text,
      repositoryUrl: text,
      errorLog: text,
      // 블록 속성에는 배열을 담을 수 없어 JSON 문자열로 둔다. 저장할 때 배열로 바꾼다.
      metrics: { default: "[]" },
      result: { default: "", values: EVIDENCE_RESULTS },
      note: text,
    },
    content: "none",
  },
  {
    render: ({ block, editor }) => (
      <EvidenceCardForm
        value={{ ...block.props, metrics: parseMetrics(block.props.metrics) }}
        onChange={({ metrics, ...props }) =>
          editor.updateBlock(block.id, {
            props: {
              ...props,
              ...(metrics && { metrics: JSON.stringify(metrics) }),
            },
          })
        }
      />
    ),
    toExternalHTML: ({ block }) => (
      <EvidenceCard
        {...block.props}
        metrics={parseMetrics(block.props.metrics)}
      />
    ),
  },
);

// 기획서의 블록 11종. 링크는 본문 안의 요소다. 색은 테마가 정하므로 넣지 않는다.
const { paragraph, bulletListItem, numberedListItem, image, quote } =
  defaultBlockSpecs;
const { bold, italic, underline, strike, code } = defaultStyleSpecs;

export const postEditorSchema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph,
    heading: createHeadingBlockSpec({ allowToggleHeadings: false }),
    bulletListItem,
    numberedListItem,
    image,
    quote,
    codeBlock: defaultBlockSpecs.codeBlock,
    table: defaultBlockSpecs.table,
    mathBlock: createReactMathBlockSpec(),
    paperCard: createPaperCard(),
    evidenceCard: createEvidenceCard(),
  },
  styleSpecs: { bold, italic, underline, strike, code },
}).extend({ inlineContentSpecs: { math: createReactInlineMathSpec() } });

export type PostEditorInstance = typeof postEditorSchema.BlockNoteEditor;

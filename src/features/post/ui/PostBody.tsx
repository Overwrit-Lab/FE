import katex from "katex";
import "katex/dist/katex.min.css";
import { createElement, Fragment, type ReactNode } from "react";
import type {
  Inline,
  PostBlock,
  PostDocument,
  StyledText,
  TableCell,
} from "../model/post-document";
import { safeUrl } from "../model/safe-url";
import { EvidenceCard } from "./EvidenceCard";
import { PaperCard } from "./PaperCard";

/** 공개 글 본문. 서버에서 그리며 에디터 코드를 쓰지 않는다. */
export function PostBody({ document }: { document: PostDocument }) {
  return (
    <div className="post-body">
      <Blocks blocks={document.blocks} />
    </div>
  );
}

const LIST_TAGS = { bulletListItem: "ul", numberedListItem: "ol" } as const;

function Blocks({ blocks }: { blocks: PostBlock[] }) {
  const output: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const first = blocks[i];
    if (first.type !== "bulletListItem" && first.type !== "numberedListItem") {
      output.push(
        <Fragment key={first.id}>
          <BlockContent block={first} />
          {first.children.length > 0 && (
            <div className="post-nested">
              <Blocks blocks={first.children} />
            </div>
          )}
        </Fragment>,
      );
      continue;
    }
    // 이어지는 같은 종류의 항목을 목록 하나로 묶는다.
    const items = [first];
    for (let next = blocks[i + 1]; next?.type === first.type;) {
      items.push(next as typeof first);
      next = blocks[++i + 1];
    }
    const start =
      first.type === "numberedListItem" ? first.props.start : undefined;
    output.push(
      createElement(
        LIST_TAGS[first.type],
        { key: first.id, start },
        items.map((item) => (
          <li key={item.id} style={alignment(item.props)}>
            <Inlines content={item.content} />
            <Blocks blocks={item.children} />
          </li>
        )),
      ),
    );
  }
  return output;
}

function BlockContent({ block }: { block: PostBlock }) {
  switch (block.type) {
    case "heading":
      // h1은 글 제목이 쓴다.
      return createElement(
        `h${Math.min(block.props.level + 1, 6)}`,
        { style: alignment(block.props) },
        <Inlines content={block.content} />,
      );
    case "paragraph":
      return (
        <p style={alignment(block.props)}>
          <Inlines content={block.content} />
        </p>
      );
    case "quote":
      return (
        <blockquote>
          <Inlines content={block.content} />
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre>
          <code data-language={block.props.language}>
            {plainText(block.content)}
          </code>
        </pre>
      );
    case "image": {
      const src = safeUrl(block.props.url);
      if (!src) return null;
      return (
        <figure style={alignment(block.props)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 외부 주소라 크기와 도메인을 미리 알 수 없다 */}
          <img src={src} alt={block.props.name} loading="lazy" />
          {block.props.caption && (
            <figcaption>{block.props.caption}</figcaption>
          )}
        </figure>
      );
    }
    case "table":
      return <Table content={block.content} />;
    case "mathBlock":
      return <Formula latex={plainText(block.content)} displayMode />;
    case "paperCard":
      return <PaperCard {...block.props} />;
    case "evidenceCard":
      return <EvidenceCard {...block.props} />;
    default:
      return null;
  }
}

function Table({
  content,
}: Pick<Extract<PostBlock, { type: "table" }>, "content">) {
  return (
    <table>
      <tbody>
        {content?.rows.map((row, y) => (
          <tr key={y}>
            {row.cells.map((cell, x) =>
              createElement(
                y < (content.headerRows ?? 0) ? "th" : "td",
                {
                  key: x,
                  colSpan: cell.props.colspan,
                  rowSpan: cell.props.rowspan,
                  style: alignment(cell.props),
                },
                <Inlines content={cell.content} />,
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Inlines({ content = [] }: { content?: Inline[] }) {
  return content.map((inline, i) => {
    if (inline.type === "math") {
      return <Formula key={i} latex={inline.content} />;
    }
    if (inline.type === "text") return <Styled key={i} text={inline} />;

    const href = safeUrl(inline.href);
    const text = inline.content.map((part, j) => (
      <Styled key={j} text={part} />
    ));
    return href ? (
      <a key={i} href={href} rel="nofollow ugc noopener">
        {text}
      </a>
    ) : (
      <Fragment key={i}>{text}</Fragment>
    );
  });
}

const STYLE_TAGS = [
  ["code", "code"],
  ["bold", "strong"],
  ["italic", "em"],
  ["underline", "u"],
  ["strike", "s"],
] as const;

function Styled({ text }: { text: StyledText }) {
  return STYLE_TAGS.reduce<ReactNode>(
    (node, [style, tag]) =>
      text.styles[style] ? createElement(tag, null, node) : node,
    text.text,
  );
}

function Formula({
  latex,
  displayMode = false,
}: {
  latex: string;
  displayMode?: boolean;
}) {
  // KaTeX가 입력을 이스케이프하고, trust가 꺼져 있어 링크와 HTML 명령을 막는다.
  const html = katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    trust: false,
  });
  return createElement(displayMode ? "div" : "span", {
    dangerouslySetInnerHTML: { __html: html },
  });
}

const alignment = (props: Pick<TableCell["props"], "textAlignment">) =>
  props.textAlignment && props.textAlignment !== "left"
    ? { textAlign: props.textAlignment }
    : undefined;

const plainText = (content: StyledText[] = []) =>
  content.map((part) => part.text).join("");

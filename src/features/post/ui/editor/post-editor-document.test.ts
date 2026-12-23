// @vitest-environment jsdom
import { BlockNoteEditor } from "@blocknote/core";
import { describe, expect, it } from "vitest";
import {
  parsePostDocument,
  SCHEMA_VERSION,
  type PostBlock,
} from "../../model/post-document";
import {
  exportMarkdown,
  importMarkdown,
  openDocument,
  readDocument,
} from "./post-editor-document";
import { postEditorSchema } from "./post-editor-schema";

const formula = "\\begin{matrix} a_1 & b \\\\ c & d \\end{matrix}";
const blocks: PostBlock[] = [
  {
    id: "math",
    type: "mathBlock",
    props: {},
    content: [{ type: "text", text: formula, styles: {} }],
    children: [],
  },
  {
    id: "paper",
    type: "paperCard",
    props: {
      title: "지어낸 논문",
      authors: "홍길동, 김철수",
      url: "https://example.com/paper",
      license: "CC BY 4.0",
    },
    children: [],
  },
  {
    id: "evidence",
    type: "evidenceCard",
    props: {
      environment: "Python 3.12 / Ubuntu 24.04",
      repositoryUrl: "https://example.com/repo",
      errorLog: "Traceback:\n  ValueError: *bad*",
      metrics: [{ name: "응답 시간", before: "820 ms", after: "95 ms" }],
      result: "partial",
      note: "배치 크기를 줄여서 실행함",
    },
    children: [],
  },
];

function editorWith(content: PostBlock[]) {
  const editor = BlockNoteEditor.create({ schema: postEditorSchema });
  openDocument(editor, { schemaVersion: SCHEMA_VERSION, blocks: content });
  return editor;
}

describe("에디터의 글 변환", () => {
  it("수식, 논문 카드, 실행 근거 카드를 저장했다가 열어도 내용이 같다", () => {
    const saved = JSON.stringify(readDocument(editorWith(blocks)));
    const reopened = readDocument(editorWith(parsePostDocument(saved).blocks));

    expect(reopened.blocks).toEqual(blocks);
  });

  it("논문 카드와 실행 근거 카드를 마크다운으로 내보내도 모든 항목이 남는다", () => {
    const markdown = exportMarkdown(editorWith(blocks));

    for (const value of [
      "[지어낸 논문](https://example.com/paper)",
      "홍길동, 김철수",
      "CC BY 4.0",
      "필자가 제시한 근거",
      "Python 3.12 / Ubuntu 24.04",
      "https://example.com/repo",
      "일부 재현됨",
      "배치 크기를 줄여서 실행함",
      "Traceback:\n  ValueError: *bad*",
    ]) {
      expect(markdown).toContain(value);
    }
    expect(markdown).toMatch(/\| 응답 시간 +\| 820 ms +\| 95 ms +\|/);
  });

  it("수식을 마크다운으로 내보냈다가 가져와도 수식으로 돌아온다", () => {
    const editor = editorWith(blocks.slice(0, 1));

    importMarkdown(editor, `${exportMarkdown(editor)}\n\n문장 속 $x_1$ 수식`);

    const [math, paragraph] = readDocument(editor).blocks;
    expect(math).toMatchObject({
      type: "mathBlock",
      content: [{ text: formula }],
    });
    expect(paragraph.content).toContainEqual(
      expect.objectContaining({ type: "math", content: "x_1" }),
    );
  });
});

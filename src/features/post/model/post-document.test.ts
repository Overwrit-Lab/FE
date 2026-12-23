import { describe, expect, it } from "vitest";
import {
  parsePostDocument,
  toEditorBlocks,
  toPostDocument,
} from "./post-document";

const card = {
  id: "card",
  type: "evidenceCard",
  props: {
    environment: "Python 3.12",
    repositoryUrl: "https://example.com/repo",
    errorLog: "",
    metrics: '[{"name":"응답 시간","before":"820 ms","after":"95 ms"}]',
    result: "reproduced",
    note: "",
  },
  children: [],
};
const nested = {
  id: "list",
  type: "bulletListItem",
  props: {},
  content: [],
  children: [card],
};

describe("글 저장 형식", () => {
  it("다른 블록 안에 있는 실행 근거 카드의 수치도 배열로 저장한다", () => {
    const document = toPostDocument([nested]);

    expect(document.schemaVersion).toBe(1);
    expect(document.blocks[0].children[0].props).toMatchObject({
      metrics: [{ name: "응답 시간", before: "820 ms", after: "95 ms" }],
    });
  });

  it("저장한 글을 다시 열면 에디터의 블록이 그대로 돌아온다", () => {
    const saved = JSON.stringify(toPostDocument([nested]));

    expect(toEditorBlocks(parsePostDocument(saved))).toEqual([nested]);
  });

  it("모르는 스키마 버전의 글은 열지 않는다", () => {
    expect(() => parsePostDocument('{"schemaVersion":2,"blocks":[]}')).toThrow(
      "schemaVersion",
    );
  });
});

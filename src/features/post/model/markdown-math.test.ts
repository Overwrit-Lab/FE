import { describe, expect, it } from "vitest";
import { extractMath, restoreMath } from "./markdown-math";

const paragraph = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text, styles: {} }],
  children: [],
});

describe("마크다운의 수식", () => {
  it("줄바꿈 기호가 든 수식 블록을 원문 그대로 되살린다", () => {
    const { markdown, formulas } = extractMath(
      "앞\n$$\na_1 \\\\ b_{*}\n$$\n뒤",
    );
    const [, token] = markdown.split(/\n+/);

    expect(restoreMath([paragraph(token)], formulas)).toEqual([
      expect.objectContaining({
        type: "mathBlock",
        content: "a_1 \\\\ b_{*}",
      }),
    ]);
  });

  it("문장 속 수식은 앞뒤 글을 남기고 수식으로 되살린다", () => {
    const { markdown, formulas } = extractMath("값은 $x_1$입니다");

    expect(restoreMath([paragraph(markdown)], formulas)[0].content).toEqual([
      { type: "text", text: "값은 ", styles: {} },
      { type: "math", props: {}, content: "x_1" },
      { type: "text", text: "입니다", styles: {} },
    ]);
  });

  it.each([
    "```sh\necho $HOME $PATH$\n$$\n```",
    "`$a$` 는 코드",
    "가격은 $5 에서 $10 로",
    "\\$a\\$",
  ])("코드와 금액은 수식으로 바꾸지 않는다: %s", (source) => {
    expect(extractMath(source)).toEqual({ markdown: source, formulas: [] });
  });
});

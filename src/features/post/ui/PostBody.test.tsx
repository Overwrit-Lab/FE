import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { PostBlock } from "../model/post-document";
import { PostBody } from "./PostBody";

const render = (...blocks: PostBlock[]) =>
  renderToStaticMarkup(<PostBody document={{ schemaVersion: 1, blocks }} />);

it("공개 글의 HTML에 수식 원문과 카드 내용이 들어 있다", () => {
  const html = render(
    {
      id: "1",
      type: "mathBlock",
      props: {},
      content: [{ type: "text", text: "E = mc^2", styles: {} }],
      children: [],
    },
    {
      id: "2",
      type: "evidenceCard",
      props: {
        environment: "Python 3.12",
        repositoryUrl: "",
        errorLog: "",
        metrics: [{ name: "응답 시간", before: "820 ms", after: "95 ms" }],
        result: "",
        note: "",
      },
      children: [],
    },
  );

  expect(html).toContain("E = mc^2</annotation>");
  expect(html).toContain("실행 환경: Python 3.12");
  expect(html).toContain("<td>95 ms</td>");
});

it("저장된 글에 스크립트나 위험한 주소가 있어도 실행되는 HTML을 만들지 않는다", () => {
  const html = render(
    {
      id: "1",
      type: "paragraph",
      props: {},
      content: [
        { type: "text", text: "<script>alert(1)</script>", styles: {} },
        {
          type: "link",
          href: "javascript:alert(1)",
          content: [{ type: "text", text: "링크", styles: {} }],
        },
        { type: "math", content: "\\href{javascript:alert(1)}{x}" },
      ],
      children: [],
    },
    {
      id: "2",
      type: "paperCard",
      props: { title: "논문", authors: "", url: "javascript:1", license: "" },
      children: [],
    },
  );

  expect(html).not.toContain("<script");
  expect(html).not.toContain("href=");
});

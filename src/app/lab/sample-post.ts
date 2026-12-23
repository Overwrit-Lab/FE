import type {
  PostDocument,
  StyledText,
} from "@/features/post/model/post-document";

const text = (value: string, styles = {}): StyledText => ({
  type: "text",
  text: value,
  styles,
});

/** 시험용으로 지어낸 글 */
export const samplePost: PostDocument = {
  schemaVersion: 1,
  blocks: [
    {
      id: "s1",
      type: "heading",
      props: { level: 1 },
      content: [text("어텐션을 직접 구현해 보기")],
      children: [],
    },
    {
      id: "s2",
      type: "paragraph",
      props: {},
      content: [
        text("값을 "),
        { type: "math", content: "\\sqrt{d_k}" },
        text("로 나누는 이유를 "),
        text("직접 확인", { bold: true }),
        text("했습니다."),
      ],
      children: [],
    },
    {
      id: "s3",
      type: "mathBlock",
      props: {},
      content: [
        text(
          "\\mathrm{Attention}(Q,K,V)=\\mathrm{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V",
        ),
      ],
      children: [],
    },
    {
      id: "s4",
      type: "paperCard",
      props: {
        title: "지어낸 어텐션 논문",
        authors: "홍길동, 김철수",
        url: "https://example.com/paper",
        license: "CC BY 4.0",
      },
      children: [],
    },
    {
      id: "s5",
      type: "evidenceCard",
      props: {
        environment: "Python 3.12 / Ubuntu 24.04",
        repositoryUrl: "https://example.com/repo",
        errorLog: "RuntimeError: shape mismatch\n  expected (8, 64)",
        metrics: [{ name: "응답 시간", before: "820 ms", after: "95 ms" }],
        result: "partial",
        note: "메모리가 부족해 배치 크기를 줄여서 실행했습니다.",
      },
      children: [],
    },
    {
      id: "s6",
      type: "codeBlock",
      props: { language: "python" },
      content: [text("scores = q @ k.T / d_k ** 0.5")],
      children: [],
    },
  ],
};

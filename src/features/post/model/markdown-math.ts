/**
 * BlockNote의 마크다운 읽기는 수식을 모르고 `\\` 를 `\` 로 바꾼다.
 * 읽기 전에 수식을 표식으로 바꿔 두고, 읽은 뒤 수식으로 되돌린다.
 */
type Formula = { latex: string; source: string; block: boolean };

type Node = {
  type: string;
  content?: unknown;
  children?: Node[];
};
type Text = { type: "text"; text: string; styles: object };

// 코드와 이스케이프를 먼저 읽어 그 안의 $ 를 건너뛴다.
const SOURCE = new RegExp(
  [
    /^[ \t]*(?<fence>`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^[ \t]*\k<fence>[`~]*[ \t]*$|(?![\s\S]))/,
    /(?<!`)(?<tick>`+)(?!`)[\s\S]*?(?<!`)\k<tick>(?!`)/,
    /\\[\s\S]/,
    /^(?<indent>[ \t]*)\$\$(?<block>[\s\S]*?)\$\$[ \t]*$/,
    /\$\$(?<display>[^\n]+?)\$\$/,
    /(?<![\w$])\$(?![\s$])(?<inline>(?:\\.|[^$\\\n])+?)(?<!\s)\$(?![\d$])/,
  ]
    .map((part) => part.source)
    .join("|"),
  "gm",
);
const TOKEN = /\uE000(\d+)\uE001/;

export function extractMath(source: string) {
  const formulas: Formula[] = [];
  const markdown = source
    .replaceAll("\r\n", "\n")
    .replace(SOURCE, (...args) => {
      const match = args[0] as string;
      const groups = args.at(-1) as Record<string, string | undefined>;
      const latex = groups.block ?? groups.display ?? groups.inline;
      if (latex === undefined) return match;

      const block = groups.block !== undefined;
      const token = `\uE000${formulas.length}\uE001`;
      formulas.push({ latex: latex.trim(), source: match, block });
      return block ? `\n${groups.indent}${token}\n` : token;
    });
  return { markdown, formulas };
}

export function restoreMath<T extends Node>(
  blocks: T[],
  formulas: Formula[],
): T[] {
  const split = (text: string) => text.split(new RegExp(TOKEN, "g"));

  const restoreSource = (node: Text): Text => ({
    ...node,
    text: split(node.text)
      .map((part, i) => (i % 2 ? formulas[Number(part)].source : part))
      .join(""),
  });

  const restoreInline = (node: Node): unknown[] => {
    if (node.type === "link") {
      // 링크 안에는 수식을 넣을 수 없어 원문을 남긴다.
      return [
        { ...node, content: (node.content as Text[]).map(restoreSource) },
      ];
    }
    if (node.type !== "text") return [node];
    const text = node as Text;
    return split(text.text).flatMap((part, i): unknown[] => {
      if (i % 2) {
        const { latex } = formulas[Number(part)];
        return [{ type: "math", props: {}, content: latex }];
      }
      return part ? [{ ...text, text: part }] : [];
    });
  };

  const restoreBlock = (node: Node): Node => {
    const children = node.children?.map(restoreBlock);
    if (node.type === "codeBlock") {
      return {
        ...node,
        content: (node.content as Text[]).map(restoreSource),
        children,
      };
    }
    if (node.type === "table") {
      const table = node.content as { rows: { cells: Node[] }[] };
      const rows = table.rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) => ({
          ...cell,
          content: (cell.content as Node[]).flatMap(restoreInline),
        })),
      }));
      return { ...node, content: { ...table, rows }, children };
    }
    if (!Array.isArray(node.content)) return { ...node, children };

    const content = node.content as Node[];
    if (node.type === "paragraph" && content.length === 1) {
      const [before, index, after] = split((content[0] as Text).text ?? "");
      const formula = formulas[Number(index)];
      if (formula?.block && before === "" && after === "") {
        return {
          type: "mathBlock",
          content: formula.latex,
          children,
        };
      }
    }
    return { ...node, content: content.flatMap(restoreInline), children };
  };

  return blocks.map(restoreBlock) as T[];
}

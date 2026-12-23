import { extractMath, restoreMath } from "../../model/markdown-math";
import {
  type PostDocument,
  toEditorBlocks,
  toPostDocument,
} from "../../model/post-document";
import type { PostEditorInstance } from "./post-editor-schema";

type PartialBlocks = Parameters<PostEditorInstance["replaceBlocks"]>[1];

export function readDocument(editor: PostEditorInstance): PostDocument {
  return toPostDocument(editor.document);
}

export function openDocument(
  editor: PostEditorInstance,
  document: PostDocument,
) {
  editor.replaceBlocks(
    editor.document,
    toEditorBlocks(document) as PartialBlocks,
  );
}

/** 카드는 읽을 수 있는 목록과 표가 된다. 다시 가져와도 카드로 돌아오지 않는다. */
export function exportMarkdown(editor: PostEditorInstance): string {
  return editor.blocksToMarkdownLossy(editor.document);
}

export function importMarkdown(editor: PostEditorInstance, source: string) {
  const { markdown, formulas } = extractMath(source);
  const blocks = editor.tryParseMarkdownToBlocks(markdown);
  editor.replaceBlocks(
    editor.document,
    restoreMath(blocks, formulas) as PartialBlocks,
  );
}

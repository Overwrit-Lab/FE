"use client";

import { useState } from "react";
import {
  parsePostDocument,
  type PostDocument,
} from "@/features/post/model/post-document";
import {
  PostEditor,
  usePostEditor,
} from "@/features/post/ui/editor/PostEditor";
import {
  exportMarkdown,
  importMarkdown,
  openDocument,
  readDocument,
} from "@/features/post/ui/editor/post-editor-document";

const BUTTON = "rounded border px-3 py-1";

/** 저장과 변환을 손으로 확인하는 시험 화면. 글쓰기 화면을 만들면 지운다. */
export default function EditorWorkbench({
  initial,
}: {
  initial: PostDocument;
}) {
  const editor = usePostEditor(initial);
  const [source, setSource] = useState("");
  const [error, setError] = useState("");

  const run = (action: () => void) => () => {
    try {
      action();
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <>
      <PostEditor editor={editor} />
      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          className={BUTTON}
          onClick={run(() =>
            setSource(JSON.stringify(readDocument(editor), null, 2)),
          )}
        >
          JSON으로 저장
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={run(() => openDocument(editor, parsePostDocument(source)))}
        >
          JSON 열기
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={run(() => setSource(exportMarkdown(editor)))}
        >
          마크다운으로 내보내기
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={run(() => importMarkdown(editor, source))}
        >
          마크다운 가져오기
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <textarea
        aria-label="저장 또는 변환 결과"
        className="mt-4 h-96 w-full border p-3 font-mono text-sm"
        value={source}
        onChange={(event) => setSource(event.currentTarget.value)}
      />
    </>
  );
}

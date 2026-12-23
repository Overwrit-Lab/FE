"use client";

import "@blocknote/mantine/style.css";
import "@blocknote/math-block/style.css";
import { combineByGroup } from "@blocknote/core";
import {
  filterSuggestionItems,
  insertOrUpdateBlockForSlashMenu,
} from "@blocknote/core/extensions";
import { ko } from "@blocknote/core/locales";
import { BlockNoteView } from "@blocknote/mantine";
import {
  getMathSlashMenuItems,
  locales as mathLocales,
} from "@blocknote/math-block";
import {
  type DefaultReactSuggestionItem,
  DragHandleMenu,
  getDefaultReactSlashMenuItems,
  RemoveBlockItem,
  SideMenu,
  SideMenuController,
  type SideMenuProps,
  SuggestionMenuController,
  useCreateBlockNote,
} from "@blocknote/react";
import { type PostDocument, toEditorBlocks } from "../../model/post-document";
import {
  type PostEditorInstance,
  postEditorSchema,
} from "./post-editor-schema";

export function usePostEditor(initial: PostDocument): PostEditorInstance {
  return useCreateBlockNote({
    schema: postEditorSchema,
    dictionary: { ...ko, math: mathLocales.ko },
    initialContent: toEditorBlocks(initial) as never,
  });
}

export function PostEditor({
  editor,
  onChange,
}: {
  editor: PostEditorInstance;
  onChange?: () => void;
}) {
  return (
    <BlockNoteView
      editor={editor}
      onChange={onChange}
      slashMenu={false}
      sideMenu={false}
      theme="light"
    >
      <SuggestionMenuController
        triggerCharacter="/"
        getItems={async (query) =>
          filterSuggestionItems(slashMenuItems(editor), query)
        }
      />
      <SideMenuController sideMenu={PostSideMenu} />
    </BlockNoteView>
  );
}

function slashMenuItems(editor: PostEditorInstance) {
  const card = (
    type: "paperCard" | "evidenceCard",
    title: string,
    subtext: string,
    aliases: string[],
  ): DefaultReactSuggestionItem => ({
    title,
    subtext,
    aliases,
    group: "근거",
    onItemClick: () => insertOrUpdateBlockForSlashMenu(editor, { type }),
  });
  return combineByGroup(
    getDefaultReactSlashMenuItems(editor),
    getMathSlashMenuItems(editor),
    [
      card("paperCard", "논문 카드", "제목, 저자, 원문 링크, 라이선스", [
        "paper",
        "논문",
      ]),
      card(
        "evidenceCard",
        "실행 근거 카드",
        "실행 환경, 전후 수치, 재현 결과",
        ["evidence", "실행", "근거"],
      ),
    ],
  );
}

// 색은 테마가 정하므로 기본 메뉴에서 색 항목을 뺀다.
function PostSideMenu(props: SideMenuProps) {
  return <SideMenu {...props} dragHandleMenu={PostDragHandleMenu} />;
}

function PostDragHandleMenu() {
  return (
    <DragHandleMenu>
      <RemoveBlockItem>삭제</RemoveBlockItem>
    </DragHandleMenu>
  );
}

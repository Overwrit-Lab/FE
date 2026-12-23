"use client";

import dynamic from "next/dynamic";

export const EditorLoader = dynamic(() => import("./EditorWorkbench"), {
  ssr: false,
  loading: () => <p>에디터를 불러오는 중입니다.</p>,
});

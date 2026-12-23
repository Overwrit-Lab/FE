import type { Metadata } from "next";
import { samplePost } from "../sample-post";
import { EditorLoader } from "./EditorLoader";

export const metadata: Metadata = {
  title: "에디터 시험",
  robots: { index: false },
};

export default function EditorLabPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-bold">에디터 시험</h1>
      <EditorLoader initial={samplePost} />
    </main>
  );
}

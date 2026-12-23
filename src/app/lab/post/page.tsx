import type { Metadata } from "next";
import { PostBody } from "@/features/post/ui/PostBody";
import { samplePost } from "../sample-post";

export const metadata: Metadata = {
  title: "공개 글 시험",
  robots: { index: false },
};

export default function PostLabPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-bold">공개 글 시험</h1>
      <PostBody document={samplePost} />
    </main>
  );
}

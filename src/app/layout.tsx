import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Overwrit", template: "%s | Overwrit" },
  description: "코드와 논문을 직접 파고든 과정이 남는 블로그",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

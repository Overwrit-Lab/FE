import type { PaperCardProps } from "../model/post-document";
import { safeUrl } from "../model/safe-url";

/** 공개 글과 마크다운 내보내기가 함께 쓴다. */
export function PaperCard({ title, authors, url, license }: PaperCardProps) {
  const href = safeUrl(url);
  const name = title || url || "제목 없음";
  return (
    <div className="post-card">
      <p>
        <strong>논문</strong> {href ? <a href={href}>{name}</a> : name}
      </p>
      <ul>
        {authors && (
          <li>
            <p>{`저자: ${authors}`}</p>
          </li>
        )}
        <li>
          <p>{`라이선스: ${license || "확인 필요"}`}</p>
        </li>
      </ul>
    </div>
  );
}

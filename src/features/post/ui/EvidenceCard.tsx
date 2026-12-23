import type { EvidenceCardProps } from "../model/post-document";
import { safeUrl } from "../model/safe-url";

export const RESULT_LABELS: Record<EvidenceCardProps["result"], string> = {
  "": "선택 안 함",
  reproduced: "재현됨",
  partial: "일부 재현됨",
  failed: "재현 실패",
};

/** 공개 글과 마크다운 내보내기가 함께 쓴다. 빈 항목은 보여주지 않는다. */
export function EvidenceCard(props: EvidenceCardProps) {
  const { environment, repositoryUrl, errorLog, metrics, result, note } = props;
  const href = safeUrl(repositoryUrl);
  // <li> 바로 아래의 글자는 마크다운 변환에서 사라지므로 <p>로 감싼다.
  return (
    <div className="post-card">
      <p>
        <strong>실행 근거</strong> (필자가 제시한 근거)
      </p>
      <ul>
        {environment && (
          <li>
            <p>{`실행 환경: ${environment}`}</p>
          </li>
        )}
        {repositoryUrl && (
          <li>
            <p>
              {"코드 저장소: "}
              {href ? <a href={href}>{repositoryUrl}</a> : repositoryUrl}
            </p>
          </li>
        )}
        {result && (
          <li>
            <p>{`재현 결과: ${RESULT_LABELS[result]}`}</p>
          </li>
        )}
      </ul>
      {note && <p className="whitespace-pre-line">{`설명: ${note}`}</p>}
      {metrics.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>지표</th>
              <th>전</th>
              <th>후</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric, i) => (
              <tr key={i}>
                <td>{metric.name}</td>
                <td>{metric.before}</td>
                <td>{metric.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {errorLog && (
        <>
          <p>오류 기록</p>
          <pre>
            <code>{errorLog}</code>
          </pre>
        </>
      )}
    </div>
  );
}

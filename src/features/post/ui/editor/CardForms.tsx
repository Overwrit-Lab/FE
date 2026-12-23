import { useId } from "react";
import {
  EVIDENCE_RESULTS,
  type EvidenceCardProps,
  type Metric,
  type PaperCardProps,
} from "../../model/post-document";
import { RESULT_LABELS } from "../EvidenceCard";

type FormProps<T> = { value: T; onChange: (changed: Partial<T>) => void };

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: "text" | "url";
}) {
  const id = useId();
  const Input = props.multiline ? "textarea" : "input";
  return (
    <div className="post-field">
      <label htmlFor={id}>{props.label}</label>
      <Input
        id={id}
        type={props.multiline ? undefined : (props.type ?? "text")}
        value={props.value}
        onChange={(event) => props.onChange(event.currentTarget.value)}
      />
    </div>
  );
}

export function PaperCardForm({ value, onChange }: FormProps<PaperCardProps>) {
  return (
    <fieldset className="post-card post-card-form" contentEditable={false}>
      <legend>논문 카드</legend>
      <Field
        label="제목"
        value={value.title}
        onChange={(title) => onChange({ title })}
      />
      <Field
        label="저자"
        value={value.authors}
        onChange={(authors) => onChange({ authors })}
      />
      <Field
        label="원문 링크"
        type="url"
        value={value.url}
        onChange={(url) => onChange({ url })}
      />
      <Field
        label="라이선스"
        value={value.license}
        onChange={(license) => onChange({ license })}
      />
    </fieldset>
  );
}

export function EvidenceCardForm({
  value,
  onChange,
}: FormProps<EvidenceCardProps>) {
  const resultId = useId();
  const { metrics } = value;
  const changeMetric = (index: number, changed: Partial<Metric>) =>
    onChange({
      metrics: metrics.map((metric, i) =>
        i === index ? { ...metric, ...changed } : metric,
      ),
    });

  return (
    <fieldset className="post-card post-card-form" contentEditable={false}>
      <legend>실행 근거 카드</legend>
      <Field
        label="실행 환경"
        value={value.environment}
        onChange={(environment) => onChange({ environment })}
      />
      <Field
        label="코드 저장소"
        type="url"
        value={value.repositoryUrl}
        onChange={(repositoryUrl) => onChange({ repositoryUrl })}
      />
      <div className="post-field">
        <label htmlFor={resultId}>재현 결과</label>
        <select
          id={resultId}
          value={value.result}
          onChange={(event) =>
            onChange({
              result: event.currentTarget.value as EvidenceCardProps["result"],
            })
          }
        >
          {EVIDENCE_RESULTS.map((result) => (
            <option key={result} value={result}>
              {RESULT_LABELS[result]}
            </option>
          ))}
        </select>
      </div>
      {metrics.map((metric, i) => (
        <div
          key={i}
          className="post-metric"
          role="group"
          aria-label={`수치 ${i + 1}`}
        >
          <Field
            label="지표"
            value={metric.name}
            onChange={(name) => changeMetric(i, { name })}
          />
          <Field
            label="전"
            value={metric.before}
            onChange={(before) => changeMetric(i, { before })}
          />
          <Field
            label="후"
            value={metric.after}
            onChange={(after) => changeMetric(i, { after })}
          />
          <button
            type="button"
            aria-label={`수치 ${i + 1} 삭제`}
            onClick={() =>
              onChange({ metrics: metrics.filter((_, index) => index !== i) })
            }
          >
            삭제
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            metrics: [...metrics, { name: "", before: "", after: "" }],
          })
        }
      >
        수치 추가
      </button>
      <Field
        label="오류 기록"
        multiline
        value={value.errorLog}
        onChange={(errorLog) => onChange({ errorLog })}
      />
      <Field
        label="설명 (왜 이 조건인지, 어디서 막혔는지)"
        multiline
        value={value.note}
        onChange={(note) => onChange({ note })}
      />
    </fieldset>
  );
}

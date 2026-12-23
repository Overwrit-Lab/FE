/** 저장된 글의 주소를 화면에 쓰기 전에 거른다. 쓸 수 없으면 undefined. */
export function safeUrl(url: string): string | undefined {
  return /^(https?:\/\/|mailto:)/i.test(url.trim()) ? url.trim() : undefined;
}

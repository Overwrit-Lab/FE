# Overwrit FE

코드와 논문을 직접 파고든 과정이 남는 블로그, Overwrit의 웹 화면입니다. Next.js와 TypeScript로 만듭니다.

작업 규칙과 코드 구조는 [docs/CONVENTIONS.md](docs/CONVENTIONS.md)에 있습니다.

## 개발

Node.js 24가 필요합니다.

```bash
npm ci
npm run dev
```

http://localhost:3000 에서 확인합니다.

BE의 API가 바뀌면 [BE](https://github.com/Overwrit-Lab/BE)를 띄운 뒤 타입을 다시 만듭니다.

```bash
npm run api:generate
```

## 배포와 같은 이미지로 실행

```bash
docker compose up --build
```

## 테스트

PR 전에 돌립니다. CI도 같은 명령을 씁니다.

```bash
docker compose -p overwrit-fe-test -f compose.yaml -f compose.test.yaml run --build --rm test
```

린트와 포맷 자동 수정:

```bash
npm run format
```

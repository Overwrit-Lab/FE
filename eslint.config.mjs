import { existsSync, readdirSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

// docs/CONVENTIONS.md 4.1절의 의존 방향을 검사한다.
const FEATURES = "./src/features";
const features = existsSync(FEATURES)
  ? readdirSync(FEATURES, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

const zones = [
  {
    target: "./src/shared",
    from: ["./src/app", FEATURES],
    message: "shared는 app과 features를 모른다.",
  },
  {
    target: FEATURES,
    from: "./src/app",
    message: "features는 app을 모른다.",
  },
  ...features.flatMap((name) => {
    const root = `${FEATURES}/${name}`;
    return [
      {
        target: root,
        from: FEATURES,
        except: [`./${name}`],
        message: "다른 기능을 직접 쓰지 않는다. app에서 조립한다.",
      },
      {
        target: `${root}/model`,
        from: [`${root}/api`, `${root}/ui`],
        message: "model은 api와 ui를 모른다.",
      },
      {
        target: `${root}/model`,
        from: "./src/shared/api",
        except: ["./generated"],
        message: "model은 네트워크를 모른다. 생성된 타입만 쓸 수 있다.",
      },
      {
        target: `${root}/api`,
        from: `${root}/ui`,
        message: "api는 ui를 모른다.",
      },
    ];
  }),
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: { "import/no-restricted-paths": ["error", { zones }] },
  },
  {
    files: ["src/features/*/model/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-globals": ["error", "fetch"],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(react|react-dom|next)(/|$)",
              message: "model은 React와 Next.js를 모른다.",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([".next/**", "next-env.d.ts", "src/shared/api/generated/**"]),
]);

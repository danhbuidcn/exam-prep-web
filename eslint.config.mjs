import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";

const CORE = "packages/core/src";

export default [
  ...tseslint.config({
    files: ["packages/{core,shared,i18n}/src/**/*.ts", "apps/api/src/**/*.ts"],
    extends: [tseslint.configs.recommended],
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: { "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }] },
  }),
  {
    files: [`${CORE}/**/*.ts`, "apps/api/src/**/*.ts"],
    ignores: ["**/*.test.ts"],
    languageOptions: { parser: tseslint.parser },
    plugins: { boundaries, "@typescript-eslint": tseslint.plugin },
    settings: {
      "import/resolver": { typescript: { project: ["packages/core/tsconfig.json", "apps/api/tsconfig.json"] } },
      "boundaries/include": [`${CORE}/**/*.ts`, "apps/api/src/**/*.ts"],
      "boundaries/elements": [
        { type: "domain", pattern: `${CORE}/modules/*/domain`, capture: ["module"] },
        { type: "application", pattern: `${CORE}/modules/*/application`, capture: ["module"] },
        { type: "infrastructure", pattern: `${CORE}/modules/*/infrastructure`, capture: ["module"] },
        { type: "module", pattern: `${CORE}/modules/*/index.ts`, mode: "file", capture: ["module"] },
        { type: "platform", pattern: `${CORE}/platform` },
        { type: "routes", pattern: "apps/api/src/routes" },
      ],
    },
    rules: {
      "boundaries/element-types": [
        "error",
        {
          default: "allow",
          rules: [
            { from: "domain", disallow: ["application", "infrastructure", "platform", "routes", ["module", { module: "!study" }]] },
            { from: "domain", disallow: [["domain", { module: "!${from.module}" }]] },
            { from: "application", disallow: ["infrastructure", "platform", "routes", ["domain", { module: "!${from.module}" }], ["application", { module: "!${from.module}" }]] },
            { from: "infrastructure", disallow: ["application", "module", "routes", ["domain", { module: "!${from.module}" }], ["infrastructure", { module: "!${from.module}" }]] },
            { from: "module", disallow: ["routes", ["domain", { module: "!${from.module}" }], ["application", { module: "!${from.module}" }], ["infrastructure", { module: "!${from.module}" }]] },
            { from: "platform", disallow: ["domain", "application", "infrastructure", "module", "routes"] },
          ],
        },
      ],
    },
  },
];

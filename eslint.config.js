import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  { ignores: ["**/node_modules/**", "**/dist/**"] },
  js.configs.recommended,
  // server code runs in node, tests also get jest globals:
  {
    files: ["server/**/*.js"],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ["server/tests/**/*.js"],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
  },
  // extension code runs in chrome, tests run in jest (some with a fake dom):
  {
    files: ["extension/src/**/*.js"],
    languageOptions: { globals: { ...globals.browser, ...globals.webextensions } },
  },
  {
    files: ["extension/tests/**/*.js"],
    languageOptions: { globals: { ...globals.node, ...globals.browser, ...globals.jest } },
  },
  // client code runs in the browser and uses jsx:
  {
    files: ["client/**/*.{js,jsx}"],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": "warn",
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z]" }],
    },
  },
  {
    files: ["client/tests/**/*.js"],
    languageOptions: { globals: { ...globals.jest } },
  },
];

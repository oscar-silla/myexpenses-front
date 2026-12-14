// @ts-check
const eslint = require("@eslint/js");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = tseslint.config(
  {
    files: ["**/*.ts"],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        { type: "attribute", prefix: "app", style: "camelCase" },
      ],
      "@angular-eslint/component-selector": [
        "error",
        { type: "element", prefix: "app", style: "kebab-case" },
      ],
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
    rules: {},
  },

  // Fronteras de arquitectura limpia:
  // presentation -> application -> domain <- infrastructure
  {
    files: ["src/app/features/*/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^@angular/",
              message: "El dominio es TypeScript puro: no puede importar @angular/*.",
            },
            {
              regex: "(^|/)(application|infrastructure|presentation)/",
              message: "El dominio no puede importar de application, infrastructure ni presentation.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/features/*/application/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)(infrastructure|presentation)/",
              message: "Application solo puede importar del dominio, no de infrastructure ni presentation.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/features/*/presentation/**/*.ts"],
    ignores: ["src/app/features/*/presentation/*.routes.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)infrastructure/",
              message: "Presentation no puede importar de infrastructure; usa la fachada. Solo el archivo de rutas enlaza puerto y adaptador.",
            },
          ],
        },
      ],
    },
  },
);

export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-empty": [2, "never"],
    "type-enum": [
      2,
      "always",
      [
        "feat", // Tính năng mới
        "fix", // bug
        "docs", //documentation
        "style", // formatting, white-space, etc
        "refactor", // Refactor code
        "perf", //  performance
        "test", // test
        "chore", //  build process, tools, etc
        "ci", //CI configuration
        "build", //build system
        "revert", // Revert commit
        "hotfix",
      ],
    ],
    "type-empty": [2, "never"],
    "subject-empty": [2, "never"],
    "subject-max-length": [2, "always", 100],
    "header-max-length": [2, "always", 120],
  },
};

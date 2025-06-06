const fs = require("fs");
const path = require("path");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;

function logHardcoded(filePath, value) {
  const raw = value.trim();
  if (raw && !/^{.*}$/.test(raw)) {
    console.log(`[${filePath}] -> "${raw}"`);
  }
}

function scanFile(filePath) {
  const code = fs.readFileSync(filePath, "utf8");

  const ast = parser.parse(code, {
    sourceType: "module",
    plugins: ["jsx", "typescript"],
  });

  traverse(ast, {
    JSXText(path) {
      logHardcoded(filePath, path.node.value);
    },

    JSXExpressionContainer(path) {
      const expr = path.node.expression;

      // Case: { "Some hardcoded string" }
      if (expr.type === "StringLiteral") {
        logHardcoded(filePath, expr.value);
      }

      // Case: { something || "Fallback" }
      if (
        expr.type === "LogicalExpression" &&
        expr.operator === "||" &&
        expr.right.type === "StringLiteral"
      ) {
        logHardcoded(filePath, expr.right.value);
      }

      // Case: { something && "Conditionally shown string" }
      if (
        expr.type === "LogicalExpression" &&
        expr.operator === "&&" &&
        expr.right.type === "StringLiteral"
      ) {
        logHardcoded(filePath, expr.right.value);
      }

      // Case: { condition ? "Option A" : "Option B" }
      if (expr.type === "ConditionalExpression") {
        const { consequent, alternate } = expr;
        if (consequent.type === "StringLiteral") {
          logHardcoded(filePath, consequent.value);
        }
        if (alternate.type === "StringLiteral") {
          logHardcoded(filePath, alternate.value);
        }
      }
    },
  });
}

function walk(dir) {
  fs.readdirSync(dir).forEach((file) => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (/\.(tsx?|jsx?)$/.test(fullPath)) {
      scanFile(fullPath);
    }
  });
}

// Start scanning from ./src
walk("./src");

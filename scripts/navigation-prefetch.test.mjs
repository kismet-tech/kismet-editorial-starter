import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

test("only the navigation wrapper uses Next Link, with prefetch disabled", () => {
  const wrapper = "src/components/site-link.tsx";
  const errors = [];
  let protectedLinks = 0;
  for (const path of readdirSync("src", { recursive: true })) {
    if (!/\.[jt]sx?$/.test(path)) continue;
    const file = "src/" + path.replaceAll("\\", "/");
    const text = readFileSync(file, "utf8");
    if (file !== wrapper && !text.includes("next/link")) continue;
    const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isImportDeclaration(node) && /^next\/link(?:\.js)?$/.test(node.moduleSpecifier.text)) {
        const clause = node.importClause;
        const names = clause?.namedBindings?.elements;
        const typesOnly = clause?.isTypeOnly || (!clause?.name && names?.length && names.every(n => n.isTypeOnly));
        if (!typesOnly && file !== wrapper) errors.push(file + " must use the navigation wrapper");
      }
      if (file === wrapper && (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
          node.tagName.getText(tree) === "NextLink") {
        const last = node.attributes.properties.at(-1);
        if (last?.name?.text === "prefetch" && last.initializer?.expression?.kind === ts.SyntaxKind.FalseKeyword)
          protectedLinks++;
        else errors.push(file + " must set prefetch={false} after any spread props");
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
  assert.deepEqual(errors, []);
  assert.ok(protectedLinks > 0, "Missing protected Next Link");
});

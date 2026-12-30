// Personal SubAPI YAML 输出校验测试：用 esbuild 将 TypeScript 模块打包后在 Node 中执行。
import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const outDir = mkdtempSync(path.join(tmpdir(), "subapi-yaml-test-"));
try {
  const outfile = path.join(outDir, "yamlOutput.mjs");
  await build({
    entryPoints: [path.join(root, "src", "yamlOutput.ts")],
    outfile,
    bundle: true,
    format: "esm",
    platform: "neutral",
    mainFields: ["module", "main"],
    logLevel: "silent",
  });
  const mod = await import(pathToFileURL(outfile).href);
  const { validateClashYamlOutput } = mod;

  assert.deepEqual(
    validateClashYamlOutput("proxies:\n  - name: a\n    type: ss\nproxy-groups:\n  - name: G\n"),
    { proxies: 1, proxyGroups: 1, hasProviders: false },
  );
  assert.deepEqual(
    validateClashYamlOutput("proxy-providers:\n  p: {type: http, url: https://example.com}\n"),
    { proxies: 0, proxyGroups: 0, hasProviders: true },
  );

  const expectCode = (fn, code) => {
    let err = null;
    try { fn(); } catch (e) { err = e; }
    assert.ok(err, `expected error ${code}`);
    assert.equal(err.code, code);
    assert.equal(err.status, 502);
  };
  expectCode(() => validateClashYamlOutput(""), "YAML_EMPTY");
  expectCode(() => validateClashYamlOutput("proxies: [unclosed"), "YAML_INVALID");
  expectCode(() => validateClashYamlOutput("- just\n- a list\n"), "YAML_INVALID");
  expectCode(() => validateClashYamlOutput("mixed-port: 7890\n"), "YAML_NO_PROXIES");
  expectCode(() => validateClashYamlOutput("x: " + "a".repeat(8 * 1024 * 1024 + 1)), "YAML_TOO_LARGE");

  console.log("OK: yamlOutput tests passed");
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
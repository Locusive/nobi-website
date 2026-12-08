// Bundles scripts/shop-search-page-renderer.jsx into one module the /shop/s/{slug} Pages Function imports. The page
// code also holds build helpers that read and write files; a Function has no files, so those imports get stand-ins
// that fail if called, and a data file read with readFileSync(new URL(...)) is written into the bundle.

import { readFileSync } from "fs";
import { join, dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { build } from "vite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RepoRoot = join(__dirname, "..");
export const RendererOutputFolder = join(RepoRoot, "generated");
export const RendererFileName = "shop-search-page-renderer.mjs";

const NodeModulePattern = /^(?:node:)?(fs|path|url|vm)$/;
const StandInPrefix = "\0shop-page-stand-in:";
const DataFileReadPattern = /readFileSync\(new URL\("(\.[^"]+)", import\.meta\.url\), "utf8"\)/g;

/** Names the page code imports from each Node module, each failing when called. */
const StandInExports = {
  fs: ["readFileSync", "writeFileSync", "mkdirSync", "existsSync", "readdirSync", "mkdtempSync", "rmSync"],
  path: ["join", "dirname", "resolve", "relative", "basename", "extname"],
  url: ["fileURLToPath", "pathToFileURL"],
  vm: ["runInNewContext", "Script"],
};

/** Path helpers some modules call once at load, such as dirname(fileURLToPath(import.meta.url)); harmless as text. */
const LoadTimeHelpers = {
  path: "export const join = (...parts) => parts.join('/'); export const dirname = (path) => String(path).replace(/\\/[^/]*$/, ''); export const resolve = join; export const relative = (from, to) => to; export const basename = (path) => String(path).split('/').pop(); export const extname = (path) => (String(path).match(/\\.[^./]*$/) || [''])[0];",
  url: "export const fileURLToPath = (url) => String(url).replace(/^file:\\/\\//, ''); export const pathToFileURL = (path) => new URL('file://' + path);",
};

/**
 * Writes a stand-in module for a Node module.
 *
 * @param {string} moduleName fs, path, url or vm.
 * @returns {string} The module's source.
 */
function writeStandIn(moduleName) {
  const namedExports = LoadTimeHelpers[moduleName] ?? StandInExports[moduleName]
    .map((name) => `export function ${name}() { throw new Error("${moduleName}.${name} is not available in a Pages Function"); }`)
    .join("\n");
  const defaultExport = `export default { ${StandInExports[moduleName].join(", ")} };`;
  return `${namedExports}\n${defaultExport}`;
}

/** Gives Node module imports stand-ins and writes data files read at load time into the bundle. */
function functionCompatibility() {
  return {
    name: "shop-page-function-compatibility",
    enforce: "pre",
    resolveId(id) {
      const match = id.match(NodeModulePattern);
      return match ? StandInPrefix + match[1] : null;
    },
    load(id) {
      return id.startsWith(StandInPrefix) ? writeStandIn(id.slice(StandInPrefix.length)) : null;
    },
    transform(code, id) {
      if (!DataFileReadPattern.test(code)) {
        return null;
      }
      DataFileReadPattern.lastIndex = 0;
      return code.replace(DataFileReadPattern, (_, relativePath) =>
        JSON.stringify(readFileSync(resolve(dirname(id), relativePath), "utf8")));
    },
  };
}

/**
 * Builds the renderer module into generated/.
 *
 * @returns {Promise<string>} The module's path.
 */
export async function buildShopPageRenderer() {
  await build({
    configFile: false,
    logLevel: "warn",
    plugins: [functionCompatibility()],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    ssr: { noExternal: true, target: "webworker" },
    build: {
      ssr: join(__dirname, "shop-search-page-renderer.jsx"),
      outDir: RendererOutputFolder,
      emptyOutDir: false,
      minify: true,
      rollupOptions: {
        output: {
          entryFileNames: RendererFileName,
          inlineDynamicImports: true,
          banner: "const process = globalThis.process ?? { argv: [], env: {} };",
        },
      },
    },
  });
  return join(RendererOutputFolder, RendererFileName);
}

if (process.argv[1] && process.argv[1].endsWith("build-shop-page-renderer.js")) {
  const rendererPath = await buildShopPageRenderer();
  console.log(`build-shop-page-renderer: wrote ${rendererPath}`);
}

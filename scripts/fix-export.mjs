// Runs after "npm run build". On Windows, Next puts some preload files in folders
// (__next.services/__PAGE__.txt) but the site asks for __next.services.__PAGE__.txt.
// This gives them the right name. On other systems there is nothing to fix.
import { readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const all = readdirSync("out", { recursive: true, withFileTypes: true });
const folders = all.filter((f) => f.isDirectory() && f.name.startsWith("__next.")).map((f) => join(f.parentPath, f.name));

for (const folder of folders) {
  for (const file of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const from = join(file.parentPath, file.name);
    const name = relative(dirname(folder), from).replaceAll("\\", ".").replaceAll("/", ".");
    renameSync(from, join(dirname(folder), name));
  }
  rmSync(folder, { recursive: true });
}
if (folders.length) console.log(`Fixed the names of preload files in ${folders.length} folders.`);

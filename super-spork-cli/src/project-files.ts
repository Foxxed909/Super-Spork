import * as fs from "fs";
import * as path from "path";

const IGNORE_DIRS = new Set([
  "node_modules", ".git", "dist", "build", ".next", "__pycache__", "coverage",
]);
const CODE_EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".rs", ".java",
  ".c", ".cpp", ".cs", ".rb", ".php", ".sql", ".sh", ".md",
]);

export function collectProjectFiles(rootDir: string, maxFiles = 30): string[] {
  const results: string[] = [];
  function walk(dir: string) {
    if (results.length >= maxFiles) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && CODE_EXTENSIONS.has(path.extname(entry.name))) {
        results.push(full);
      }
    }
  }
  walk(rootDir);
  return results;
}

export function readProjectSample(
  rootDir: string,
  files: string[],
  maxFiles: number,
  maxCharsPerFile: number,
): string {
  const sampleFiles = files
    .filter((f) => [".ts", ".tsx", ".py", ".go", ".rs"].includes(path.extname(f)))
    .slice(0, maxFiles);

  return sampleFiles
    .map((f) => {
      try {
        const content = fs.readFileSync(f, "utf8");
        if (content.length > maxCharsPerFile) return null;
        return `### ${path.relative(rootDir, f)}\n\`\`\`\n${content}\n\`\`\``;
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .join("\n\n");
}

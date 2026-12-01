import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, sep } from "node:path";

const repo = join(import.meta.dirname, "..");

const isEnvName = (name) => name.startsWith(".env");

function filesToCopy() {
  const listed = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    cwd: repo,
    encoding: "utf8",
  });
  return listed
    .split("\0")
    .filter(Boolean)
    .filter((file) => {
      const parts = file.split("/");
      return !["docs-site", "node_modules"].includes(parts[0]) && !parts.some(isEnvName);
    });
}

function envFilesIn(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (isEnvName(name)) found.push(path);
    if (lstatSync(path).isDirectory()) found.push(...envFilesIn(path));
  }
  return found;
}

function linkNodeModules(copy) {
  const from = join(repo, "node_modules");
  const to = join(copy, "node_modules");
  mkdirSync(to);
  for (const name of readdirSync(from)) {
    if (name === "@bots") continue;
    symlinkSync(join(from, name), join(to, name));
  }
  mkdirSync(join(to, "@bots"));
  symlinkSync(join(copy, "shared"), join(to, "@bots", "shared"));
  symlinkSync(join(copy, "bots", "discord"), join(to, "@bots", "discord"));
}

const copy = mkdtempSync(join(tmpdir(), "just-a-bot-tests-"));
let status = 1;
try {
  for (const file of filesToCopy()) {
    const source = join(repo, file);
    if (!existsSync(source) || !lstatSync(source).isFile()) continue;
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    copyFileSync(source, join(copy, file));
  }

  const envFiles = envFilesIn(copy);
  if (envFiles.length > 0) {
    console.error(`test:clean: refusing to run, the copy holds .env files:\n  ${envFiles.join("\n  ")}`);
  } else {
    linkNodeModules(copy);
    const inside = realpathSync(copy) + sep;
    const outside = ["shared", "discord"]
      .map((name) => realpathSync(join(copy, "node_modules", "@bots", name)))
      .filter((path) => !path.startsWith(inside));
    if (outside.length > 0) {
      console.error(`test:clean: refusing to run, a workspace resolves outside the copy: ${outside.join(", ")}`);
    } else {
      console.log(`test:clean: running the tests in ${copy}`);
      const run = spawnSync("npm", ["test"], { cwd: copy, stdio: "inherit", shell: process.platform === "win32" });
      status = run.status ?? 1;
    }
  }
} finally {
  rmSync(copy, { recursive: true, force: true });
}
process.exit(status);

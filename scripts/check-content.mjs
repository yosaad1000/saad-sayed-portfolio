import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const src = join(root, "src");

function files(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, acc);
    else if (/\.(ts|tsx|css|mjs|md|svg)$/.test(name)) acc.push(path);
  }
  return acc;
}

const blob = files(src)
  .map((path) => readFileSync(path, "utf8"))
  .join("\n");
const site = readFileSync(join(src, "data", "site.ts"), "utf8");

const forbidden = ["7276619924", "+91", "50 users", "~50 users"];
for (const token of forbidden) {
  if (blob.includes(token)) {
    console.error(`Forbidden content found: ${token}`);
    process.exit(1);
  }
}

const required = [
  "Omnivibe",
  "CodeFactory",
  "No public users yet",
  "Harbor",
  "yosaad1000@gmail.com",
  "github.com/yosaad1000",
  "linkedin.com/in/saad-sayed-24196627a",
  "400+",
  "Qbits Labs",
];
for (const token of required) {
  if (!site.includes(token)) {
    console.error(`Missing required content: ${token}`);
    process.exit(1);
  }
}

console.log("content check ok");

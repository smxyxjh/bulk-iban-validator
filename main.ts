import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Fastest Bulk IBAN Checksum Validator.
// One candidate per line; spaces are stripped and letters uppercased.
// Valid iff length is 15..34, the shape is CC + 2 digits + alphanumerics,
// and the rearranged value (first 4 chars moved to the end, A=10..Z=35)
// is congruent to 1 mod 97.

function verdict(raw: string): string {
  // Native replace/toUpperCase beat a hand-rolled char loop in V8 on
  // bulk input; strip spaces, tabs and carriage returns, then uppercase.
  const s = raw.replace(/[ \t\r]/g, "").toUpperCase();

  const isLetter = (c: number): boolean => c >= 65 && c <= 90;
  const lead =
    s.length >= 2 && isLetter(s.charCodeAt(0)) && isLetter(s.charCodeAt(1))
      ? s.slice(0, 2)
      : "XX";

  if (lead === "XX" || s.length < 15 || s.length > 34) {
    return lead + " INVALID";
  }
  // Positions 2 and 3 must be digits; the rest alphanumeric.
  const d2 = s.charCodeAt(2);
  const d3 = s.charCodeAt(3);
  if (d2 < 48 || d2 > 57 || d3 < 48 || d3 > 57) {
    return lead + " INVALID";
  }
  for (let i = 4; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const ok = (c >= 48 && c <= 57) || (c >= 65 && c <= 90);
    if (!ok) return lead + " INVALID";
  }

  // Mod-97 over the rearranged string s[4..] + s[0..4], without
  // ever materialising the huge integer.
  let rem = 0;
  const n = s.length;
  for (let k = 0; k < n; k++) {
    const c = s.charCodeAt(k < n - 4 ? k + 4 : k - (n - 4));
    if (c >= 48 && c <= 57) {
      rem = (rem * 10 + (c - 48)) % 97;
    } else {
      rem = (rem * 100 + (c - 55)) % 97; // A=10 .. Z=35
    }
  }
  return lead + (rem === 1 ? " VALID" : " INVALID");
}

function processText(content: string): string {
  if (content === "") return "";
  const lines = content.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  if (lines.length === 0) return "";
  const out: string[] = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) out[i] = verdict(lines[i]);
  return out.join("\n") + "\n";
}

function main(): void {
  const inputDir = "/input";
  const outputDir = "/output";
  if (existsSync(inputDir)) {
    const files = readdirSync(inputDir)
      .filter((f: string) => f.endsWith(".in"))
      .sort();
    if (files.length > 0) {
      mkdirSync(outputDir, { recursive: true });
      for (const file of files) {
        const name = file.slice(0, -3);
        const content = readFileSync(join(inputDir, file), "utf-8");
        writeFileSync(join(outputDir, name + ".out"), processText(content), "utf-8");
      }
      return;
    }
  }
  // Fallback: stdin -> stdout (the public sample runs this way).
  const data = readFileSync(0, "utf-8");
  process.stdout.write(processText(data));
}

main();

// First to pass: JSONL object filter.
//
// Keep exactly the lines that parse, per RFC 8259, as a single JSON
// value whose top level is an object, writing each kept line's bytes
// unchanged followed by one LF. Everything else is dropped.
//
// Working on the raw bytes is what makes "unchanged" easy to honour:
// lines are cut at LF bytes only (a CR stays part of its line, as the
// brief's JSON white space allows, and is written back with it), and
// a kept line is copied from the input buffer rather than re-encoded,
// so spacing, escapes, number forms, repeated keys and key order all
// survive byte for byte. JSON.parse decides validity: it takes
// exactly what the RFC grammar takes -- 1e400 and "\ud800" included,
// 01, +1, NaN, raw tabs inside strings and trailing commas refused.
// The value still has to be an object, so arrays, strings, numbers,
// booleans and null are dropped even though they parse.
// An empty input has no lines and gives an empty output file, and a
// final line with no LF is judged like any other.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDirectory = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDirectory)[0];
const input = readFileSync(inputDirectory + "/" + inputName);
const kept = [];
const newline = Buffer.from("\n");

let lineStart = 0;
for (let i = 0; i <= input.length; i++) {
  const atEnd = i === input.length;
  if (!atEnd && input[i] !== 0x0a) continue;
  if (atEnd && lineStart === input.length) break;
  const line = input.subarray(lineStart, i);
  lineStart = i + 1;
  let value;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    continue;
  }
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    kept.push(line, newline);
  }
}

const outputName = inputName.replace(/\.in$/, ".out");
writeFileSync(outputDirectory + "/" + outputName, Buffer.concat(kept));

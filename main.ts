// CSV column count: for every LF-ended line of the one input file, write
// 1 + the number of commas that stand outside double-quoted sections.
// Scanner, to the letter: a double-quote toggles the quoted flag, except
// that a double-quote immediately followed by another double-quote while
// inside quotes consumes both as one literal quote and leaves the flag on.
// A comma while the flag is off ends the current field and starts the next.
// The flag resets at every LF. Only the bytes 0x2C (comma), 0x22 (quote)
// and 0x0A (LF) mean anything, so the scan runs on raw bytes and every
// other byte of the UTF-8 text passes through untouched.
const fs = require("node:fs");
const path = require("node:path");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(inDir).find((n) => n.endsWith(".in"));
const data = fs.readFileSync(path.join(inDir, name));

// One plain decimal count per input line, collected in input order; the
// join below adds exactly one LF after each count and nothing else.
const answers = [];
let fields = 1;
let quoted = false;
for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 0x0a) {
    answers.push(fields);
    fields = 1;
    quoted = false;
  } else if (b === 0x22) {
    if (quoted && data[i + 1] === 0x22) {
      i++; // doubled quote inside quotes: one literal quote, flag stays on
    } else {
      quoted = !quoted;
    }
  } else if (b === 0x2c && !quoted) {
    fields++;
  }
}
// Every line ends with an LF, so nothing is owed after the loop; if a file
// ever lacked the final LF, its last partial line still gets its count.
if (data.length > 0 && data[data.length - 1] !== 0x0a) {
  answers.push(fields);
}

fs.mkdirSync(outDir, { recursive: true });
const outName = name.slice(0, -3) + ".out";
fs.writeFileSync(path.join(outDir, outName), answers.join("\n") + (answers.length ? "\n" : ""));

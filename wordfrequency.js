const fs = require("fs");
const path = require("path");
const readline = require("readline");

const SAMPLE_TEXT = `
The quick brown fox jumps over the lazy dog.
The dog barked at the fox, but the fox ran away quickly.
A quick brown dog outpaced a lazy fox.
JavaScript is a powerful language. Python is also a powerful language.
Learning to code is fun. Coding every day makes you better and better.
`;

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "is", "are", "was",
  "were", "to", "of", "in", "it", "at", "on", "for", "with",
  "this", "that", "you", "i", "he", "she", "we", "they", "also"
]);

function countWords(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));

  const freq = {};
  for (const word of words) {
    freq[word] = (freq[word] || 0) + 1;
  }
  return freq;
}

function displayTable(freq, topN = 15) {
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, topN);
  const maxCount = sorted[0][1];

  console.log(`\n--- Top ${topN} Words ---`);
  console.log(`${"Rank".padEnd(5)} ${"Word".padEnd(15)} ${"Count".padStart(6)}  Bar`);
  console.log("-".repeat(50));

  sorted.forEach(([word, count], i) => {
    const bar = "█".repeat(Math.round((count / maxCount) * 20));
    console.log(`${String(i + 1).padEnd(5)} ${word.padEnd(15)} ${String(count).padStart(6)}  ${bar}`);
  });

  const total = Object.values(freq).reduce((s, c) => s + c, 0);
  const unique = Object.keys(freq).length;
  console.log("-".repeat(50));
  console.log(`Total words (filtered): ${total}  |  Unique: ${unique}`);
}

function saveResults(freq, outputPath) {
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  const lines = ["WORD FREQUENCY REPORT", "=".repeat(30), `${"Word".padEnd(20)} Count`, "-".repeat(30)];
  sorted.forEach(([word, count]) => lines.push(`${word.padEnd(20)} ${count}`));
  lines.push("-".repeat(30));
  lines.push(`Total unique words: ${sorted.length}`);

  fs.writeFileSync(outputPath, lines.join("\n"));
  console.log(`\n✅  Results saved to '${outputPath}'`);
}

async function askSave() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => {
    rl.question("\nSave results to file? (yes/no): ", (ans) => {
      rl.close();
      res(ans.trim().toLowerCase() === "yes");
    });
  });
}

async function main() {
  const inputFile = process.argv[2] || "sample_text.txt";

  if (!fs.existsSync(inputFile)) {
    if (inputFile === "sample_text.txt") {
      fs.writeFileSync(inputFile, SAMPLE_TEXT);
      console.log(`📄  Sample file created: '${inputFile}'`);
    } else {
      console.log(`❌  File not found: '${inputFile}'`);
      process.exit(1);
    }
  }

  console.log("\n==============================");
  console.log("     WORD FREQUENCY COUNTER   ");
  console.log("==============================");
  console.log(`📂  Reading: '${inputFile}'`);

  const text = fs.readFileSync(inputFile, "utf8");
  const freq = countWords(text);

  if (Object.keys(freq).length === 0) {
    console.log("⚠  No words found in file.");
    return;
  }

  displayTable(freq);

  if (await askSave()) {
    const outFile = path.basename(inputFile, path.extname(inputFile)) + "_frequency.txt";
    saveResults(freq, outFile);
  }
}

main();

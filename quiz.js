const readline = require("readline");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, res));

const QUESTIONS = [
  {
    q: "What does 'typeof null' return in JavaScript?",
    options: ["null", "undefined", "object", "string"],
    answer: 2,
  },
  {
    q: "Which method adds an element to the END of an array?",
    options: ["shift()", "unshift()", "pop()", "push()"],
    answer: 3,
  },
  {
    q: "What is the output of: console.log(0.1 + 0.2 === 0.3)?",
    options: ["true", "false", "undefined", "Error"],
    answer: 1,
  },
  {
    q: "Which keyword declares a block-scoped variable?",
    options: ["var", "int", "let", "def"],
    answer: 2,
  },
  {
    q: "What does JSON stand for?",
    options: [
      "Java Serialized Object Notation",
      "JavaScript Object Notation",
      "JavaScript Oriented Network",
      "Java Standard Output Node",
    ],
    answer: 1,
  },
  {
    q: "Which of these is NOT a JavaScript data type?",
    options: ["Boolean", "Symbol", "Float", "BigInt"],
    answer: 2,
  },
  {
    q: "What will 'console.log(typeof [])' print?",
    options: ["array", "list", "object", "undefined"],
    answer: 2,
  },
  {
    q: "Which method removes the FIRST element of an array?",
    options: ["pop()", "shift()", "slice()", "splice()"],
    answer: 1,
  },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function grade(score, total) {
  const pct = (score / total) * 100;
  if (pct === 100) return "🏆 Perfect score!";
  if (pct >= 75)  return "✅ Great job!";
  if (pct >= 50)  return "👍 Not bad!";
  return "📚 Keep studying!";
}

async function runQuiz(questions) {
  let score = 0;
  const results = [];

  for (let i = 0; i < questions.length; i++) {
    const { q, options, answer } = questions[i];

    console.log(`\nQ${i + 1}/${questions.length}: ${q}`);
    options.forEach((opt, idx) => console.log(`  ${idx + 1}. ${opt}`));

    let chosen;
    while (true) {
      const input = await ask("Your answer (1–4): ");
      const num = parseInt(input);
      if (num >= 1 && num <= 4) { chosen = num - 1; break; }
      console.log("⚠  Enter a number between 1 and 4.");
    }

    const correct = chosen === answer;
    if (correct) {
      score++;
      console.log("✅  Correct!");
    } else {
      console.log(`❌  Wrong! The answer was: ${options[answer]}`);
    }

    results.push({ q, chosen: options[chosen], correct: options[answer], isCorrect: correct });
  }

  return { score, results };
}

async function main() {
  console.log("\n==============================");
  console.log("      JAVASCRIPT QUIZ GAME    ");
  console.log("==============================");

  let playing = true;
  while (playing) {
    const questions = shuffle(QUESTIONS).slice(0, 5);

    console.log(`\n5 questions. No time limit. Good luck!\n`);
    const { score, results } = await runQuiz(questions);

    console.log("\n==============================");
    console.log("          YOUR RESULTS        ");
    console.log("==============================");
    results.forEach((r, i) => {
      const icon = r.isCorrect ? "✅" : "❌";
      console.log(`${icon} Q${i + 1}: ${r.q}`);
      if (!r.isCorrect) console.log(`     Your answer: ${r.chosen}  |  Correct: ${r.correct}`);
    });

    console.log(`\nScore: ${score}/5  —  ${grade(score, 5)}`);

    const again = await ask("\nPlay again? (yes/no): ");
    playing = again.trim().toLowerCase() === "yes";
  }

  console.log("\nThanks for playing! Goodbye. 👋");
  rl.close();
}

main();

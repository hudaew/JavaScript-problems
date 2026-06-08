const readline = require("readline");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, res));

async function playRound() {
  const secret = Math.floor(Math.random() * 100) + 1;
  let attempts = 0;
  const maxAttempts = 7;

  console.log("\n==============================");
  console.log("     NUMBER GUESSING GAME     ");
  console.log("==============================");
  console.log(`Guess the number between 1–100. You have ${maxAttempts} attempts.\n`);

  while (attempts < maxAttempts) {
    const input = await ask(`Attempt ${attempts + 1}/${maxAttempts} — Your guess: `);
    const guess = parseInt(input);

    if (isNaN(guess) || guess < 1 || guess > 100) {
      console.log("⚠  Please enter a number between 1 and 100.");
      continue;
    }

    attempts++;

    if (guess === secret) {
      console.log(`\n✅  Correct! You got it in ${attempts} attempt(s)!`);
      return;
    } else if (guess < secret) {
      console.log(`📈  Too low!  ${maxAttempts - attempts} attempt(s) left.`);
    } else {
      console.log(`📉  Too high! ${maxAttempts - attempts} attempt(s) left.`);
    }
  }

  console.log(`\n💀  Out of attempts! The number was: ${secret}`);
}

async function main() {
  let playing = true;
  while (playing) {
    await playRound();
    const again = await ask("\nPlay again? (yes/no): ");
    playing = again.trim().toLowerCase() === "yes";
  }
  console.log("Thanks for playing! Goodbye.");
  rl.close();
}

main();

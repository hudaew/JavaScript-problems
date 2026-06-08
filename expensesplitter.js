
const readline = require("readline");
const fs = require("fs");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, res));

async function getNames() {
  const input = await ask("Enter names of people (comma-separated): ");
  return input.split(",").map((n) => n.trim()).filter((n) => n.length > 0);
}

async function addExpenses(people) {
  const expenses = [];
  console.log("\nAdd expenses. Type 'done' when finished.");
  console.log(`People: ${people.join(", ")}\n`);

  while (true) {
    const desc = await ask("Expense description (or 'done'): ");
    if (desc.trim().toLowerCase() === "done") break;

    const amtInput = await ask("Amount ($): ");
    const amount = parseFloat(amtInput);
    if (isNaN(amount) || amount <= 0) {
      console.log("⚠  Invalid amount. Try again.");
      continue;
    }

    console.log(`Who paid? (${people.join(" / ")})`);
    const payer = await ask("Paid by: ");
    if (!people.includes(payer.trim())) {
      console.log(`⚠  '${payer.trim()}' is not in the group.`);
      continue;
    }

    expenses.push({ desc: desc.trim(), amount, payer: payer.trim() });
    console.log(`✅  Added: ${desc.trim()} — $${amount.toFixed(2)} paid by ${payer.trim()}\n`);
  }

  return expenses;
}

function calculate(people, expenses) {
  const paid = {};
  people.forEach((p) => (paid[p] = 0));
  expenses.forEach((e) => (paid[e.payer] += e.amount));

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const share = total / people.length;

  const balances = {};
  people.forEach((p) => (balances[p] = paid[p] - share));

  return { total, share, paid, balances };
}

function showSummary(people, expenses, result) {
  const { total, share, paid, balances } = result;

  console.log("\n==============================");
  console.log("        EXPENSE SUMMARY       ");
  console.log("==============================");
  console.log(`${"Description".padEnd(22)} ${"Paid By".padEnd(12)} ${"Amount".padStart(8)}`);
  console.log("-".repeat(44));
  expenses.forEach((e) => {
    console.log(`${e.desc.padEnd(22)} ${e.payer.padEnd(12)} $${e.amount.toFixed(2).padStart(7)}`);
  });
  console.log("-".repeat(44));
  console.log(`${"TOTAL".padEnd(34)} $${total.toFixed(2).padStart(7)}`);
  console.log(`${"Each person owes".padEnd(34)} $${share.toFixed(2).padStart(7)}`);

  console.log("\n--- Who owes whom ---");
  const debtors = people.filter((p) => balances[p] < -0.01).sort((a, b) => balances[a] - balances[b]);
  const creditors = people.filter((p) => balances[p] > 0.01).sort((a, b) => balances[b] - balances[a]);

  const dArr = debtors.map((p) => ({ name: p, amt: -balances[p] }));
  const cArr = creditors.map((p) => ({ name: p, amt: balances[p] }));

  let i = 0, j = 0;
  const settlements = [];
  while (i < dArr.length && j < cArr.length) {
    const payment = Math.min(dArr[i].amt, cArr[j].amt);
    settlements.push(`  ${dArr[i].name} → ${cArr[j].name}: $${payment.toFixed(2)}`);
    dArr[i].amt -= payment;
    cArr[j].amt -= payment;
    if (dArr[i].amt < 0.01) i++;
    if (cArr[j].amt < 0.01) j++;
  }

  if (settlements.length === 0) console.log("  Everyone is even! 🎉");
  else settlements.forEach((s) => console.log(s));

  return settlements;
}

async function saveResult(people, expenses, result, settlements) {
  const lines = [
    "GROUP EXPENSE REPORT",
    "====================",
    ...expenses.map((e) => `${e.desc} | $${e.amount.toFixed(2)} | Paid by ${e.payer}`),
    "",
    `Total: $${result.total.toFixed(2)}`,
    `Per person: $${result.share.toFixed(2)}`,
    "",
    "Settlements:",
    ...(settlements.length ? settlements : ["Everyone is even!"]),
  ];

  const filename = "expense_report.txt";
  fs.writeFileSync(filename, lines.join("\n"));
  console.log(`\n✅  Report saved to '${filename}'`);
}

async function main() {
  console.log("\n==============================");
  console.log("    GROUP EXPENSE SPLITTER    ");
  console.log("==============================");

  const people = await getNames();
  if (people.length < 2) {
    console.log("⚠  Need at least 2 people.");
    rl.close();
    return;
  }

  const expenses = await addExpenses(people);
  if (expenses.length === 0) {
    console.log("No expenses entered.");
    rl.close();
    return;
  }

  const result = calculate(people, expenses);
  const settlements = showSummary(people, expenses, result);

  const save = await ask("\nSave report to file? (yes/no): ");
  if (save.trim().toLowerCase() === "yes") await saveResult(people, expenses, result, settlements);

  rl.close();
}

main();

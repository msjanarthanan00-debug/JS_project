const PASS_MARK = 40;
const STORAGE_KEY = "gradeResults";

const $ = (id) => document.getElementById(id);
const form = $("gradeForm");
let results = load();

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  } catch {
    $("error").textContent = "Your browser could not save the results.";
  }
}

// Add one "subject + marks" input row
function addSubject(subject = "") {
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML = `
    <input class="subject" aria-label="Subject name" placeholder="Subject">
    <input class="marks" aria-label="Marks" type="number" min="0" max="100" placeholder="Marks">
    <button type="button" class="plain" aria-label="Remove subject">✕</button>`;
  row.querySelector(".subject").value = subject;
  row.querySelector("button").onclick = () => {
    if ($("subjects").children.length > 1) row.remove();
  };
  $("subjects").appendChild(row);
}

function resetSubjects() {
  $("subjects").innerHTML = "";
  ["Tamil", "English", "Maths", "Science", "Social Science"].forEach(addSubject);
}

function getGrade(percentage) {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  if (percentage >= PASS_MARK) return "E";
  return "F";
}

// Read and validate the form; throws an Error with a helpful message
function readForm() {
  const name = $("name").value.trim();
  const roll = $("roll").value.trim();
  if (!name || !roll) throw new Error("Enter the student name and roll number.");

  const subjects = [...document.querySelectorAll(".row")].map((row) => {
    const subject = row.querySelector(".subject").value.trim();
    const text = row.querySelector(".marks").value;
    const marks = Number(text);
    if (!subject) throw new Error("Enter a name for every subject.");
    if (text === "" || marks < 0 || marks > 100) {
      throw new Error(`Enter marks from 0 to 100 for ${subject}.`);
    }
    return { subject, marks };
  });

  return { name, roll, subjects };
}

function calculate({ name, roll, subjects }) {
  const total = subjects.reduce((sum, s) => sum + s.marks, 0);
  const max = subjects.length * 100;
  const percentage = (total / max) * 100;
  const failed = subjects.filter((s) => s.marks < PASS_MARK).map((s) => s.subject);
  const passed = failed.length === 0;
  const sorted = [...subjects].sort((a, b) => b.marks - a.marks);

  return {
    name, roll, total, max, percentage, passed, failed,
    grade: passed ? getGrade(percentage) : "F",
    best: sorted[0],
    worst: sorted[sorted.length - 1],
  };
}

function showResult(r) {
  $("rName").textContent = `${r.name} (Roll ${r.roll})`;
  $("rSummary").textContent =
    `Total ${r.total} / ${r.max}, ${r.percentage.toFixed(2)}%. ` +
    (r.passed ? "Passed." : `Failed in ${r.failed.join(", ")}.`);
  $("rBest").textContent =
    `Highest: ${r.best.subject} (${r.best.marks}). Lowest: ${r.worst.subject} (${r.worst.marks}).`;
  $("stamp").textContent = r.grade;
  $("stamp").className = r.passed ? "pass" : "fail";
  $("result").hidden = false;
}

function renderTable() {
  $("rows").innerHTML = "";
  results.forEach((r, index) => {
    const tr = document.createElement("tr");
    [r.roll, r.name, `${r.total}/${r.max}`, r.percentage.toFixed(2), r.grade, r.passed ? "Pass" : "Fail"]
      .forEach((value) => (tr.insertCell().textContent = value));
    const button = document.createElement("button");
    button.textContent = "Delete";
    button.className = "plain";
    button.onclick = () => {
      results.splice(index, 1);
      save();
      renderTable();
    };
    tr.insertCell().appendChild(button);
    $("rows").appendChild(tr);
  });
  $("table").hidden = results.length === 0;
  $("empty").hidden = results.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  $("error").textContent = "";
  try {
    const result = calculate(readForm());
    // Same roll number replaces the old entry
    const i = results.findIndex((r) => r.roll === result.roll);
    if (i >= 0) results[i] = result;
    else results.push(result);
    showResult(result);
    renderTable();
    save();
  } catch (error) {
    $("error").textContent = error.message;
    $("result").hidden = true;
  }
});

form.addEventListener("reset", () => {
  resetSubjects();
  $("error").textContent = "";
  $("result").hidden = true;
});

$("addSubject").onclick = () => addSubject();

resetSubjects();
renderTable();

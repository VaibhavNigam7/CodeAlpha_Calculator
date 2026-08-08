const display = document.getElementById("display");
const expression = document.getElementById("expression");
const keys = document.querySelector(".keys");
const themeToggle = document.getElementById("themeToggle");

let current = "0";
let previous = null;
let operator = null;
let waitingForOperand = false;
let lastExpression = "";

function updateDisplay() {
  display.textContent = current;
  expression.textContent = lastExpression;
}

function inputDigit(digit) {
  if (waitingForOperand) {
    current = digit;
    waitingForOperand = false;
  } else {
    current = current === "0" ? digit : current + digit;
  }
  lastExpression = "";
  updateDisplay();
}

function inputDecimal() {
  if (waitingForOperand) {
    current = "0.";
    waitingForOperand = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function calculate(a, b, op) {
  const x = Number(a);
  const y = Number(b);

  if (op === "+") return x + y;
  if (op === "-") return x - y;
  if (op === "*") return x * y;
  if (op === "/") return y === 0 ? null : x / y;
}

function chooseOperator(nextOperator) {
  const inputValue = Number(current);

  if (operator && waitingForOperand) {
    operator = nextOperator;
    lastExpression = `${format(previous)} ${symbol(nextOperator)}`;
    updateDisplay();
    return;
  }

  if (previous === null) {
    previous = inputValue;
  } else if (operator) {
    const result = calculate(previous, inputValue, operator);

    if (result === null) {
      showError("Cannot divide by zero");
      return;
    }

    current = format(result);
    previous = result;
  }

  operator = nextOperator;
  waitingForOperand = true;
  lastExpression = `${format(previous)} ${symbol(nextOperator)}`;
  updateDisplay();
}

function equals() {
  if (operator === null || previous === null) return;

  const result = calculate(previous, Number(current), operator);

  if (result === null) {
    showError("Cannot divide by zero");
    return;
  }

  lastExpression = `${format(previous)} ${symbol(operator)} ${format(current)} =`;
  current = format(result);
  previous = null;
  operator = null;
  waitingForOperand = true;
  updateDisplay();
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  waitingForOperand = false;
  lastExpression = "";
  updateDisplay();
}

function deleteLast() {
  if (waitingForOperand) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
  updateDisplay();
}

function percent() {
  current = format(Number(current) / 100);
  updateDisplay();
}

function format(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "Error";
  return String(parseFloat(n.toFixed(12)));
}

function symbol(op) {
  return ({"+":"+","-":"−","*":"×","/":"÷"})[op] || op;
}

function showError(message) {
  current = "Error";
  lastExpression = message;
  previous = null;
  operator = null;
  waitingForOperand = true;
  updateDisplay();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const value = button.dataset.value;
  const action = button.dataset.action;

  if (value !== undefined) {
    if (/^\d$/.test(value)) inputDigit(value);
    else if (value === ".") inputDecimal();
    else chooseOperator(value);
    return;
  }

  if (action === "clear") clearAll();
  if (action === "delete") deleteLast();
  if (action === "percent") percent();
  if (action === "equals") equals();
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^\d$/.test(key)) inputDigit(key);
  else if (key === ".") inputDecimal();
  else if (["+", "-", "*", "/"].includes(key)) chooseOperator(key);
  else if (key === "Enter" || key === "=") {
    event.preventDefault();
    equals();
  } else if (key === "Backspace") deleteLast();
  else if (key === "Escape") clearAll();
  else if (key === "%") percent();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.textContent = document.body.classList.contains("light") ? "☾" : "☼";
});

updateDisplay();

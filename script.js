const display = document.querySelector("#display");
const keypad = document.querySelector("#keypad");
const storageKey = "simple-calculator-expression";
let expression = localStorage.getItem(storageKey) || "";

function render() {
  display.textContent = expression || "0";
  localStorage.setItem(storageKey, expression);
}

function calculate(source) {
  const tokens = source.match(/(?:\d+\.?\d*|\.\d+)|[+\-*/]/g) ?? [];
  let position = 0;

  function parsePrimary() {
    if (tokens[position] === "-") {
      position += 1;
      return -parsePrimary();
    }

    const token = tokens[position];
    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
      throw new Error("Enter a complete calculation.");
    }

    position += 1;
    return Number(token);
  }

  function parseTerm() {
    let value = parsePrimary();

    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position];
      position += 1;
      const next = parsePrimary();

      if (operator === "/" && next === 0) {
        throw new Error("Cannot divide by zero.");
      }

      value = operator === "*" ? value * next : value / next;
    }

    return value;
  }

  function parseExpression() {
    let value = parseTerm();

    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position];
      position += 1;
      const next = parseTerm();
      value = operator === "+" ? value + next : value - next;
    }

    return value;
  }

  if (tokens.length === 0) {
    throw new Error("Enter a calculation first.");
  }

  const result = parseExpression();
  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error("That calculation is not valid.");
  }

  return Number(result.toPrecision(12));
}

function enterValue(value) {
  const isOperator = /^[+\-*/]$/.test(value);
  const lastCharacter = expression.at(-1);

  if (value === ".") {
    const currentNumber = expression.split(/[+\-*/]/).at(-1) ?? "";
    if (currentNumber.includes(".")) return;
    expression += currentNumber ? "." : "0.";
  } else if (isOperator) {
    if (!expression && value !== "-") return;
    if (/^[+\-*/]$/.test(lastCharacter ?? "")) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else {
    expression += value;
  }

  render();
}

function handleAction(action) {
  if (action === "clear") {
    expression = "";
  } else if (action === "delete") {
    expression = expression.slice(0, -1);
  } else if (action === "equals") {
    try {
      expression = String(calculate(expression));
    } catch (error) {
      display.textContent =
        error instanceof Error ? error.message : "Unable to calculate.";
      expression = "";
      return;
    }
  }

  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action) {
    handleAction(button.dataset.action);
  } else if (button.dataset.value) {
    enterValue(button.dataset.value);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.+\-*/]$/.test(event.key)) {
    enterValue(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    handleAction("equals");
  } else if (event.key === "Backspace") {
    handleAction("delete");
  } else if (event.key === "Escape") {
    handleAction("clear");
  }
});

render();

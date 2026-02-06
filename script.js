
// ----- 1) Fonctions de base -----
function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }

function divide(a, b) {
  if (b === 0) return "Nice try";
  return a / b;
}

function operate(op, a, b) {
  switch (op) {
    case "+": return add(a, b);
    case "-":
    case "−": return subtract(a, b);
    case "*":
    case "×": return multiply(a, b);
    case "/":
    case "÷": return divide(a, b);
    default: return null;
  }
}

// ----- 2) DOM -----
const display = document.querySelector("#display");
const keys = document.querySelector(".keys");

// ----- 3) État -----
let firstNumber = null;      // number | null
let operator = null;         // string | null
let secondNumber = "";       // string (on construit les digits)
let justEvaluated = false;   // quand on vient d'afficher un résultat

// ----- 4) Helpers display -----
function updateDisplay(value) {
  display.textContent = value === "" ? "0" : String(value);
}

function formatResult(result) {
  if (typeof result === "string") return result; // ex: "Nice try"
  if (!Number.isFinite(result)) return "Error";
  // arrondir pour éviter les longs décimaux qui débordent
  return Number.isInteger(result) ? String(result) : String(+result.toFixed(8));
}

function clearAll() {
  firstNumber = null;
  operator = null;
  secondNumber = "";
  justEvaluated = false;
  updateDisplay("0");
}

function appendDigit(digit) {
  // Si un résultat est affiché et que l’utilisateur tape un chiffre => nouveau calcul
  if (justEvaluated) clearAll();

  if (secondNumber === "0") secondNumber = "";
  secondNumber += digit;
  updateDisplay(secondNumber);
}

function setOperator(nextOp) {
  // Si on n'a rien tapé, ignorer (évite les cas bizarres)
  if (secondNumber === "" && firstNumber === null) return;

  // Si on a déjà firstNumber + operator + secondNumber => on calcule avant de changer d'opérateur
  if (firstNumber !== null && operator !== null && secondNumber !== "") {
    const result = operate(operator, firstNumber, Number(secondNumber));
    const formatted = formatResult(result);
    updateDisplay(formatted);

    if (typeof result === "number") {
      firstNumber = result;
    } else {
      // erreur type "Nice try" -> on reset pour repartir proprement
      firstNumber = null;
    }

    secondNumber = "";
    justEvaluated = true; // on vient d'afficher un résultat
  } else if (firstNumber === null && secondNumber !== "") {
    // premier opérateur après saisie du 1er nombre
    firstNumber = Number(secondNumber);
    secondNumber = "";
  }

  operator = nextOp;       // si opérateurs consécutifs: on remplace juste l'opérateur (pas de calcul)
  justEvaluated = false;   // on attend le second nombre
}

function evaluate() {
  if (firstNumber === null || operator === null || secondNumber === "") return; // évite "=" trop tôt [page:0]

  const result = operate(operator, firstNumber, Number(secondNumber));
  const formatted = formatResult(result);
  updateDisplay(formatted);

  // préparer le chaînage: résultat devient firstNumber
  if (typeof result === "number") {
    firstNumber = result;
  } else {
    firstNumber = null;
  }

  operator = null;
  secondNumber = "";
  justEvaluated = true;
}

// init
updateDisplay("0");

// ----- 5) Events -----
keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.action === "clear") {
    clearAll();
    return;
  }

  if (btn.dataset.action === "equals") {
    evaluate();
    return;
  }

  if (btn.dataset.digit !== undefined) {
    appendDigit(btn.dataset.digit);
    return;
  }

  if (btn.dataset.operator !== undefined) {
    setOperator(btn.dataset.operator);
  }
});


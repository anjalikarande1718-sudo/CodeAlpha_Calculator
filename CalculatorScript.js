const result = document.getElementById("result");
const previous = document.getElementById("previous");
const historyList = document.getElementById("historyList");

let expression = "";
let history = [];

function updateDisplay() {
    result.value = expression || "0";
}

function appendValue(value) {
    const operators = ["+", "-", "*", "/"];

    if (expression === "Error") expression = "";

    const lastChar = expression.slice(-1);

    if (operators.includes(value)) {
        if (expression === "" && value !== "-") return;

        if (operators.includes(lastChar)) {
            expression = expression.slice(0, -1);
        }
    }

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/]/).pop();

        if (currentNumber.includes(".")) return;

        if (currentNumber === "") expression += "0";
    }

    expression += value;
    updateDisplay();
}

function clearDisplay() {
    expression = "";
    previous.textContent = "";
    updateDisplay();
}

function deleteNumber() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

// Safe Arithmetic Parser
function calculateExpression(input) {
    const tokens = input.match(/\d*\.?\d+|[+\-*/%]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid Expression");
    }

    let position = 0;

    function parseNumber() {
        let sign = 1;

        if (tokens[position] === "-") {
            sign = -1;
            position++;
        }

        let value = Number(tokens[position++]) * sign;

        if (!Number.isFinite(value)) {
            throw new Error("Invalid Number");
        }

        while (tokens[position] === "%") {
            value /= 100;
            position++;
        }

        return value;
    }

    function parseTerm() {
        let value = parseNumber();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {
            const operator = tokens[position++];
            const next = parseNumber();

            if (operator === "*") {
                value *= next;
            } else {
                if (next === 0) {
                    throw new Error("Cannot divide by zero");
                }
                value /= next;
            }
        }

        return value;
    }

    function parseExpression() {
        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {
            const operator = tokens[position++];
            const next = parseTerm();

            if (operator === "+") {
                value += next;
            } else {
                value -= next;
            }
        }

        return value;
    }

    const answer = parseExpression();

    if (position !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Invalid Expression");
    }

    return answer;
}

// Display History
function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.textContent = "No calculations yet";
        return;
    }

    history.forEach(function(item) {
        const row = document.createElement("div");
        row.className = "history-item";

        const calculation = document.createElement("span");
        calculation.textContent = item.expression;

        const answer = document.createElement("strong");
        answer.textContent = "= " + item.answer;

        row.append(calculation, answer);
        historyList.appendChild(row);
    });
}

// Clear History
function clearHistory() {
    history = [];
    renderHistory();
}

// Calculate
function calculate() {
    if (!expression) return;

    const originalExpression = expression;

    try {
        const answer = calculateExpression(expression);
        const finalAnswer = Number(answer.toPrecision(12));

        history.unshift({
            expression: originalExpression,
            answer: finalAnswer
        });

        previous.textContent = originalExpression + " =";

        expression = String(finalAnswer);

        updateDisplay();
        renderHistory();

    } catch (error) {
        previous.textContent = error.message;
        expression = "";
        result.value = "Error";
    }
}

// Keyboard Support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        appendValue(key);
    }
    else if (["+", "-", "*", "/", "%"].includes(key)) {
        appendValue(key);
    }
    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }
    else if (key === "Backspace") {
        deleteNumber();
    }
    else if (key === "Escape") {
        clearDisplay();
    }
});
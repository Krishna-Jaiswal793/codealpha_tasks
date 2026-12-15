
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const display = document.getElementById("display");
const expression = document.getElementById("expression");

const keypad = document.querySelector(".calculator-keypad");
const bracketKeypad = document.querySelector(".bracket-keypad");
const themeToggle = document.getElementById("theme-toggle");


// ==========================================
// 2. CALCULATOR VARIABLES
// ==========================================

let currentInput = "0";
let tokens = [];
let shouldStartNewInput = false;
let currentInputEntered = false;
let expressionText = "";
let justCalculated = false;

const operatorSymbols = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
};

const operators = ["+", "-", "*", "/"];

const openingBrackets = ["(", "{", "["];
const closingBrackets = [")", "}", "]"];

const matchingBrackets = {
    "(": ")",
    "{": "}",
    "[": "]"
};


// ==========================================
// 3. UPDATE CALCULATOR DISPLAY
// ==========================================

function updateDisplay() {

    display.textContent = currentInput;
    expression.textContent = expressionText;

}


// ==========================================
// 4. UPDATE EXPRESSION
// ==========================================

function updateExpression() {

    let parts = [...tokens];

    if (currentInputEntered) {
        parts.push(currentInput);
    }

    expressionText = parts.map(part =>
        operatorSymbols[part] || part
    ).join(" ");

    updateDisplay();

}


// ==========================================
// 5. RESET CALCULATOR
// ==========================================

function clearCalculator() {

    currentInput = "0";
    tokens = [];

    shouldStartNewInput = false;
    currentInputEntered = false;

    expressionText = "";
    justCalculated = false;

    updateDisplay();

}


// ==========================================
// 6. ENTER NUMBERS
// ==========================================

function inputDigit(digit) {

    if (currentInput === "Error") {
        clearCalculator();
    }

    if (justCalculated) {
        clearCalculator();
    }

    if (shouldStartNewInput || !currentInputEntered) {

        // Multiplication after a closing bracket.

        if (
            tokens.length > 0 &&
            closingBrackets.includes(tokens[tokens.length - 1])
        ) {
            tokens.push("*");
        }

        currentInput = digit;

        shouldStartNewInput = false;
        currentInputEntered = true;

    } else {

        if (currentInput.replace("-", "").length >= 14) {
            return;
        }

        currentInput += digit;

    }

    updateExpression();

}


// ==========================================
// 7. DECIMAL POINT
// ==========================================

function inputDecimal() {

    if (currentInput === "Error") {
        clearCalculator();
    }

    if (justCalculated) {
        clearCalculator();
    }

    if (shouldStartNewInput || !currentInputEntered) {

        if (
            tokens.length > 0 &&
            closingBrackets.includes(tokens[tokens.length - 1])
        ) {
            tokens.push("*");
        }

        currentInput = "0.";

        shouldStartNewInput = false;
        currentInputEntered = true;

    } else if (!currentInput.includes(".")) {

        currentInput += ".";

    }

    updateExpression();

}


// ==========================================
// 8. FORMAT CALCULATION RESULTS
// ==========================================

function formatNumber(number) {

    if (Object.is(number, -0)) {
        number = 0;
    }

    return Number(number.toPrecision(12)).toString();

}


// ==========================================
// 9. PERFORM ARITHMETIC
// ==========================================

function calculate(a, b, operator) {

    switch (operator) {

        case "+":
            return a + b;

        case "-":
            return a - b;

        case "*":
            return a * b;

        case "/":

            if (b === 0) {
                throw new Error("Cannot divide by zero");
            }

            return a / b;

        default:
            throw new Error("Unknown operator");

    }

}


// ==========================================
// 10. SELECT OPERATOR
// ==========================================

function selectOperator(operator) {

    if (currentInput === "Error") {
        return;
    }

    justCalculated = false;

    if (currentInputEntered) {

        tokens.push(currentInput);

        currentInputEntered = false;
        shouldStartNewInput = true;

    }

    const lastToken = tokens[tokens.length - 1];

    if (operators.includes(lastToken)) {

        // Allow negative numbers after multiplication/division.

        if (
            operator === "-" &&
            (lastToken === "*" || lastToken === "/")
        ) {

            tokens.push("-");

        } else {

            tokens[tokens.length - 1] = operator;

        }

    } else if (openingBrackets.includes(lastToken)) {

        if (operator === "+" || operator === "-") {

            tokens.push(operator);

        } else {

            return;

        }

    } else if (tokens.length === 0) {

        if (operator === "+" || operator === "-") {

            tokens.push(operator);

        } else {

            return;

        }

    } else {

        tokens.push(operator);

    }

    shouldStartNewInput = true;

    updateExpression();

}


// ==========================================
// 11. BRACKET VALIDATION
// ==========================================

function getExpectedClosingBracket() {

    const stack = [];

    for (const token of tokens) {

        if (openingBrackets.includes(token)) {

            stack.push(token);

        } else if (closingBrackets.includes(token)) {

            if (
                stack.length === 0 ||
                matchingBrackets[stack[stack.length - 1]] !== token
            ) {

                return null;

            }

            stack.pop();

        }

    }

    if (stack.length === 0) {
        return null;
    }

    return matchingBrackets[stack[stack.length - 1]];

}


// ==========================================
// 12. INPUT BRACKETS
// ==========================================

function inputBracket(symbol) {

    if (currentInput === "Error") {
        return;
    }

    if (justCalculated && openingBrackets.includes(symbol)) {
        clearCalculator();
    }

    // OPENING BRACKETS

    if (openingBrackets.includes(symbol)) {

        if (currentInputEntered) {

            tokens.push(currentInput);
            tokens.push("*");

            currentInputEntered = false;

        } else if (
            tokens.length > 0 &&
            closingBrackets.includes(tokens[tokens.length - 1])
        ) {

            tokens.push("*");

        }

        tokens.push(symbol);

        currentInput = "0";

        currentInputEntered = false;
        shouldStartNewInput = true;

    }

    // CLOSING BRACKETS

    else if (closingBrackets.includes(symbol)) {

        // Check matching bracket first.

        if (getExpectedClosingBracket() !== symbol) {
            return;
        }

        if (currentInputEntered) {

            tokens.push(currentInput);
            currentInputEntered = false;

        }

        const lastToken = tokens[tokens.length - 1];

        const validOperand =
            lastToken !== undefined &&
            !operators.includes(lastToken) &&
            !openingBrackets.includes(lastToken) &&
            (
                !Number.isNaN(Number(lastToken)) ||
                closingBrackets.includes(lastToken)
            );

        if (!validOperand) {
            updateExpression();
            return;
        }

        tokens.push(symbol);

        currentInput = "0";
        shouldStartNewInput = true;

    }

    justCalculated = false;

    updateExpression();

}


// ==========================================
// 13. BODMAS EXPRESSION EVALUATOR
// ==========================================

function evaluateExpression(expressionTokens) {

    let position = 0;


    function peek() {

        return expressionTokens[position];

    }


    // --------------------------------------
    // NUMBERS AND BRACKETS
    // --------------------------------------

    function parsePrimary() {

        const token = peek();

        if (token === undefined) {

            throw new Error("Incomplete expression");

        }

        // Evaluate a bracketed expression.

        if (openingBrackets.includes(token)) {

            const expectedClosing = matchingBrackets[token];

            position++;

            const value = parseAdditive();

            if (peek() !== expectedClosing) {

                throw new Error("Mismatched or missing closing bracket");

            }

            position++;

            return value;

        }

        // Read a numerical operand.

        if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(token)) {

            position++;

            const value = Number(token);

            if (!Number.isFinite(value)) {

                throw new Error("Invalid number");

            }

            return value;

        }

        throw new Error("Expected a number or opening bracket");

    }


    // --------------------------------------
    // UNARY PLUS AND MINUS
    // --------------------------------------

    function parseUnary() {

        if (peek() === "+") {

            position++;

            return parseUnary();

        }

        if (peek() === "-") {

            position++;

            return -parseUnary();

        }

        return parsePrimary();

    }


    // --------------------------------------
    // MULTIPLICATION AND DIVISION
    // --------------------------------------

    function parseMultiplicative() {

        let value = parseUnary();

        while (peek() === "*" || peek() === "/") {

            const operator = peek();

            position++;

            const right = parseUnary();

            value = calculate(value, right, operator);

            if (!Number.isFinite(value)) {

                throw new Error("Calculation error");

            }

        }

        return value;

    }


    // --------------------------------------
    // ADDITION AND SUBTRACTION
    // --------------------------------------

    function parseAdditive() {

        let value = parseMultiplicative();

        while (peek() === "+" || peek() === "-") {

            const operator = peek();

            position++;

            const right = parseMultiplicative();

            value = calculate(value, right, operator);

            if (!Number.isFinite(value)) {

                throw new Error("Calculation error");

            }

        }

        return value;

    }


    // --------------------------------------
    // EVALUATE COMPLETE EXPRESSION
    // --------------------------------------

    const result = parseAdditive();

    if (position !== expressionTokens.length) {

        throw new Error("Invalid expression or mismatched brackets");

    }

    return {
        result: result
    };

}


// ==========================================
// 14. CALCULATE COMPLETE EXPRESSION
// ==========================================

function calculateResult() {

    const completeExpression = [...tokens];

    if (currentInputEntered) {

        completeExpression.push(currentInput);

    }

    if (completeExpression.length === 0) {
        return;
    }

    // Check bracket pairing.

    const stack = [];

    for (const token of completeExpression) {

        if (openingBrackets.includes(token)) {

            stack.push(token);

        } else if (closingBrackets.includes(token)) {

            if (
                stack.length === 0 ||
                matchingBrackets[stack.pop()] !== token
            ) {

                showError("Mismatched brackets");
                return;

            }

        }

    }

    if (stack.length > 0) {

        showError("Missing closing bracket");
        return;

    }

    try {

        const calculation = evaluateExpression(completeExpression);

        expressionText = completeExpression.map(part =>
            operatorSymbols[part] || part
        ).join(" ") + " =";

        currentInput = formatNumber(calculation.result);

        tokens = [];

        currentInputEntered = true;
        shouldStartNewInput = true;
        justCalculated = true;

        updateDisplay();

    } catch (error) {

        showError(error.message);

    }

}


// ==========================================
// 15. DISPLAY ERRORS
// ==========================================

function showError(message) {

    currentInput = "Error";

    expressionText = message;

    tokens = [];

    shouldStartNewInput = true;
    currentInputEntered = false;
    justCalculated = false;

    updateDisplay();

}


// ==========================================
// 16. DELETE LAST INPUT
// ==========================================

function deleteDigit() {

    if (currentInput === "Error") {

        clearCalculator();
        return;

    }

    if (justCalculated) {

        justCalculated = false;

        currentInputEntered = true;
        shouldStartNewInput = false;

    }

    if (currentInputEntered && !shouldStartNewInput) {

        currentInput = currentInput.slice(0, -1);

        if (
            currentInput === "" ||
            currentInput === "-"
        ) {

            currentInput = "0";
            currentInputEntered = false;

        }

    } else if (tokens.length > 0) {

        tokens.pop();

        currentInput = "0";

        currentInputEntered = false;
        shouldStartNewInput = true;

    } else {

        clearCalculator();
        return;

    }

    updateExpression();

}


// ==========================================
// 17. PERCENTAGE
// ==========================================

function calculatePercentage() {

    if (currentInput === "Error" || !currentInputEntered) {
        return;
    }

    currentInput = formatNumber(Number(currentInput) / 100);

    justCalculated = false;
    shouldStartNewInput = false;

    updateExpression();

}


// ==========================================
// 18. CHANGE NUMBER SIGN
// ==========================================

function changeSign() {

    if (currentInput === "Error" || !currentInputEntered) {
        return;
    }

    if (Number(currentInput) !== 0) {

        currentInput = currentInput.startsWith("-")
            ? currentInput.slice(1)
            : "-" + currentInput;

    }

    justCalculated = false;

    updateExpression();

}


// ==========================================
// 19. CALCULATOR BUTTON EVENTS
// ==========================================

keypad.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    if (button.dataset.number !== undefined) {

        inputDigit(button.dataset.number);
        return;

    }

    if (button.dataset.operator) {

        selectOperator(button.dataset.operator);
        return;

    }

    switch (button.dataset.action) {

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteDigit();
            break;

        case "decimal":
            inputDecimal();
            break;

        case "calculate":
            calculateResult();
            break;

        case "percentage":
            calculatePercentage();
            break;

        case "sign":
            changeSign();
            break;

    }

});


// ==========================================
// 20. BRACKET BUTTON EVENTS
// ==========================================

bracketKeypad.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || button.dataset.symbol === undefined) {
        return;
    }

    inputBracket(button.dataset.symbol);

});


// ==========================================
// 21. DARK MODE / NORMAL MODE
// ==========================================

function toggleTheme() {

    const currentTheme =
        document.documentElement.dataset.theme;

    const newTheme =
        currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = newTheme;

    const isDark = newTheme === "dark";

    themeToggle.textContent =
        isDark ? "Light Mode" : "Dark Mode";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Enable light mode" : "Enable dark mode"
    );

    themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );

}

themeToggle.addEventListener("click", toggleTheme);


// ==========================================
// 22. KEYBOARD SUPPORT
// ==========================================

document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (key >= "0" && key <= "9") {

        inputDigit(key);

    } else if (key === ".") {

        inputDecimal();

    } else if (operators.includes(key)) {

        selectOperator(key);

    } else if ("(){}[]".includes(key) && key.length === 1) {

        inputBracket(key);

    } else if (key === "Enter" || key === "=") {

        event.preventDefault();
        calculateResult();

    } else if (key === "Backspace") {

        event.preventDefault();
        deleteDigit();

    } else if (key === "Escape") {

        clearCalculator();

    } else if (key === "%") {

        calculatePercentage();

    }

});


// ==========================================
// 23. INITIAL DISPLAY
// ==========================================

clearCalculator();


// ==========================================
// 24. BUILT-IN TEST FUNCTION
// ==========================================

function testCalculator() {

    const tests = [
        { tokens: ["2", "+", "3"], expected: 5 },
        { tokens: ["2", "+", "3", "*", "4"], expected: 14 },
        { tokens: ["(", "2", "+", "3", ")", "*", "4"], expected: 20 },
        { tokens: ["{", "2", "+", "[", "3", "*", "4", "]", "}"], expected: 14 },
        { tokens: ["[", "(", "10", "+", "5", ")", "*", "2", "]"], expected: 30 },
        { tokens: ["100", "/", "(", "5", "*", "2", ")"], expected: 10 },
        { tokens: ["2", "+", "3", "*", "(", "4", "+", "2", ")"], expected: 20 },
        { tokens: ["(", "-", "3", ")", "*", "2"], expected: -6 }
    ];

    return tests.map(test => {

        try {

            const actual = evaluateExpression(test.tokens).result;

            return {
                expression: test.tokens.join(" "),
                expected: test.expected,
                actual: actual,
                passed: Math.abs(actual - test.expected) < 1e-10
            };

        } catch (error) {

            return {
                expression: test.tokens.join(" "),
                expected: test.expected,
                error: error.message,
                passed: false
            };

        }

    });

}

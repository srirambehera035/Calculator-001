const historyDisplay = document.getElementById('history');
const currentDisplay = document.getElementById('current');
const keys = document.querySelectorAll('.key');

let currentValue = '0';
let previousValue = '';
let operator = null;
let awaitingNextValue = false;

function updateDisplay() {
  currentDisplay.textContent = currentValue;
  if (operator && previousValue !== '') {
    historyDisplay.textContent = previousValue + ' ' + operator;
  } else {
    historyDisplay.textContent = '';
  }
}

function inputNumber(digit) {
  if (awaitingNextValue) {
    currentValue = digit;
    awaitingNextValue = false;
  } else if (currentValue === '0') {
    currentValue = digit;
  } else {
    if (currentValue.replace('-', '').length < 12) {
      currentValue += digit;
    }
  }
}

function inputDecimal() {
  if (awaitingNextValue) {
    currentValue = '0.';
    awaitingNextValue = false;
    return;
  }
  if (!currentValue.includes('.')) {
    currentValue += '.';
  }
}

function clearAll() {
  currentValue = '0';
  previousValue = '';
  operator = null;
  awaitingNextValue = false;
}

function backspace() {
  if (awaitingNextValue) return;
  if (currentValue.length > 1) {
    currentValue = currentValue.slice(0, -1);
  } else {
    currentValue = '0';
  }
}

function toPercent() {
  currentValue = String(parseFloat(currentValue) / 100);
}

function calculate(a, b, op) {
  const numA = parseFloat(a);
  const numB = parseFloat(b);
  let result = 0;

  if (op === '+') {
    result = numA + numB;
  } else if (op === '−') {
    result = numA - numB;
  } else if (op === '×') {
    result = numA * numB;
  } else if (op === '÷') {
    if (numB === 0) {
      return 'Error';
    }
    result = numA / numB;
  } else {
    return numB;
  }

  if (!Number.isInteger(result)) {
    result = Math.round(result * 1e10) / 1e10;
  }

  return String(result);
}

function chooseOperator(nextOperator) {
  if (operator && awaitingNextValue) {
    operator = nextOperator;
    updateDisplay();
    return;
  }

  if (previousValue === '') {
    previousValue = currentValue;
  } else if (operator) {
    const result = calculate(previousValue, currentValue, operator);
    currentValue = result;
    previousValue = result;
  }

  awaitingNextValue = true;
  operator = nextOperator;
}

function handleEquals() {
  if (operator === null || awaitingNextValue) return;
  const result = calculate(previousValue, currentValue, operator);
  currentValue = result;
  previousValue = '';
  operator = null;
  awaitingNextValue = true;
}

function pressFeedback(button) {
  button.classList.add('pressed');
  setTimeout(function () {
    button.classList.remove('pressed');
  }, 90);
}

for (const button of keys) {
  button.addEventListener('click', function () {
    const action = button.dataset.action;
    const value = button.dataset.value;

    pressFeedback(button);

    if (action === 'number') {
      inputNumber(value);
    } else if (action === 'decimal') {
      inputDecimal();
    } else if (action === 'operator') {
      chooseOperator(value);
    } else if (action === 'equals') {
      handleEquals();
    } else if (action === 'clear') {
      clearAll();
    } else if (action === 'backspace') {
      backspace();
    } else if (action === 'percent') {
      toPercent();
    }

    updateDisplay();
  });
}

document.addEventListener('keydown', function (event) {
  const key = event.key;
  let matchedButton = null;

  if (key >= '0' && key <= '9') {
    inputNumber(key);
    matchedButton = document.querySelector('[data-action="number"][data-value="' + key + '"]');
  } else if (key === '.') {
    inputDecimal();
    matchedButton = document.querySelector('[data-action="decimal"]');
  } else if (key === '+' || key === '-' || key === '*' || key === '/') {
    const opMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    chooseOperator(opMap[key]);
    matchedButton = document.querySelector('[data-value="' + opMap[key] + '"]');
  } else if (key === 'Enter' || key === '=') {
    handleEquals();
    matchedButton = document.querySelector('[data-action="equals"]');
  } else if (key === 'Backspace') {
    backspace();
    matchedButton = document.querySelector('[data-action="backspace"]');
  } else if (key === 'Escape') {
    clearAll();
    matchedButton = document.querySelector('[data-action="clear"]');
  } else if (key === '%') {
    toPercent();
    matchedButton = document.querySelector('[data-action="percent"]');
  } else {
    return;
  }

  event.preventDefault();
  if (matchedButton) pressFeedback(matchedButton);
  updateDisplay();
});

updateDisplay();

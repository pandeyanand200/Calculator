let currentInput = '0';
  let expression = '';
  let justCalc = false;

  const resultEl = document.getElementById('result');
  const exprEl = document.getElementById('expression');

  function updateDisplay() {
    resultEl.textContent = currentInput;
    exprEl.textContent = expression;
  }

  function addRipple(e) {
    const btn = e.currentTarget;
    const r = document.createElement('span');
    r.classList.add('ripple');
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = size + 'px';
    r.style.left = (e.clientX - rect.left - size/2) + 'px';
    r.style.top = (e.clientY - rect.top - size/2) + 'px';
    btn.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  }

  document.querySelectorAll('button').forEach(btn => btn.addEventListener('click', addRipple));

  function popAnim() {
    resultEl.classList.remove('pop');
    void resultEl.offsetWidth;
    resultEl.classList.add('pop');
  }

  function inputNum(n) {
    if (justCalc) { expression = ''; currentInput = n; justCalc = false; }
    else currentInput = (currentInput === '0') ? n : currentInput + n;
    updateDisplay();
  }

  function inputDot() {
    if (justCalc) { currentInput = '0.'; expression = ''; justCalc = false; }
    else if (!currentInput.includes('.')) currentInput += '.';
    updateDisplay();
  }

  function inputOp(op) {
    justCalc = false;
    expression = (expression || currentInput) + ' ' + opSymbol(op) + ' ';
    // Store raw op in hidden var
    lastOp = op;
    rawExpr = (rawExpr || currentInput) + op;
    currentInput = '0';
    updateDisplay();
  }

  let lastOp = '';
  let rawExpr = '';

  function opSymbol(op) {
    return op === '*' ? '×' : op === '/' ? '÷' : op;
  }

  function clearAll() {
    currentInput = '0'; expression = ''; rawExpr = ''; lastOp = ''; justCalc = false;
    resultEl.classList.remove('error');
    updateDisplay();
  }

  function clearEntry() {
    currentInput = '0';
    resultEl.classList.remove('error');
    updateDisplay();
  }

  function calculate() {
    try {
      const fullExpr = (rawExpr || '') + currentInput;
      if (!fullExpr) return;
      // Safe evaluate
      let res = Function('"use strict"; return (' + fullExpr.replace(/÷/g,'/').replace(/×/g,'*') + ')')();
      if (!isFinite(res)) throw new Error('Cannot divide by zero');
      expression = fullExpr.replace(/\*/g,'×').replace(/\//g,'÷') + ' =';
      res = parseFloat(res.toPrecision(12));
      currentInput = String(res);
      rawExpr = '';
      justCalc = true;
      resultEl.classList.remove('error');
      popAnim();
      updateDisplay();
    } catch(err) {
      resultEl.classList.add('error');
      currentInput = 'Error';
      expression = '';
      rawExpr = '';
      updateDisplay();
      setTimeout(() => { clearAll(); }, 1500);
    }
  }

  // Keyboard support
  document.addEventListener('keydown', e => {
    if (e.key >= '0' && e.key <= '9') inputNum(e.key);
    else if (e.key === '.') inputDot();
    else if (e.key === '+') inputOp('+');
    else if (e.key === '-') inputOp('-');
    else if (e.key === '*') inputOp('*');
    else if (e.key === '/') { e.preventDefault(); inputOp('/'); }
    else if (e.key === '%') inputOp('%');
    else if (e.key === 'Enter' || e.key === '=') calculate();
    else if (e.key === 'Escape') clearAll();
    else if (e.key === 'Backspace') clearEntry();
  });

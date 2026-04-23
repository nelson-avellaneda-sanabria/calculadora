import React, { useState, useCallback, useEffect } from 'react';

const BackspaceIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
    <line x1="18" y1="9" x2="12" y2="15" />
    <line x1="12" y1="9" x2="18" y2="15" />
  </svg>
);

function Calculadora() {
  const [displayValue, setDisplayValue] = useState("0");
  const [expression, setExpression] = useState("");
  const [hasError, setHasError] = useState(false);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const formatNumber = (num) => {
    if (num.length > 12) {
      const parsed = parseFloat(num);
      if (!isNaN(parsed)) {
        return parsed.toExponential(6);
      }
    }
    return num;
  };

  const handleNumber = useCallback((num) => {
    if (hasError) {
      setDisplayValue(num);
      setExpression("");
      setHasError(false);
      setWaitingForOperand(false);
      return;
    }

    if (waitingForOperand) {
      setDisplayValue(num);
      setWaitingForOperand(false);
    } else {
      setDisplayValue(prev => 
        prev === "0" ? num : prev + num
      );
    }
  }, [hasError, waitingForOperand]);

  const handleDecimal = useCallback(() => {
    if (hasError) {
      setDisplayValue("0.");
      setExpression("");
      setHasError(false);
      setWaitingForOperand(false);
      return;
    }

    if (waitingForOperand) {
      setDisplayValue("0.");
      setWaitingForOperand(false);
      return;
    }

    if (!displayValue.includes(".")) {
      setDisplayValue(prev => prev + ".");
    }
  }, [hasError, waitingForOperand, displayValue]);

  const handleOperator = useCallback((op) => {
    if (hasError) return;

    const operatorSymbols = {
      '+': '+',
      '-': '-',
      '×': '*',
      '÷': '/'
    };

    setExpression(prev => {
      if (prev === "" || waitingForOperand) {
        return displayValue + " " + op + " ";
      }
      return prev + displayValue + " " + op + " ";
    });
    setWaitingForOperand(true);
  }, [hasError, displayValue, waitingForOperand]);

  const calculate = useCallback(() => {
    if (hasError || waitingForOperand) return;

    const fullExpression = expression + displayValue;
    
    try {
      const sanitized = fullExpression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\s/g, '');
      
      // eslint-disable-next-line no-eval
      const result = eval(sanitized);
      
      if (!isFinite(result)) {
        setDisplayValue("Error");
        setHasError(true);
      } else {
        const resultStr = Number.isInteger(result) 
          ? result.toString() 
          : parseFloat(result.toFixed(10)).toString();
        setDisplayValue(resultStr);
      }
      setExpression("");
      setWaitingForOperand(true);
    } catch {
      setDisplayValue("Error");
      setExpression("");
      setHasError(true);
    }
  }, [hasError, waitingForOperand, expression, displayValue]);

  const clear = useCallback(() => {
    setDisplayValue("0");
    setExpression("");
    setHasError(false);
    setWaitingForOperand(false);
  }, []);

  const backspace = useCallback(() => {
    if (hasError) {
      clear();
      return;
    }
    
    if (waitingForOperand) return;

    setDisplayValue(prev => {
      if (prev.length === 1) return "0";
      return prev.slice(0, -1);
    });
  }, [hasError, waitingForOperand, clear]);

  const handlePercent = useCallback(() => {
    if (hasError) return;
    
    const current = parseFloat(displayValue);
    if (!isNaN(current)) {
      setDisplayValue((current / 100).toString());
    }
  }, [hasError, displayValue]);

  const toggleSign = useCallback(() => {
    if (hasError) return;
    
    setDisplayValue(prev => {
      if (prev === "0") return prev;
      return prev.startsWith("-") ? prev.slice(1) : "-" + prev;
    });
  }, [hasError]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleNumber(e.key);
      } else if (e.key === '.') {
        handleDecimal();
      } else if (e.key === '+') {
        handleOperator('+');
      } else if (e.key === '-') {
        handleOperator('-');
      } else if (e.key === '*') {
        handleOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        calculate();
      } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        clear();
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (e.key === '%') {
        handlePercent();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumber, handleDecimal, handleOperator, calculate, clear, backspace, handlePercent]);

  const buttons = [
    { label: 'C', type: 'clear', action: clear },
    { label: '±', type: 'operator', action: toggleSign },
    { label: '%', type: 'operator', action: handlePercent },
    { label: '÷', type: 'operator', action: () => handleOperator('÷') },
    { label: '7', type: 'number', action: () => handleNumber('7') },
    { label: '8', type: 'number', action: () => handleNumber('8') },
    { label: '9', type: 'number', action: () => handleNumber('9') },
    { label: '×', type: 'operator', action: () => handleOperator('×') },
    { label: '4', type: 'number', action: () => handleNumber('4') },
    { label: '5', type: 'number', action: () => handleNumber('5') },
    { label: '6', type: 'number', action: () => handleNumber('6') },
    { label: '-', type: 'operator', action: () => handleOperator('-') },
    { label: '1', type: 'number', action: () => handleNumber('1') },
    { label: '2', type: 'number', action: () => handleNumber('2') },
    { label: '3', type: 'number', action: () => handleNumber('3') },
    { label: '+', type: 'operator', action: () => handleOperator('+') },
    { label: <BackspaceIcon />, type: 'backspace', action: backspace },
    { label: '0', type: 'number', action: () => handleNumber('0') },
    { label: '.', type: 'number', action: handleDecimal },
    { label: '=', type: 'equals', action: calculate },
  ];

  return (
    <div className="app-container">
      <div className="calc-wrapper">
        <div className="calc-header">
          <span className="calc-title">Calculadora</span>
          <div className="calc-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <div className="display-container">
          <div className="display-expression">{expression}</div>
          <div 
            className={`display-result ${hasError ? 'error' : ''}`}
            role="textbox"
            aria-live="polite"
          >
            {formatNumber(displayValue)}
            {!hasError && <span className="display-cursor"></span>}
          </div>
        </div>

        <div className="keypad">
          {buttons.map((btn, index) => (
            <button
              key={index}
              className={`calc-btn ${btn.type}`}
              onClick={btn.action}
              aria-label={typeof btn.label === 'string' ? btn.label : 'Borrar'}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="calc-footer">
          <span>Precision Mode</span>
        </div>
      </div>
    </div>
  );
}

export default Calculadora;

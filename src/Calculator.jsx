import { useMemo, useState } from "react";
import "./Calculator.css";

const OPERATORS = ["+", "-", "×", "÷"];

function Calculator() {
  const [current, setCurrent] = useState("0"); // currently typed number
  const [previous, setPrevious] = useState(""); // first operand
  const [operator, setOperator] = useState(""); // selected operator
  const [expression, setExpression] = useState(""); // text shown above result
  const [history, setHistory] = useState([]); // calculation history

  const isCurrentZero = useMemo(() => Number(current) === 0, [current]);

  const calculate = (a, op, b) => {
    const x = Number(a);
    const y = Number(b);

    switch (op) {
      case "+":
        return x + y;
      case "-":
        return x - y;
      case "×":
        return x * y;
      case "÷":
        return x / y;
      default:
        return y;
    }
  };

  const formatResult = (num) => {
    if (!Number.isFinite(num)) return "Error";
    // prevent long floating precision output
    const rounded = Math.round((num + Number.EPSILON) * 1e12) / 1e12;
    return String(rounded);
  };

  const appendDigit = (digit) => {
    setCurrent((prev) => {
      // avoid multiple leading zeros like 0002
      if (prev === "0" && digit === "0") return "0";
      if (prev === "0" && digit !== ".") return digit;
      return prev + digit;
    });
  };

  const appendDot = () => {
    setCurrent((prev) => (prev.includes(".") ? prev : prev + "."));
  };

  const toggleSign = () => {
    setCurrent((prev) => {
      if (prev === "0") return "0";
      return prev.startsWith("-") ? prev.slice(1) : "-" + prev;
    });
  };

  const clearAll = () => {
    setCurrent("0");
    setPrevious("");
    setOperator("");
    setExpression("");
  };

  const backspace = () => {
    setCurrent((prev) => {
      if (prev.length <= 1) return "0";
      if (prev.length === 2 && prev.startsWith("-")) return "0";
      return prev.slice(0, -1);
    });
  };

  const toPercent = () => {
    setCurrent((prev) => formatResult(Number(prev) / 100));
  };

  const chooseOperator = (nextOp) => {
    // if operator already chosen and second number entered, chain calculation
    if (operator && previous !== "" && current !== "") {
      if (operator === "÷" && Number(current) === 0) return; // guard
      const result = calculate(previous, operator, current);
      const formatted = formatResult(result);
      setPrevious(formatted);
      setCurrent("0");
      setOperator(nextOp);
      setExpression(`${formatted} ${nextOp}`);
      return;
    }

    setPrevious(current);
    setOperator(nextOp);
    setCurrent("0");
    setExpression(`${current} ${nextOp}`);
  };

  const canEvaluate = useMemo(() => {
    if (!operator) return false;
    if (operator === "÷" && isCurrentZero) return false;
    return true;
  }, [operator, isCurrentZero]);

  const evaluate = () => {
    if (!canEvaluate) return;
    if (previous === "" || operator === "") return;

    const result = calculate(previous, operator, current);
    const formatted = formatResult(result);

    const fullExpression = `${previous} ${operator} ${current}`;
    setExpression(`${fullExpression} =`);
    setCurrent(formatted);
    setPrevious("");
    setOperator("");

    setHistory((prev) => [
      { expression: fullExpression, result: formatted, id: Date.now() },
      ...prev,
    ]);
  };

  return (
    <div className="app">
      <h1>Simple Calculator</h1>

      <div className="calculator">
        <div className="display">
          <div className="expression">{expression || "\u00A0"}</div>
          <div className="result">{current}</div>
        </div>

        <div className="buttons">
          <button className="btn function" onClick={clearAll}>C</button>
          <button className="btn function" onClick={backspace}>⌫</button>
          <button className="btn function" onClick={toPercent}>%</button>
          <button className="btn operator" onClick={() => chooseOperator("÷")}>÷</button>

          <button className="btn" onClick={() => appendDigit("7")}>7</button>
          <button className="btn" onClick={() => appendDigit("8")}>8</button>
          <button className="btn" onClick={() => appendDigit("9")}>9</button>
          <button className="btn operator" onClick={() => chooseOperator("×")}>×</button>

          <button className="btn" onClick={() => appendDigit("4")}>4</button>
          <button className="btn" onClick={() => appendDigit("5")}>5</button>
          <button className="btn" onClick={() => appendDigit("6")}>6</button>
          <button className="btn operator" onClick={() => chooseOperator("-")}>−</button>

          <button className="btn" onClick={() => appendDigit("1")}>1</button>
          <button className="btn" onClick={() => appendDigit("2")}>2</button>
          <button className="btn" onClick={() => appendDigit("3")}>3</button>
          <button className="btn operator" onClick={() => chooseOperator("+")}>+</button>

          <button className="btn function" onClick={toggleSign}>+/-</button>
          <button className="btn" onClick={() => appendDigit("0")}>0</button>
          <button className="btn" onClick={appendDot}>.</button>
          <button
            className="btn equal"
            onClick={evaluate}
            disabled={!canEvaluate}
            title={!canEvaluate && operator === "÷" && isCurrentZero ? "Cannot divide by zero" : ""}
          >
            =
          </button>
        </div>
      </div>

      <div className="history">
        <h2>History</h2>
        {history.length === 0 ? (
          <p className="empty">No calculations yet.</p>
        ) : (
          <ul>
            {history.map((item) => (
              <li key={item.id}>
                <span>{item.expression}</span>
                <strong>{item.result}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Calculator;
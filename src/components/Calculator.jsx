import { useState } from "react";

// eval() o'rniga xavfsiz kalkulyator: faqat raqamlar va + - * / . belgilariga ruxsat beradi,
// so'ng ifodani o'zimiz shift-reduce usulida hisoblaymiz (Function/eval ishlatilmaydi).
function safeEvaluate(expression) {
  if (!expression) return "";

  // Ruxsat etilmagan belgilar bo'lsa — xato
  if (!/^[0-9+\-*/.]+$/.test(expression)) {
    throw new Error("Invalid characters");
  }

  // Tokenlarga ajratamiz: sonlar va operatorlar
  const tokens = expression.match(/(\d+\.?\d*|\.\d+|[+\-*/])/g);
  if (!tokens || tokens.length === 0) throw new Error("Empty expression");

  // Ketma-ket ikkita operator yoki oxirida operator qolishi mumkin emas
  const lastToken = tokens[tokens.length - 1];
  if ("+-*/".includes(lastToken)) throw new Error("Trailing operator");

  // 1-bosqich: * va / ni chapdan o'ngga bajaramiz
  const stage1 = [];
  let i = 0;
  stage1.push(parseFloat(tokens[i]));
  i++;
  while (i < tokens.length) {
    const op = tokens[i];
    const num = parseFloat(tokens[i + 1]);
    if (op === "*" || op === "/") {
      const prev = stage1.pop();
      if (op === "/" && num === 0) throw new Error("Division by zero");
      stage1.push(op === "*" ? prev * num : prev / num);
    } else {
      stage1.push(op, num);
    }
    i += 2;
  }

  // 2-bosqich: + va - ni chapdan o'ngga bajaramiz
  let result = stage1[0];
  for (let j = 1; j < stage1.length; j += 2) {
    const op = stage1[j];
    const num = stage1[j + 1];
    result = op === "+" ? result + num : result - num;
  }

  if (!isFinite(result)) throw new Error("Result is not finite");
  return parseFloat(result.toFixed(10)).toString();
}

function Calculator() {
  const [input, setInput] = useState("");

  const appendValue = (value) => {
    setInput((prev) => prev + value);
  };

  const calculate = () => {
    try {
      setInput(safeEvaluate(input));
    } catch {
      setInput("Xato");
    }
  };

  const clear = () => {
    setInput("");
  };

  // Yangi: oxirgi belgini o'chirish (backspace)
  const deleteLast = () => {
    setInput((prev) => (prev === "Xato" ? "" : prev.slice(0, -1)));
  };

  const opButtonClass =
    "bg-zinc-700 text-amber-400 font-medium p-3 rounded-lg hover:bg-zinc-600 active:scale-95 transition";
  const numButtonClass =
    "bg-zinc-800 text-zinc-100 font-medium p-3 rounded-lg hover:bg-zinc-700 active:scale-95 transition";

  return (
    <div className="w-80 mx-auto mt-20 bg-zinc-900 p-5 rounded-2xl shadow-2xl border border-zinc-800">
      <input
        type="text"
        value={input}
        readOnly
        placeholder="0"
        className="w-full h-14 mb-4 text-right text-2xl px-3 rounded-lg bg-zinc-950 text-zinc-100 placeholder-zinc-600 border border-zinc-800"
      />

      <div className="grid grid-cols-4 gap-3">
        <button onClick={clear} className="bg-red-600 text-white font-medium p-3 rounded-lg hover:bg-red-500 active:scale-95 transition">
          C
        </button>
        <button onClick={deleteLast} className="bg-zinc-700 text-white font-medium p-3 rounded-lg hover:bg-zinc-600 active:scale-95 transition">
          ⌫
        </button>
        <button onClick={() => appendValue("/")} className={opButtonClass}>
          ÷
        </button>
        <button onClick={() => appendValue("*")} className={opButtonClass}>
          ×
        </button>

        {[7, 8, 9].map((num) => (
          <button key={num} onClick={() => appendValue(String(num))} className={numButtonClass}>
            {num}
          </button>
        ))}
        <button onClick={() => appendValue("-")} className={opButtonClass}>
          −
        </button>

        {[4, 5, 6].map((num) => (
          <button key={num} onClick={() => appendValue(String(num))} className={numButtonClass}>
            {num}
          </button>
        ))}
        <button onClick={() => appendValue("+")} className={opButtonClass}>
          +
        </button>

        {[1, 2, 3].map((num) => (
          <button key={num} onClick={() => appendValue(String(num))} className={numButtonClass}>
            {num}
          </button>
        ))}
        <button
          onClick={calculate}
          className="row-span-2 bg-amber-500 text-zinc-950 font-semibold p-3 rounded-lg hover:bg-amber-400 active:scale-95 transition"
        >
          =
        </button>

        <button onClick={() => appendValue("0")} className={`col-span-2 ${numButtonClass}`}>
          0
        </button>
        <button onClick={() => appendValue(".")} className={numButtonClass}>
          .
        </button>
      </div>
    </div>
  );
}

export default Calculator;
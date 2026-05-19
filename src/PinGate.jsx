import { useState } from "react";

const PIN = import.meta.env.VITE_APP_PIN;

export default function PinGate({ children }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [ok, setOk] = useState(() => sessionStorage.getItem("bc-auth") === "1");

  const check = () => {
    if (input === PIN) {
      sessionStorage.setItem("bc-auth", "1");
      setOk(true);
    } else {
      setError(true);
      setInput("");
      setTimeout(() => setError(false), 1000);
    }
  };

  if (ok) return children;

  return (
    <div style={{
      background: "#080604", minHeight: "100vh",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 20,
    }}>
      <div style={{
        fontFamily: "'Bebas Neue', Impact, sans-serif",
        fontSize: 48, letterSpacing: 6, color: "#E09A18",
      }}>
        🍺 BEER CHALLENGE
      </div>

      <div style={{
        background: "#110c06", border: `1px solid ${error ? "#8B0000" : "#2e1e08"}`,
        borderRadius: 16, padding: "32px 40px",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
        transition: "border 0.2s",
      }}>
        <div style={{ color: "#7a4e08", fontSize: 13, letterSpacing: 2 }}>
          INSERISCI IL PIN
        </div>
        <input
          type="password"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && check()}
          maxLength={8}
          autoFocus
          style={{
            background: "#0a0702", border: "1px solid #2e1e08",
            borderRadius: 8, color: "#E8C97A",
            padding: "12px 20px", fontSize: 24,
            textAlign: "center", letterSpacing: 8,
            outline: "none", width: 160,
          }}
        />
        {error && (
          <div style={{ color: "#8B0000", fontSize: 13 }}>PIN errato</div>
        )}
        <button
          onClick={check}
          style={{
            background: "#3d2a0e", color: "#FFD166",
            border: "1px solid #5a3e15", borderRadius: 8,
            padding: "10px 32px", cursor: "pointer",
            fontFamily: "'Bebas Neue', Impact, sans-serif",
            fontSize: 18, letterSpacing: 2,
          }}
        >
          ENTRA
        </button>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { supabase } from './supabase.js'

const GOAL = 100;
const SK = "beer-challenge-100L-v1";
const PLAYERS = ["Schili", "Coste"];
const QUICK = [0.33, 0.5, 1.0];

const injectFonts = () => {
  if (document.getElementById("bc-fonts")) return;
  const l = document.createElement("link");
  l.id = "bc-fonts";
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;600;700&display=swap";
  document.head.appendChild(l);
};

const C = {
  bg: "#080604",
  card: "#110c06",
  cardB: "#251808",
  border: "#2e1e08",
  amber: "#E09A18",
  amberHi: "#FFD166",
  amberLo: "#7a4e08",
  beer: "#B07200",
  beerHi: "#D4900F",
  foam: "#FFFBEE",
  text: "#E8C97A",
  muted: "#5e3e12",
  btn: "#1e1408",
  btnH: "#2e1e08",
};

function BeerMug({ total, pid }) {
  const pct = Math.min(total / GOAL, 1);
  const id = `mc-${pid}`;
  const tw = 78, bw = 60, h = 128, ty = 16;
  const tx1 = (100 - tw) / 2, tx2 = tx1 + tw;
  const bx1 = (100 - bw) / 2, bx2 = bx1 + bw;
  const by = ty + h;
  const mugPath = `M${tx1},${ty} L${tx2},${ty} L${bx2},${by} L${bx1},${by} Z`;
  const fillH = pct * (h - 4);
  const fillY = by - fillH;

  return (
    <svg viewBox="0 0 120 175" style={{ width: 110, height: 160, filter: "drop-shadow(0 0 12px rgba(224,154,24,0.15))" }}>
      <defs>
        <clipPath id={id}>
          <path d={mugPath} />
        </clipPath>
      </defs>

      {/* Mug dark bg */}
      <path d={mugPath} fill="#0a0702" />

      {/* Fill + foam */}
      <g clipPath={`url(#${id})`}>
        <rect x={tx1 - 4} width={tw + 8} height={by + 10}
          style={{ y: `${fillY}px`, fill: C.beer, transition: "y 1s cubic-bezier(0.34,1.56,0.64,1)" }}
        />
        <rect x={tx1 - 4} width={tw + 8} height={fillH * 0.4}
          style={{ y: `${fillY}px`, fill: C.beerHi, opacity: 0.5, transition: "y 1s cubic-bezier(0.34,1.56,0.64,1)" }}
        />
        {pct > 0.01 && (
          <>
            <ellipse cx="50" rx="33" ry="7"
              style={{ cy: `${fillY + 5}px`, fill: C.foam, opacity: 0.96, transition: "cy 1s cubic-bezier(0.34,1.56,0.64,1)" }}
            />
            <ellipse cx="38" rx="13" ry="5"
              style={{ cy: `${fillY - 1}px`, fill: "#FFF9E0", opacity: 0.8, transition: "cy 1s cubic-bezier(0.34,1.56,0.64,1)" }}
            />
            <ellipse cx="64" rx="10" ry="4"
              style={{ cy: `${fillY}px`, fill: "#FFFDF4", opacity: 0.7, transition: "cy 1s cubic-bezier(0.34,1.56,0.64,1)" }}
            />
          </>
        )}
      </g>

      {/* Outline */}
      <path d={mugPath} fill="none" stroke={C.amber} strokeWidth="1.8" />

      {/* Handle */}
      <path
        d={`M${tx2 - 2},${ty + 22} Q${tx2 + 28},${ty + 22} ${tx2 + 28},${ty + h / 2} Q${tx2 + 28},${by - 22} ${tx2 - 2},${by - 22}`}
        fill="none" stroke={C.amber} strokeWidth="1.8"
      />

      {/* Shine */}
      <line x1={tx1 + 14} y1={ty + 6} x2={tx1 + 10} y2={by - 6}
        stroke="white" strokeWidth="3" opacity="0.05" strokeLinecap="round"
      />

      {/* % label */}
      <text x="50" y={by + 14} textAnchor="middle"
        style={{ fill: C.amberLo, fontSize: "10px", fontFamily: "'Bebas Neue', Impact, sans-serif", letterSpacing: 1 }}
      >
        {(pct * 100).toFixed(0)}%
      </text>
    </svg>
  );
}

const btn = (extra = {}) => ({
  background: C.btn,
  color: C.text,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: "8px 13px",
  cursor: "pointer",
  fontFamily: "'Barlow Condensed', sans-serif",
  fontWeight: 700,
  fontSize: 15,
  transition: "background 0.15s, color 0.15s",
  ...extra,
});

function PlayerCard({ player, drinks, onAdd, onUndo }) {
  const [custom, setCustom] = useState("");
  const [hover, setHover] = useState(null);
  const total = drinks.reduce((s, d) => s + d.amount, 0);
  const remaining = Math.max(0, GOAL - total);
  const done = total >= GOAL;

  const submit = () => {
    const v = parseFloat(custom);
    if (!isNaN(v) && v > 0) { onAdd(player, v); setCustom(""); }
  };

  return (
    <div style={{
      flex: 1, minWidth: 230,
      background: `linear-gradient(160deg, ${C.cardB} 0%, ${C.card} 100%)`,
      border: `1px solid ${done ? C.amber : C.border}`,
      borderRadius: 16,
      padding: "22px 18px",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      boxShadow: done ? `0 0 24px rgba(224,154,24,0.2)` : "none",
      transition: "box-shadow 0.5s",
    }}>
      {/* Name */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <h2 style={{
          margin: 0,
          fontFamily: "'Bebas Neue', Impact, sans-serif",
          fontSize: 38, letterSpacing: 3,
          color: done ? "#FFD166" : C.text,
          textShadow: done ? "0 0 20px rgba(255,180,0,0.4)" : "none",
        }}>
          {player}
        </h2>
        {done && <span style={{ fontSize: 22 }}>🏆</span>}
      </div>

      {/* Mug */}
      <BeerMug total={total} pid={player.toLowerCase()} />

      {/* Stats */}
      <div style={{ textAlign: "center" }}>
        <div style={{
          fontFamily: "'Bebas Neue', Impact, sans-serif",
          fontSize: 44, letterSpacing: 2, color: C.amber, lineHeight: 1,
        }}>
          {total.toFixed(2)}L
        </div>
        <div style={{ fontSize: 12, color: C.muted, marginTop: 4, letterSpacing: 0.5 }}>
          {done
            ? "🎉 OBIETTIVO RAGGIUNTO!"
            : `mancano ${remaining.toFixed(2)}L · ${(total / GOAL * 100).toFixed(1)}%`}
        </div>
      </div>

      {/* Quick add */}
      <div style={{ display: "flex", gap: 7 }}>
        {QUICK.map(a => (
          <button key={a}
            onMouseEnter={() => setHover(`q${a}`)} onMouseLeave={() => setHover(null)}
            onClick={() => onAdd(player, a)}
            style={btn({ background: hover === `q${a}` ? C.btnH : C.btn, color: C.amberHi })}
          >
            +{a}L
          </button>
        ))}
      </div>

      {/* Custom */}
      <div style={{ display: "flex", gap: 6, width: "100%" }}>
        <input
          type="number" min="0.01" step="0.01"
          value={custom}
          onChange={e => setCustom(e.target.value)}
          onKeyDown={e => e.key === "Enter" && submit()}
          placeholder="litri custom..."
          style={{
            flex: 1, background: "#0a0702",
            border: `1px solid ${C.border}`, borderRadius: 8,
            color: C.text, padding: "8px 11px", fontSize: 14,
            fontFamily: "'Barlow Condensed', sans-serif",
            outline: "none",
          }}
        />
        <button onClick={submit}
          onMouseEnter={() => setHover("add")} onMouseLeave={() => setHover(null)}
          style={btn({ background: hover === "add" ? "#8B6000" : "#5a3e00", color: C.amberHi, padding: "8px 16px", fontSize: 18 })}
        >+</button>
      </div>

      {/* History */}
      <div style={{ width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 9, color: C.muted, letterSpacing: 2, textTransform: "uppercase" }}>Storico</span>
          {drinks.length > 0 && (
            <button onClick={() => onUndo(player)}
              style={{ background: "none", border: "none", color: C.muted, fontSize: 11, cursor: "pointer", padding: "2px 4px" }}
            >
              ↩ annulla
            </button>
          )}
        </div>
        <div style={{ maxHeight: 130, overflowY: "auto" }}>
          {drinks.length === 0 ? (
            <div style={{ color: "#2e1e08", fontSize: 13, fontStyle: "italic", textAlign: "center", padding: "8px 0" }}>
              ancora nulla... dai!
            </div>
          ) : (
            [...drinks].reverse().slice(0, 10).map((d, i) => (
              <div key={d.ts + i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "5px 2px",
                borderBottom: `1px solid #180f04`,
                opacity: Math.max(0.25, 1 - i * 0.1),
              }}>
                <span style={{ color: C.beerHi, fontSize: 13, fontWeight: 700 }}>+{d.amount.toFixed(2)}L</span>
                <span style={{ color: C.muted, fontSize: 11 }}>
                  {new Date(d.ts).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState({ Schili: [], Coste: [] });
  const [ready, setReady] = useState(false);

  // CARICA da Supabase
  useEffect(() => {
    injectFonts();
    (async () => {
      const { data, error } = await supabase
        .from('drinks')
        .select('*')
        .order('created_at', { ascending: true });

      if (data) {
        const grouped = { Schili: [], Coste: [] };
        data.forEach(row => {
          if (grouped[row.user_name]) {
            grouped[row.user_name].push({
              id: row.id,
              amount: row.amount,
              ts: new Date(row.created_at).getTime(),
            });
          }
        });
        setState(grouped);
      }
      setReady(true);
    })();
  }, []);

  // AGGIUNGI bevuta
  const add = async (player, amount) => {
    if (!amount || amount <= 0) return;
    const { data, error } = await supabase
      .from('drinks')
      .insert({ user_name: player, amount })
      .select()
      .single();

    if (data) {
      setState(p => ({
        ...p,
        [player]: [...p[player], {
          id: data.id,
          amount: data.amount,
          ts: new Date(data.created_at).getTime(),
        }]
      }));
    }
  };

  // ANNULLA ultima bevuta
  const undo = async (player) => {
    const drinks = state[player];
    if (!drinks.length) return;
    const last = drinks[drinks.length - 1];
    await supabase.from('drinks').delete().eq('id', last.id);
    setState(p => ({ ...p, [player]: p[player].slice(0, -1) }));
  };

  const totals = {
    Schili: state.Schili.reduce((s, d) => s + d.amount, 0),
    Coste: state.Coste.reduce((s, d) => s + d.amount, 0),
  };
  const diff = Math.abs(totals.Schili - totals.Coste);
  const leader = totals.Schili > totals.Coste ? "Schili" : totals.Coste > totals.Schili ? "Coste" : null;
  const combined = totals.Schili + totals.Coste;

  return (
    <div style={{ background: C.bg, minHeight: "100vh", padding: "24px 16px 48px", fontFamily: "'Barlow Condensed', system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{
          fontFamily: "'Bebas Neue', Impact, sans-serif",
          fontSize: 56, letterSpacing: 6,
          color: C.amber, lineHeight: 1,
          textShadow: "0 0 40px rgba(224,154,24,0.25)",
        }}>
          🍺 BEER CHALLENGE 🍺
        </div>
        <div style={{ color: C.muted, fontSize: 12, letterSpacing: 3, marginTop: 6 }}>
          OBIETTIVO: 100L A TESTA · FINE AGOSTO
        </div>

        {/* Leader badge */}
        {leader ? (
          <div style={{
            display: "inline-block", marginTop: 12,
            background: "#150e04",
            border: `1px solid ${C.amberLo}`,
            borderRadius: 20, padding: "5px 20px",
            color: C.amberHi, fontSize: 13, letterSpacing: 1,
          }}>
            🏆 {leader} è avanti di {diff.toFixed(2)}L
          </div>
        ) : combined > 0 ? (
          <div style={{
            display: "inline-block", marginTop: 12,
            background: "#150e04", border: `1px solid ${C.border}`,
            borderRadius: 20, padding: "5px 20px",
            color: C.muted, fontSize: 13, letterSpacing: 1,
          }}>
            ⚖️ pari!
          </div>
        ) : null}
      </div>

      {/* Player cards */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", maxWidth: 740, margin: "0 auto" }}>
        {PLAYERS.map(p => (
          <PlayerCard key={p} player={p} drinks={state[p]} onAdd={add} onUndo={undo} />
        ))}
      </div>

      {/* Footer total */}
      <div style={{ textAlign: "center", marginTop: 22 }}>
        <div style={{ color: "#2e1e08", fontSize: 11, letterSpacing: 2, textTransform: "uppercase" }}>
          Totale sfida: {combined.toFixed(2)}L / {GOAL * 2}L
        </div>
        <div style={{
          margin: "8px auto 0", maxWidth: 360, height: 3,
          background: "#1a1008", borderRadius: 2, overflow: "hidden",
        }}>
          <div style={{
            height: "100%",
            width: `${Math.min(combined / (GOAL * 2) * 100, 100)}%`,
            background: C.amber,
            transition: "width 0.8s ease",
            borderRadius: 2,
          }} />
        </div>
      </div>
    </div>
  );
}
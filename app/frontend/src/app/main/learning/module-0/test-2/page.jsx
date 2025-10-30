"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

/* --------------------------
   ASSETS (placeholders)
-------------------------- */
const SIGN_IMG = "https://dummyimage.com/360x220/eeeeee/222222.png&text=Sign+Image";
const ASSETS = {};
for (let n = 1; n <= 9; n++) ASSETS[String(n)] = { img: SIGN_IMG };

/* --------------------------
   Sample Sudoku (like friend)
   - SOL is the full solution
   - PUZ has zeros for empty cells
-------------------------- */
const SOL = [
  [5,3,4,6,7,8,9,1,2],
  [6,7,2,1,9,5,3,4,8],
  [1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3],
  [4,2,6,8,5,3,7,9,1],
  [7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4],
  [2,8,7,4,1,9,6,3,5],
  [3,4,5,2,8,6,1,7,9],
];

const PUZ = [
  [5,0,0,6,0,8,0,1,0],
  [0,7,0,0,9,0,3,0,8],
  [1,0,8,0,4,0,0,6,0],
  [8,0,9,7,0,1,4,0,3],
  [0,2,0,0,5,0,7,9,0],
  [7,0,3,9,0,4,8,0,6],
  [0,6,1,0,3,7,2,0,4],
  [2,0,7,0,1,0,6,0,5],
  [0,4,0,2,0,6,0,7,9],
];

/* --------------------------
   Helpers
-------------------------- */
const cx = (...c) => c.filter(Boolean).join(" ");
const cellKey = (r, c) => `${r},${c}`;

/* --------------------------
   Page
-------------------------- */
export default function Test2SudokuPage() {
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  // grid: [{r,c,value,fixed}]
  const [grid, setGrid] = useState(() =>
    PUZ.map((row, r) =>
      row.map((v, c) => ({ r, c, value: v, fixed: v !== 0 }))
    )
  );
  const [checked, setChecked] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState(null);

  const place = (n, r, c) => {
    setGrid((g) =>
      g.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c
            ? { ...cell, value: cell.fixed ? cell.value : n }
            : cell
        )
      )
    );
  };

  const onDrop = (e, r, c) => {
    e.preventDefault();
    const token = e.dataTransfer.getData("text/plain");
    const num = Number(token);
    if (!num || grid[r][c].fixed) return;
    place(num, r, c);
    setSelectedNumber(null);
  };

  const onDragStart = (e, n) => e.dataTransfer.setData("text/plain", n);

  const onDoubleClick = (r, c) => {
    if (grid[r][c].fixed) return;
    place(0, r, c);
  };

  const handleCheck = () => setChecked(true);
  const handleRetry = () => setChecked(false);

  // correctness per-cell (only for user entries & after check)
  const meta = useMemo(() => {
    if (!checked) return {};
    const m = {};
    grid.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (!cell.fixed && cell.value) {
          m[cellKey(r, c)] = cell.value === SOL[r][c] ? "correct" : "wrong";
        }
      })
    );
    return m;
  }, [checked, grid]);

  const allFilled = grid.every((row) =>
    row.every((cell) => cell.value !== 0)
  );
  const allCorrect =
    checked &&
    grid.every((row, r) =>
      row.every((cell, c) =>
        cell.fixed ? cell.value === SOL[r][c] : cell.value === SOL[r][c]
      )
    );

  /* --------------------------
     Screens
  -------------------------- */

  // Intro screen
  if (!started) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "white",
          fontFamily: "Inter, sans-serif",
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
            padding: "2rem",
            maxWidth: 520,
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "1rem" }}>
            🧩 Test 2 – Sign Sudoku
          </h2>
          <p style={{ color: "#555", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
            Drag number <strong>signs (1–9)</strong> into the empty cells. Press{" "}
            <strong>Check</strong> to see which are correct (green) or incorrect (red).
            You can <strong>Retry</strong> and adjust your answers.
          </p>
          <button
            onClick={() => setStarted(true)}
            style={{
              backgroundColor: "#2563eb",
              color: "white",
              padding: "0.75rem 1.5rem",
              borderRadius: "10px",
              border: "none",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  // Finish screen (match your “lesson complete” layout)
  if (finished) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "white",
          fontFamily: "Inter, sans-serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "1rem" }}>
            Test 2 Complete 🎉
          </h1>
          <p style={{ fontSize: "1rem", color: "#111", marginBottom: "2rem" }}>
            You’ve completed the Sign Sudoku Test successfully!
          </p>
          <Link href="/main/learning" style={{ textDecoration: "none" }}>
            <button
              style={{
                backgroundColor: "#22c55e",
                color: "white",
                fontWeight: 600,
                border: "none",
                padding: "0.75rem 1.5rem",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "0.95rem",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#16a34a")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#22c55e")}
            >
              Back to Learning Corner
            </button>
          </Link>
        </div>
      </div>
    );
  }

  // Game screen
  return (
    <div
      style={{
        padding: "2rem",
        fontFamily: "Inter, sans-serif",
        background: "white",
        minHeight: "100vh",
        userSelect: "none",
      }}
    >
      <div
        style={{
          maxWidth: 980,
          margin: "0 auto",
          background: "white",
          padding: "2rem",
          borderRadius: "1rem",
          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.75rem" }}>
          🧩 Test 2 – Sign Sudoku
        </h2>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "#555", fontSize: "0.95rem" }}>
          <li>Drag a number sign onto any empty cell. Double-click to clear.</li>
          <li>Press <strong>Check</strong> to highlight correct (green) / incorrect (red).</li>
          <li><em>Given</em> cells are greyed out and cannot be changed.</li>
        </ul>

        {/* Sudoku grid */}
        <div
          style={{
            marginTop: "1.25rem",
            display: "grid",
            gridTemplateColumns: "repeat(9, minmax(30px, 1fr))",
            gap: "4px",
            maxWidth: 720,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          {grid.flat().map((cell) => {
            const k = cellKey(cell.r, cell.c);
            const verdict = meta[k]; // "correct" | "wrong" | undefined

            // thick borders for 3x3 blocks
            const thickT = cell.r === 0 || cell.r === 3 || cell.r === 6;
            const thickL = cell.c === 0 || cell.c === 3 || cell.c === 6;
            const thickR = cell.c === 8;
            const thickB = cell.r === 8;

            return (
              <div
                key={k}
                onDoubleClick={() => onDoubleClick(cell.r, cell.c)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDrop(e, cell.r, cell.c)}
                onClick={() => {
                  if (grid[cell.r][cell.c].fixed) return;
                  if (!selectedNumber) return;
                  const n = Number(selectedNumber);
                  if (!n) return;
                  place(n, cell.r, cell.c);
                }}
                title={cell.fixed ? "Given" : "Double-click to clear"}
                style={{
                  position: "relative",
                  aspectRatio: "1 / 1",
                  background: cell.fixed ? "#e5e7eb" : "#fff",
                  border: "1px solid #d1d5db",
                  borderTopWidth: thickT ? 3 : 1,
                  borderLeftWidth: thickL ? 3 : 1,
                  borderRightWidth: thickR ? 3 : 1,
                  borderBottomWidth: thickB ? 3 : 1,
                  borderColor: "#9ca3af",
                  overflow: "hidden",
                }}
              >
                {cell.value ? (
                  <img
                    src={ASSETS[String(cell.value)].img}
                    alt={`Sign ${cell.value}`}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: cell.fixed ? 0.95 : 1,
                      pointerEvents: "none",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#cbd5e1",
                      fontSize: 12,
                    }}
                  >
                    Drop
                  </div>
                )}

                {checked && !cell.fixed && cell.value !== 0 && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      border: "2px solid",
                      borderColor: verdict === "correct" ? "#22c55e" : "#ef4444",
                      pointerEvents: "none",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Palette */}
        <div style={{ marginTop: "1.25rem" }}>
          <p style={{ fontSize: "0.95rem", color: "#555", marginBottom: "0.5rem" }}>
            Drag a number sign onto empty cells:
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {Array.from({ length: 9 }, (_, i) => String(i + 1)).map((n) => (
              <div
                key={n}
                draggable
                onDragStart={(e) => onDragStart(e, n)}
                onClick={() => setSelectedNumber(n)}
                style={{
                  width: 72,
                  border: selectedNumber === n ? "2px solid #3b82f6" : "1px solid #d1d5db",
                  borderRadius: 12,
                  overflow: "hidden",
                  cursor: "grab",
                  background: "white",
                }}
              >
                <img
                  src={ASSETS[n].img}
                  alt={`Sign ${n}`}
                  style={{ width: "100%", height: 56, objectFit: "cover" }}
                />
                <div style={{ fontSize: 11, textAlign: "center", padding: "2px 0" }}>{n}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ marginTop: "1.25rem", display: "flex", gap: 8 }}>
          {!checked ? (
            <button
              onClick={handleCheck}
              disabled={!allFilled}
              style={{
                backgroundColor: allFilled ? "#111827" : "#e5e7eb",
                color: allFilled ? "white" : "#9ca3af",
                border: "none",
                padding: "0.6rem 1rem",
                borderRadius: 10,
                cursor: allFilled ? "pointer" : "not-allowed",
                fontWeight: 600,
              }}
            >
              Check
            </button>
          ) : (
            <>
              <button
                onClick={handleRetry}
                style={{
                  backgroundColor: "white",
                  color: "#111827",
                  border: "1px solid #d1d5db",
                  padding: "0.6rem 1rem",
                  borderRadius: 10,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Retry
              </button>

              {allCorrect && (
                <button
                  onClick={() => setFinished(true)}
                  style={{
                    backgroundColor: "#22c55e",
                    color: "white",
                    border: "none",
                    padding: "0.6rem 1rem",
                    borderRadius: 10,
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  Continue →
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

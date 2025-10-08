"use client";

import React, { useState } from "react";
import Link from "next/link";

const PLACEHOLDER_IMG =
  "https://dummyimage.com/360x220/eeeeee/222222.png&text=Sign+Image";

// Public Supabase storage base for sign images
const SUPABASE_BASE =
  "https://zyuqouhgbyjomlztsbaz.supabase.co/storage/v1/object/public/Sign%20Images";

const ASSETS = {};
"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((L) => {
  // Build URL like: <base>/<LETTER>.jpg
  ASSETS[L] = { img: `${SUPABASE_BASE}/${encodeURIComponent(L)}.jpg` };
});

// Example grid & words
const WORDSEARCH_GRID = [
  "PAETSUNL".split(""),
  "HNGFROGR".split(""),
  "WEGBZJBA".split(""),
  "OSLEAFOI".split(""),
  "RTCESYON".split(""),
  "MUBIRDTF".split(""),
];

const WORDS_TO_FIND = [
  "BEE",
  "BIRD",
  "BOOT",
  "EGG",
  "FROG",
  "LEAF",
  "NEST",
  "RAIN",
  "SUN",
  "WORM",
];

export default function WordSearchPage() {
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [found, setFound] = useState(new Set());
  const [marked, setMarked] = useState(new Set());
  const [dragging, setDragging] = useState(false);
  const [path, setPath] = useState([]);
  const [dir, setDir] = useState(null);

  const key = (r, c) => `${r},${c}`;
  const grid = WORDSEARCH_GRID.map((row, r) =>
    row.map((letter, c) => ({ r, c, letter }))
  );

  const resetSelection = () => {
    setDragging(false);
    setPath([]);
    setDir(null);
  };

  const startDrag = (cell) => {
    setDragging(true);
    setPath([cell]);
    setDir(null);
  };

  const continueDrag = (cell) => {
    if (!dragging) return;
    const last = path[path.length - 1];
    if (!last) return;

    if (!dir) {
      const dr = Math.sign(cell.r - last.r);
      const dc = Math.sign(cell.c - last.c);
      if (!((dr === 0 && Math.abs(dc) === 1) || (dc === 0 && Math.abs(dr) === 1)))
        return;
      setDir({ dr, dc });
      setPath((p) => [...p, cell]);
      return;
    }

    const expectedR = path[0].r + dir.dr * path.length;
    const expectedC = path[0].c + dir.dc * path.length;
    if (cell.r === expectedR && cell.c === expectedC)
      setPath((p) => [...p, cell]);
  };

  const endDrag = () => {
    if (path.length >= 2) {
      const word = path.map((p) => p.letter).join("");
      const rev = word.split("").reverse().join("");
      const matched = WORDS_TO_FIND.find((w) => w === word || w === rev);
      if (matched) {
        const newMarked = new Set(marked);
        path.forEach((p) => newMarked.add(key(p.r, p.c)));
        setMarked(newMarked);
        const nf = new Set(found);
        nf.add(matched);
        setFound(nf);
      }
    }
    resetSelection();
  };

  const allDone = WORDS_TO_FIND.every((w) => found.has(w));

  // --- FINISH SCREEN ---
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
          flexDirection: "column",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "1rem" }}>
          Test 1 Complete 🎉
        </h1>
        <p style={{ fontSize: "1rem", color: "#333", marginBottom: "2rem" }}>
          You’ve completed the ASL Word Search Test successfully!
        </p>

        <Link href="/main/learning" style={{ textDecoration: "none" }}>
          <button
            style={{
              backgroundColor: "#22c55e",
              color: "white",
              fontWeight: "600",
              border: "none",
              padding: "0.75rem 1.5rem",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "0.95rem",
              transition: "0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#16a34a")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#22c55e")
            }
          >
            Back to Learning Corner
          </button>
        </Link>
      </div>
    );
  }

  // --- INTRO SCREEN ---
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
            maxWidth: "500px",
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "1.75rem", fontWeight: "bold", marginBottom: "1rem" }}>
            🧩 Test 1 – ASL Word Search
          </h2>
          <p style={{ color: "#555", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
            Find ASL-related words hidden in a grid of signs.
            <br />
            Drag across letters horizontally or vertically to form words.
            <br />No diagonals!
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
              fontWeight: "600",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#1d4ed8")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#2563eb")
            }
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  // --- MAIN GAME ---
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
          maxWidth: "900px",
          margin: "0 auto",
          background: "white",
          padding: "2rem",
          borderRadius: "1rem",
          boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1rem" }}>
          🧩 Test 1 – Word Search
        </h2>
        <p style={{ fontSize: "0.9rem", color: "#555", marginBottom: "1rem" }}>
          Click and drag <strong>horizontally or vertically</strong> to find ASL sign
          words. (No diagonals)
        </p>

        <div
          onMouseLeave={endDrag}
          onMouseUp={endDrag}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(70px, 1fr))",
            gap: "10px",
            justifyContent: "center",
            maxWidth: "700px",
            margin: "0 auto",
          }}
        >
          {grid.flat().map((cell) => {
            const selected = path.some((p) => p.r === cell.r && p.c === cell.c);
            const isMarked = marked.has(key(cell.r, cell.c));

            let borderColor = "1px solid #ccc";
            if (isMarked) borderColor = "3px solid #22c55e";
            else if (selected) borderColor = "3px solid #3b82f6";

            return (
              <div
                key={key(cell.r, cell.c)}
                onMouseDown={() => startDrag(cell)}
                onMouseEnter={() => continueDrag(cell)}
                style={{
                  border: borderColor,
                  borderRadius: "8px",
                  overflow: "hidden",
                  cursor: "pointer",
                  position: "relative",
                  aspectRatio: "1 / 1",
                }}
              >
                <img
                  src={ASSETS[cell.letter].img}
                  alt={cell.letter}
                  crossOrigin="anonymous"
                  onError={(e) => {
                    // fallback to placeholder if the storage image fails to load
                    try {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PLACEHOLDER_IMG;
                    } catch (err) {
                      // ignore
                    }
                    // Helpful debug log for missing assets
                    // eslint-disable-next-line no-console
                    console.warn("Sign image failed to load for:", cell.letter);
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "rgba(0,0,0,0.1)",
                    fontWeight: "bold",
                    fontSize: "0.8rem",
                    userSelect: "none",
                  }}
                >
                  {cell.letter}
                </div>
              </div>
            );
          })}
        </div>

        {/* Word list */}
        <div style={{ marginTop: "2rem", textAlign: "center" }}>
          <p style={{ fontSize: "1rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
            Find these words:
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              justifyContent: "center",
            }}
          >
            {WORDS_TO_FIND.map((w) => (
              <span
                key={w}
                style={{
                  fontSize: "0.8rem",
                  padding: "0.3rem 0.6rem",
                  borderRadius: "999px",
                  border: "1px solid",
                  borderColor: found.has(w) ? "#22c55e" : "#ccc",
                  backgroundColor: found.has(w) ? "#dcfce7" : "#fff",
                  color: found.has(w) ? "#166534" : "#555",
                }}
              >
                {w}
              </span>
            ))}
          </div>
        </div>

        {allDone && (
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <button
              onClick={() => setFinished(true)}
              style={{
                backgroundColor: "#22c55e",
                color: "white",
                padding: "0.75rem 1.5rem",
                borderRadius: "8px",
                border: "none",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Continue →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

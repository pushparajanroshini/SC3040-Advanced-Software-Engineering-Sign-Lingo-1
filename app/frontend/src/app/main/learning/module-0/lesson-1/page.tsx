"use client";
import { createClient } from "@supabase/supabase-js"; //subaj

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Card,
  Progress,
  ThemeIcon,
} from "@mantine/core";
import Link from "next/link";
import { IconHeart } from "@tabler/icons-react";

//supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

// Only updates m0l1p (progress)
async function updateLessonProgress(userId: string, progressStep: number) {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("m0l1p")
    .eq("id", userId)
    .single();

  if (fetchError) return console.error("Error fetching progress:", fetchError);

  const currentProgress = userData.m0l1p ?? 0;
  const newProgress = Math.max(currentProgress, progressStep); // never go backward

  const { data, error: updateError } = await supabase
    .from("users")
    .update({ m0l1p: newProgress })
    .eq("id", userId)
    .select();

  if (updateError) console.error("Error updating progress:", updateError);
  else console.log("Progress updated:", data);
}

// ----------------- SAFE SCORE UPDATE -----------------
async function addLessonScore(userId: string, points: number) {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("score, m0l1, lessons")
    .eq("id", userId)
    .single();

  if (fetchError) {
    console.error("Error fetching user data:", fetchError);
    return;
  }

  const totalScore = userData.score ?? 0;
  const lessonScore = userData.m0l1 ?? 0;
  const lessonCount = userData.lessons ?? 0;

   // First-time attempt only adds to total score
  const isFirstAttempt = lessonScore === 0;
  const newTotalScore = isFirstAttempt ? totalScore + points : totalScore;

  // Always update lesson score if it's higher
  const newLessonScore = Math.max(lessonScore, points);

  // Increment lesson counter only if first non-zero score
  const incrementLesson = isFirstAttempt && points > 0 ? lessonCount + 1 : lessonCount;


  const { data, error: updateError } = await supabase
    .from("users")
    .update({ score: newTotalScore, m0l1: newLessonScore, lessons: incrementLesson })
    .eq("id", userId)
    .select();

  if (updateError) console.error("Error updating score:", updateError);
  else console.log("Score updated:", data);
}

/* ---------- LESSON DATA ---------- */
const letters = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N"];

type Asset = { img: string; video: string };
// Build asset URLs from Supabase public storage bucket (replace <letter> with the letter)
// Example: https://zyuqouhgbyjomlztsbaz.supabase.co/storage/v1/object/public/Sign%20Images/A.jpg
// Example: https://zyuqouhgbyjomlztsbaz.supabase.co/storage/v1/object/public/Sign%20Videos/A.mov
const ASSETS: Record<string, Asset> = letters.reduce((acc, l) => {
  const encoded = encodeURIComponent(l);
  acc[l] = { 
    img: `https://zyuqouhgbyjomlztsbaz.supabase.co/storage/v1/object/public/Sign%20Images/${encoded}.jpg`,
    video: `https://zyuqouhgbyjomlztsbaz.supabase.co/storage/v1/object/public/Sign%20Videos/${encoded}.MOV`
  };
  return acc;
}, {} as Record<string, Asset>);

const PLACEHOLDER = { 
  img: `https://dummyimage.com/600x400/eeeeee/000000.png&text=No+Image`,
  video: `https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4`
};

function getAsset(key?: string): Asset {
  if (!key) return PLACEHOLDER;
  return ASSETS[key] ?? PLACEHOLDER;
}

/* potential fix to error
const ASSETS: Record<string, { img: string }> = letters.reduce((acc, l) => {
  acc[l] = { img: `https://dummyimage.com/600x400/eeeeee/000000.png&text=Sign+${l}` };
  return acc;
}, {} as Record<string, { img: string }>);
*/
/* ---------- UTILITIES ---------- */
function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- DRAG & DROP GAME (friend’s version) ---------- */
function DragDropGame({ letters, onDone }: { letters: string[]; onDone: (score: number) => void }) {
  type Bin = { letter: string; placed?: string };

  const [bins, setBins] = useState<Bin[]>(() => letters.map((l) => ({ letter: l })));
  const [tiles, setTiles] = useState<string[]>(() => shuffle(letters));
  const [checked, setChecked] = useState<boolean>(false);

  const onDragStart = (e: React.DragEvent<HTMLImageElement>, token: string) => {
    // normalize token to a simple trimmed string to avoid accidental spacing/formatting issues
    const t = (token ?? "").toString().trim();
    // Prevent parent elements / other controls from receiving dragstart
    e.stopPropagation();
    try {
      // Use the image itself as the drag image so buttons/controls aren't used as drag ghost
      const img = e.currentTarget as HTMLImageElement;
      // offsets so the cursor is near the image
      e.dataTransfer.setDragImage(img, img.width / 2, img.height / 2);
    } catch (err) {
      // ignore if setDragImage fails in some browsers
    }
    e.dataTransfer.setData("text/plain", t);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>, target: string) => {
    if (checked) return;
    let token = e.dataTransfer.getData("text/plain")?.toString() ?? "";
    token = token.trim();
    if (!token) return;
    // only accept tokens that match our asset keys (guard against malformed dataTransfer values)
    if (!ASSETS[token]) return;
    const had = bins.find((b) => b.letter === target)?.placed;
    setBins((prev: Bin[]) =>
      prev.map((b: Bin) =>
        b.letter === target ? { ...b, placed: token } : b
      )
    );
    setTiles((prev: string[]) => {
      const without = prev.filter((t) => t !== token);
      return had ? shuffle(without.concat([had])) : without;
    });
  };

  const removeFromBin = (letter: string) => {
    const found = bins.find((b) => b.letter === letter);
    const placed = found?.placed;
    if (!placed) return;
    setBins((prev: Bin[]) =>
      prev.map((b: Bin) =>
        b.letter === letter ? { ...b, placed: undefined } : b
      )
    );
    setTiles((prev: string[]) => shuffle(prev.concat([placed])));
  };

  const allFilled = bins.every((b) => !!b.placed);
  const correctMap = useMemo(() => {
    const obj: Record<string, boolean> = {};
    bins.forEach((b) => (obj[b.letter] = b.placed === b.letter));
    return obj;
  }, [bins]);

  const handleCheck = () => setChecked(true);
  const handleRetry = () => {
    setChecked(false);
    setBins(letters.map((l) => ({ letter: l })));
    setTiles(shuffle(letters));
  };

  const handleContinue = () => {
    const correctCount = bins.filter((b) => b.placed === b.letter).length;
    onDone(correctCount); // pass the score to parent
  };

  return (
    <Card mt="xl" p="xl" radius="lg" shadow="md">
      <Title order={3} mb="md">Game 1 – Match the Signs!</Title>
      <Text size="sm" mb="sm">
        T Drag each sign onto its matching letter. Double-click to remove a card before checking.
      </Text>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
  {bins.map((b) => {
          const borderColor = checked
            ? b.placed
              ? b.placed === b.letter
                ? "2px solid #28a745"
                : "2px solid #dc3545"
              : "2px dashed #ccc"
            : "2px dashed #ccc";
          return (
            <div
              key={b.letter}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, b.letter)}
                    onDoubleClick={() => !checked && removeFromBin(b.letter)}
              style={{
                border: borderColor,
                borderRadius: "12px",
                padding: "8px",
                textAlign: "center",
                background: "#fff",
              }}
            >
              <Text fw={600}>{b.letter}</Text>
              <div style={{ height: "90px", position: "relative" }}>
                    {b.placed ? (
                  <>
                    <img
                      src={getAsset(b.placed).img}
                      alt={b.placed ?? "placed"}
                      crossOrigin="anonymous"
                      onError={(e) => {
                        const el = e.currentTarget as HTMLImageElement;
                        console.warn("Image load failed, falling back to placeholder:", el.src);
                        if (el.src !== PLACEHOLDER.img) el.src = PLACEHOLDER.img;
                      }}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "8px",
                        objectFit: "contain",
                      }}
                    />
                    {!checked && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromBin(b.letter);
                        }}
                        style={{
                          position: "absolute",
                          top: "4px",
                          right: "4px",
                          fontSize: "10px",
                          padding: "2px 5px",
                          background: "white",
                          border: "1px solid #ccc",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </>
                ) : (
                  <div
                    style={{
                      height: "100%",
                      background: "#f8f9fa",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      color: "#aaa",
                    }}
                  >
                    Drop here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Group mb="md" wrap="wrap">
        {tiles.map((t) => (
          <img
          key={t}
          src={getAsset(t).img}
          alt={t}
              crossOrigin="anonymous"
              onError={(e) => {
                const el = e.currentTarget as HTMLImageElement;
                console.warn("Tile image failed to load, falling back:", el.src);
                if (el.src !== PLACEHOLDER.img) el.src = PLACEHOLDER.img;
              }}
              draggable={!checked}
              onDragStart={(e) => onDragStart(e, t)}
              style={{
                width: "100px",
                height: "80px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                cursor: checked ? "not-allowed" : "grab",
                background: "#fff",
                userSelect: 'none',
                touchAction: 'manipulation',
              }}
            />
        ))}
      </Group>

      <Group justify="space-between">
        {!checked ? (
          <Button onClick={handleCheck} disabled={!allFilled} draggable={false} onDragStart={(e) => e.preventDefault()}>
            Check
          </Button>
        ) : (
          <>
            <Button color="green" onClick={handleContinue} draggable={false} onDragStart={(e) => e.preventDefault()}>
              Continue
            </Button>
            <Button variant="outline" onClick={handleRetry} draggable={false} onDragStart={(e) => e.preventDefault()}>
              Retry
            </Button>
          </>
        )}
      </Group>
    </Card>
  );
}

/* ---------- CAMERA RECAP GAME (friend’s version) ---------- */
function CameraRecap({ letters, onDone }: { letters: string[]; onDone: (score: number) => void }) {
  const [index, setIndex] = useState<number>(0);
  const [result, setResult] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const target = letters[index];

  const stopCamera = () => {
    const v = videoRef.current;
    const stream = v && (v as HTMLVideoElement).srcObject as MediaStream | null;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      if (v) (v as HTMLVideoElement).srcObject = null;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) (videoRef.current as HTMLVideoElement).srcObject = stream;
      } catch (err) {
        setError("Camera access denied. Please allow camera access.");
      }
    })();

    return () => {
      stopCamera();
    };
  }, []);

  const [correctCount, setCorrectCount] = useState(0);

  const capture = () => {
    const ok = new Date().getSeconds() % 2 === 0; // placeholder check
    setResult(ok);
    if (ok) setCorrectCount((prev) => prev + 1);
  };
  const next = () => {
    if (index < letters.length - 1) {
      setIndex(i => i + 1);
      setResult(null);
    } else {
      // Stop camera explicitly before signalling finished to parent (ensures camera is turned off immediately)
      stopCamera();
      onDone(correctCount); // pass total correct answers
    }
  };


  return (
    <Card mt="xl" p="xl" radius="lg" shadow="md">
      <Title order={3} mb="md">Game 2 – Show the Sign!</Title>
      <Text size="sm" mb="sm">
        Please sign the letter <strong>{target}</strong> in front of your camera.
      </Text>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "1rem",
        }}
      >
        <div>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              height: "240px",
              borderRadius: "12px",
              background: "black",
              objectFit: "cover"
            }}
          />
          <Group mt="sm">
            <Button onClick={capture}>Capture</Button>
            {result !== null && (
              <Button color="green" onClick={next}>
                {index === letters.length - 1 ? "Finish" : "Next"}
              </Button>
            )}
          </Group>
          {error && <Text c="red" size="sm" mt="xs">{error}</Text>}
        </div>
        <div>
          <Text size="sm" mb="xs" c="dimmed">Reference Sign</Text>
          <img
            src={getAsset(target).img}
            alt={target}
            crossOrigin="anonymous"
            onError={(e) => {
              const el = e.currentTarget as HTMLImageElement;
              console.warn("Reference image failed to load, falling back:", el.src);
              if (el.src !== PLACEHOLDER.img) el.src = PLACEHOLDER.img;
            }}
            style={{ 
              width: "100%", 
              height: "240px",
              borderRadius: "12px",
              objectFit: "contain"
            }}
          />
          {result !== null && (
            <Text mt="sm" fw={600} c={result ? "green" : "red"}>
              {result ? "Looks good!" : "Try again!"}
            </Text>
          )}
        </div>
      </div>
    </Card>
  );
}

/* ---------- MAIN LESSON (your original UI kept) ---------- */
export default function Lesson1Page() {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState("learn"); // learn → dragdrop → camera → done
  const currentLetter = letters[index];
  const progress = ((index + 1) / letters.length) * 100;

  // main image will load directly from assets; debug UI removed

  //supaj get userid
  const [userId, setUserId] = useState<string | null>(null);
  const [scoreUpdated, setScoreUpdated] = useState(false);

   // ✅ Declare these BEFORE useEffect
  const [dragDropScore, setDragDropScore] = useState(0);
  const [cameraScore, setCameraScore] = useState(0);
  
   // Get user ID from Supabase Auth on page load
  useEffect(() => {
    (async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) console.error("Error fetching user:", error);
      else if (user) setUserId(user.id);
    })();
  }, []);

   // update score once when lesson done
  useEffect(() => {
    if (stage === "done" && userId && !scoreUpdated) {
      const totalPoints = dragDropScore + cameraScore; // sum of both games
      addLessonScore(userId, totalPoints);
      setScoreUpdated(true);
    }
  }, [stage, userId, scoreUpdated, dragDropScore, cameraScore]);

  // Robust fallback: if we leave the camera stage for any reason, stop any active video streams
  useEffect(() => {
    if (stage !== "camera") {
      // Stop all video streams on the page
      const stopAllCameras = () => {
        try {
          const vids = Array.from(document.querySelectorAll("video")) as HTMLVideoElement[];
          vids.forEach((v) => {
            const stream = v.srcObject as MediaStream | null;
            if (stream) {
              stream.getTracks().forEach((t) => t.stop());
              v.srcObject = null;
            }
          });
          console.log("Camera streams stopped due to stage change");
        } catch (err) {
          console.warn("Error stopping camera streams:", err);
        }
      };
      
      // Use a small delay to ensure the component has fully unmounted
      const timeoutId = setTimeout(stopAllCameras, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [stage]);


  const next = () => setIndex((i) => Math.min(i + 1, letters.length - 1));
  const prev = () => setIndex((i) => Math.max(i - 1, 0));

  // Preload images for this lesson when in learning stage so they are available in games
  useEffect(() => {
    if (stage !== 'learn') return;
    const imgs: HTMLImageElement[] = [];
    letters.forEach((l) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = getAsset(l).img;
      img.onload = () => {/* cached */};
      img.onerror = () => console.warn('Preload failed for', img.src);
      imgs.push(img);
    });
    return () => { imgs.forEach(i => { i.onload = null; i.onerror = null; }); };
  }, [stage]);


  // When DragDrop finishes
  if (stage === "dragdrop")
    return <DragDropGame 
              letters={["A","B","C","D","E"]} 
              onDone={async (score:number) => {
              setDragDropScore(score);
              setStage("camera");
              if (userId) await updateLessonProgress(userId, 2); // first game done
          }}  />;

  // When CameraRecap finishes
  if (stage === "camera")
    return <CameraRecap 
              letters={["F","G","H","I","J"]} 
              onDone={async (score: number) => { // <-- async added
                setCameraScore(score*3);
                setStage("done");
                if (userId) {
                  await updateLessonProgress(userId, 3); // final stage done
                  await addLessonScore(userId, dragDropScore + score*3); // total score updated only now
                }
            }} />;

  
  if (stage === "done") {
    const totalScore = dragDropScore + cameraScore;

    // ⭐ Determine star rating
    const stars =
      totalScore >= 15 ? 3 :
      totalScore >= 10 ? 2 :
      totalScore >= 5 ? 1 : 0;

    // Create star icons (🟡 = earned, ⚫ = not earned)
    const starIcons = [...Array(3)].map((_, i) => (
      <span
        key={i}
        style={{
          fontSize: "28px",
          margin: "0 4px",
          color: i < stars ? "#FFD700" : "#ccc",
        }}
      >
        ★
      </span>
    ));

    return (
      <Container py="xl">
        <Card p="xl" ta="center">
          <Title order={2} mb="md">Lesson 1 Complete 🎉</Title>
          <Text mb="md">You’ve finished learning and both recap games!</Text>

          <Card
            withBorder
            shadow="sm"
            radius="md"
            p="lg"
            mb="lg"
            style={{ maxWidth: 400, margin: "0 auto" }}
          >
            {/* ✅ Show scores here */}
            <Text fw={600} mb="xs">
              Results Summary
            </Text>
            <Text>🧩 Drag & Drop Game: {dragDropScore}/5 points</Text>
            <Text>📷 SignSnap Game: {cameraScore}/15 points</Text>
            <Text fw={700} mt="sm" c="green">
              Total Score: {dragDropScore + cameraScore} points
            </Text>

            <div style={{ marginTop: "1rem" }}>
              <Text fw={600} mb="xs">Stars Earned</Text>
              <div>{starIcons}</div>

              <div style={{ marginTop: "0.5rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <Text size="sm" c="dimmed" style={{ minWidth: "70px", textAlign: "center" }}>⭐⭐⭐</Text>
                  <Text size="sm" c="dimmed">15 or more points</Text>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <Text size="sm" c="dimmed" style={{ minWidth: "70px", textAlign: "center" }}>⭐⭐</Text>
                  <Text size="sm" c="dimmed">10 or more points</Text>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <Text size="sm" c="dimmed" style={{ minWidth: "70px", textAlign: "center" }}>⭐</Text>
                  <Text size="sm" c="dimmed">5 or more points</Text>
                </div>
              </div>  

            </div>


          </Card>

          <Link href="/main/learning" style={{ textDecoration: "none" }}>
            <Button color="green">Back to Learning Corner</Button>
          </Link>
        </Card>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      {/* Header */}
      <Group justify="space-between" mb="xl">
        <div>
          <Title order={1} mb="xs" style={{ color: "var(--color-primary)" }}>
            Module 0 – Lesson 1
          </Title>
          <Text size="lg" c="dimmed">
            ASL Alphabets (A–N)
          </Text>
        </div>
        <Link href="/main/learning" style={{ textDecoration: "none" }}>
          <Button variant="light">← Back to Learning Corner</Button>
        </Link>
      </Group>

      {/* Lesson Card (your original design) */}
      <Card
        p="xl"
        radius="lg"
        shadow="lg" // Equal shadow all around
        style={{
          backgroundColor: "var(--color-card)",
          border: "1px solid var(--color-border)",
        }}
      >
        {/* Large Letter */}
        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
          <Text
            size="80px"
            fw={900}
            style={{ color: "var(--color-accent)", letterSpacing: "4px" }}
          >
            {currentLetter}
          </Text>
        </div>

        {/* Image + Video side by side */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "2rem",
            marginBottom: "2rem",
            alignItems: "start",
          }}
        >
          <div>
            <Text fw={600} mb="xs" ta="center">ASL Sign Image</Text>
            <img
              src={getAsset(currentLetter).img}
              alt={currentLetter}
              crossOrigin="anonymous"
              onError={(e) => {
                const el = e.currentTarget as HTMLImageElement;
                console.warn('Main lesson img error, falling back:', el.src);
                if (el.src !== PLACEHOLDER.img) el.src = PLACEHOLDER.img;
              }}
              style={{ 
                borderRadius: "12px", 
                width: "100%", 
                height: "280px",
                objectFit: "contain"
              }}
            />
          </div>
          <div>
            <Text fw={600} mb="xs" ta="center">Demonstration Video</Text>
            <video
              key={currentLetter} // Force re-render when letter changes
              src={getAsset(currentLetter).video}
              controls
              autoPlay
              loop
              muted
              onError={(e) => {
                const el = e.currentTarget as HTMLVideoElement;
                console.warn(`Video load failed for letter ${currentLetter}:`, el.src);
                // Fallback to placeholder video
                if (el.src !== PLACEHOLDER.video) {
                  el.src = PLACEHOLDER.video;
                }
              }}
              onLoadStart={() => {
                console.log(`Loading video for letter ${currentLetter}:`, getAsset(currentLetter).video);
              }}
              style={{ 
                borderRadius: "12px", 
                width: "100%", 
                height: "280px",
                objectFit: "cover"
              }}
            />
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={progress} mb="lg" color="var(--color-primary)" size="lg" radius="xl" />

        {/* Navigation */}
        <Group justify="space-between" mt="md">
          <Button onClick={prev} disabled={index === 0} variant="outline">
            Previous
          </Button>
          {index < letters.length - 1 ? (
            <Button onClick={next}>Next</Button>
          ) : (
            // After finishing learning pages
            <Button color="green" onClick={async () => {
              setStage("dragdrop");
              if (userId) await updateLessonProgress(userId, 1); // learning done
            }}>
              Start Games
            </Button>
          )}
        </Group>

        <Text size="sm" mt="md" ta="center" c="dimmed">
          {index + 1} of {letters.length}
        </Text>
      </Card>

      {/* Motivation Footer */}
      <Card
        p="lg"
        mt="xl"
        style={{
          backgroundColor: "var(--color-primary)",
          color: "white",
          textAlign: "center",
        }}
      >
        <Group justify="center" mb="md">
          <ThemeIcon size={40} style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
            <IconHeart size={20} color="white" />
          </ThemeIcon>
          <div>
            <Text fw={600}>Keep it up!</Text>
            <Text size="xs" opacity={0.9}>
              You’re doing great — every sign counts!
            </Text>
          </div>
        </Group>
      </Card>
    </Container>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Container, Title, Text, Button, Group, Card } from "@mantine/core";
import Link from "next/link";

//supaj
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);


/* ---------- DATA ---------- */
const numbers = Array.from({ length: 20 }, (_, i) => (i + 1).toString());
const ASSETS = numbers.map((n) => ({
  number: n,
  image: `https://dummyimage.com/600x400/eeeeee/000000.png&text=Sign+${n}`,
}));

/* ---------- UTILITY ---------- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Only updates m0l3p (progress)
async function updateLessonProgress(userId: string, progressStep: number) {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("m0l3p")
    .eq("id", userId)
    .single();

  if (fetchError) return console.error("Error fetching progress:", fetchError);

  const currentProgress = userData.m0l3p ?? 0;
  const newProgress = Math.max(currentProgress, progressStep); // never go backward

  const { data, error: updateError } = await supabase
    .from("users")
    .update({ m0l3p: newProgress })
    .eq("id", userId)
    .select();

  if (updateError) console.error("Error updating progress:", updateError);
  else console.log("Progress updated:", data);
}

// Add lesson score to Supabase
async function addLessonScore(userId: string, points: number) {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("score, m0l3, lessons")
    .eq("id", userId)
    .single();

  if (fetchError) return console.error("Error fetching user data:", fetchError);

  const totalScore = userData.score ?? 0;
  const lessonScore = userData.m0l3 ?? 0;
  const lessonCount = userData.lessons ?? 0;

  const isFirstAttempt = lessonScore === 0;
  const newTotalScore = isFirstAttempt ? totalScore + points : totalScore;
  const newLessonScore = Math.max(lessonScore, points);

  // Increment lesson counter only if first non-zero score
  const incrementLesson = isFirstAttempt && points > 0 ? lessonCount + 1 : lessonCount;

  const { data, error: updateError } = await supabase
    .from("users")
    .update({ score: newTotalScore, m0l3: newLessonScore, lessons: incrementLesson })
    .eq("id", userId)
    .select();

  if (updateError) console.error("Error updating score:", updateError);
  else console.log("Score updated:", data);
}

/* ---------- QUICK TAP GAME ---------- */
function QuickTapGame({ numbers, onDone }) {
  const [target, setTarget] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [gameOver, setGameOver] = useState(false);

  // Initialize
  useEffect(() => {
    startRound();
  }, []);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      setGameOver(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const startRound = () => {
    const shuffled = shuffle(numbers);
    const newTarget = shuffled[0];
    const distractors = shuffled.slice(1, 5);
    const newOptions = shuffle([newTarget, ...distractors]);
    setTarget(newTarget);
    setOptions(newOptions);
  };

  const handleClick = (num) => {
    if (gameOver) return;
    if (num === target) {
      setScore((s) => s + 1);
      startRound(); // New round after correct answer
    } else {
      setScore((s) => Math.max(0, s - 1)); // Penalty for wrong tap
    }
  };

  const handleRestart = () => {
    setScore(0);
    setTimeLeft(20);
    setGameOver(false);
    startRound();
  };

  return (
    <Card mt="xl" p="xl" radius="lg" shadow="md">
      <Title order={3} mb="md">Game – Quick Tap Challenge!</Title>

      {!gameOver ? (
        <>
          <Text size="sm" mb="md">
            Tap the correct number sign as fast as you can! You have{" "}
            <strong>{timeLeft}</strong> seconds.
          </Text>

          {/* Target number */}
          <Text
            size="xl"
            fw={700}
            ta="center"
            mb="lg"
            style={{ color: "var(--color-primary)" }}
          >
            Find: {target ? target : "?"}
          </Text>

          {/* Options (5 random numbers) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
              gap: "1rem",
              justifyItems: "center",
              marginBottom: "1rem",
            }}
          >
            {options.map((num) => (
              <button
                key={num}
                onClick={() => handleClick(num)}
                style={{
                  border: "2px solid var(--color-border)",
                  borderRadius: "12px",
                  overflow: "hidden",
                  cursor: "pointer",
                  background: "#fff",
                  transition: "0.2s",
                  width: "100px",
                  height: "100px",
                }}
              >
                <img
                  src={`https://dummyimage.com/100x100/eeeeee/000000.png&text=${num}`}
                  alt={`Sign ${num}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </button>
            ))}
          </div>

          <Text ta="center" mt="sm">
            Score: <strong>{score}</strong>
          </Text>
        </>
      ) : (
        <>
          <Title order={4} ta="center" mb="sm">
            Time’s Up!
          </Title>
          <Text ta="center" mb="md">
            Final Score: <strong>{score}</strong>
          </Text>
          <Group justify="center">
            <Button onClick={handleRestart}>Retry</Button>
            <Button color="green" onClick={() => onDone(score)}>
              Continue
            </Button>

          </Group>
        </>
      )}
    </Card>
  );
}

/* ---------- MAIN LESSON ---------- */
export default function Lesson3Page() {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState("learn"); // learn → game → done
  const [gameScore, setGameScore] = useState(0);

  const [userId, setUserId] = useState<string | null>(null);
  const [scoreUpdated, setScoreUpdated] = useState(false);

  const current = ASSETS[index];

  // Get user ID from Supabase Auth
  useEffect(() => {
    (async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) console.error("Error fetching user:", error);
      else if (user) setUserId(user.id);
    })();
  }, []);

  // Update score once game done
  const handleGameDone = async (score: number) => {
    setGameScore(score); // store the score
    setStage("done");
    if (userId && !scoreUpdated) {
      // Update score
      await addLessonScore(userId, score);

      // ✅ Update lesson progress
      await updateLessonProgress(userId, 2);
      setScoreUpdated(true);
    }
  };

  const next = () => setIndex((i) => Math.min(i + 1, ASSETS.length - 1));
  const prev = () => setIndex((i) => Math.max(i - 1, 0));

  if (stage === "game") return <QuickTapGame numbers={numbers} onDone={handleGameDone} />;

  if (stage === "done"){
    const totalScore = gameScore;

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
          <Title order={2} mb="md">Lesson 3 Complete 🎉</Title>
          <Text mb="md">You’ve finished learning and completed the Quick Tap Challenge!</Text>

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
            <Text>🧩 Matching Game: {gameScore} points</Text>
            <Text fw={700} mt="sm" c="green">
              Total Score: {gameScore} points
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
  // ---------- LESSON CONTENT ----------
  return (
    <Container size="lg" py="xl">
      {/* Lesson Card & Navigation */}
      <Card p="xl" radius="lg" shadow="md" style={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)" }}>
        <Title order={2} mb="md" style={{ color: "var(--color-primary)", textAlign: "center" }}>Lesson 3: ASL Numbers (1–20)</Title>

        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
          <Text size="80px" fw={900} style={{ color: "var(--color-accent)", letterSpacing: "4px" }}>{current.number}</Text>
        </div>

        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <Text fw={600} mb="xs" ta="center">ASL Sign Image</Text>
          <img src={current.image} alt={`ASL sign for number ${current.number}`} style={{ borderRadius: "12px", width: "80%", maxWidth: "500px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
        </div>

        <Group justify="space-between" mt="xl">
          <Button onClick={prev} disabled={index === 0} variant="outline" style={{ borderColor: "var(--color-primary)", color: "var(--color-primary)" }}>Previous</Button>
          {index < ASSETS.length - 1 ? (
            <Button onClick={next} variant="filled" style={{ backgroundColor: "var(--color-primary)" }}>Next</Button>
          ) : (
            // After finishing learning pages
                        <Button color="green" onClick={async () => {
                          setStage("game");
                          if (userId) await updateLessonProgress(userId, 1); // learning done
                        }}>
                          Start Games
                        </Button>
          )}
        </Group>

        <Text size="sm" mt="md" ta="center" c="dimmed">{index + 1} of {ASSETS.length}</Text>
      </Card>
    </Container>
  );
}

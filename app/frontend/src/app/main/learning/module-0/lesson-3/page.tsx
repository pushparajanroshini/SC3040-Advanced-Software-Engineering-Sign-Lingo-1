"use client";

import { useState, useEffect } from "react";
import { Container, Title, Text, Button, Group, Card } from "@mantine/core";
import Link from "next/link";

//supaj
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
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


// Add lesson score to Supabase
async function addLessonScore(userId: string, points: number) {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("score, m0l3")
    .eq("id", userId)
    .single();

  if (fetchError) return console.error("Error fetching user data:", fetchError);

  const totalScore = userData.score ?? 0;
  const lessonScore = userData.m0l3 ?? 0;

  const isFirstAttempt = lessonScore === 0;
  const newTotalScore = isFirstAttempt ? totalScore + points : totalScore;
  const newLessonScore = Math.max(lessonScore, points);

  const { data, error: updateError } = await supabase
    .from("users")
    .update({ score: newTotalScore, m0l3: newLessonScore })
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
            <Button color="green" onClick={onDone(score)}>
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
  const handleGameDone = (score: number) => {
    setStage("done");
    if (userId && !scoreUpdated) {
      addLessonScore(userId, score);
      setScoreUpdated(true);
    }
  };

  const next = () => setIndex((i) => Math.min(i + 1, ASSETS.length - 1));
  const prev = () => setIndex((i) => Math.max(i - 1, 0));

  if (stage === "game") return <QuickTapGame numbers={numbers} onDone={handleGameDone} />;

  if (stage === "done")
    return (
      <Container py="xl">
        <Card p="xl" ta="center">
          <Title order={2} mb="md">Lesson 3 Complete 🎉</Title>
          <Text mb="md">You’ve finished learning and completed the Quick Tap Challenge!</Text>
          <Link href="/main/learning" style={{ textDecoration: "none" }}>
            <Button color="green">Back to Learning Corner</Button>
          </Link>
        </Card>
      </Container>
    );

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
            <Button variant="filled" color="green" onClick={() => setStage("game")}>Start Game</Button>
          )}
        </Group>

        <Text size="sm" mt="md" ta="center" c="dimmed">{index + 1} of {ASSETS.length}</Text>
      </Card>
    </Container>
  );
}

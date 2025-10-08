"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Card,
  Progress,
  ThemeIcon,
} from "@mantine/core"
import Link from "next/link"
import { IconHeart } from "@tabler/icons-react"

/* ---------- TYPES ---------- */
interface AssetMap {
  [key: string]: { img: string }
}

interface Bin {
  letter: string
  placed?: string
}

interface DragDropGameProps {
  letters: string[]
  onDone: () => void
}

interface CameraRecapProps {
  letters: string[]
  onDone: () => void
}

type LessonStage = "learn" | "dragdrop" | "camera" | "done"

/* ---------- LESSON DATA ---------- */
const letters: string[] = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
]

const ASSETS: AssetMap = letters.reduce<AssetMap>((acc, l) => {
  acc[l] = { img: `https://dummyimage.com/600x400/eeeeee/000000.png&text=Sign+${l}` }
  return acc
}, {})

/* ---------- UTILITIES ---------- */
function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ---------- DRAG & DROP GAME ---------- */
function DragDropGame({ letters, onDone }: DragDropGameProps) {
  const [bins, setBins] = useState<Bin[]>(() => letters.map((l) => ({ letter: l })))
  const [tiles, setTiles] = useState<string[]>(() => shuffle(letters))
  const [checked, setChecked] = useState<boolean>(false)

  const onDragStart = (e: React.DragEvent<HTMLImageElement>, token: string) =>
    e.dataTransfer.setData("text/plain", token)

  // ✅ FIX 1: Guard invalid or undefined tokens
  const onDrop = (e: React.DragEvent<HTMLDivElement>, target: string) => {
    if (checked) return
    const token = e.dataTransfer.getData("text/plain")
    if (!token || !ASSETS[token]) return
    const had = bins.find((b) => b.letter === target)?.placed

    setBins((prev) =>
      prev.map((b) => (b.letter === target ? { ...b, placed: token } : b))
    )

    setTiles((prev) => {
      const without = prev.filter((t) => t !== token)
      return had ? shuffle([...without, had]) : without
    })
  }

  const removeFromBin = (letter: string) => {
    const found = bins.find((b) => b.letter === letter)
    const placed = found?.placed
    if (!placed) return
    setBins((prev) =>
      prev.map((b) => (b.letter === letter ? { ...b, placed: undefined } : b))
    )
    setTiles((prev) => shuffle([...prev, placed]))
  }

  const allFilled = bins.every((b) => !!b.placed)

  const correctMap = useMemo<Record<string, boolean>>(() => {
    const obj: Record<string, boolean> = {}
    bins.forEach((b) => (obj[b.letter] = b.placed === b.letter))
    return obj
  }, [bins])

  const handleCheck = () => setChecked(true)

  const handleRetry = () => {
    setChecked(false)
    setBins(letters.map((l) => ({ letter: l })))
    setTiles(shuffle(letters))
  }

  return (
    <Card mt="xl" p="xl" radius="lg" shadow="md">
      <Title order={3} mb="md">
        Game 1 – Match the Signs!
      </Title>
      <Text size="sm" mb="sm">
        Drag each sign onto its matching letter. Double-click to remove a card before
        checking.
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
            : "2px dashed #ccc"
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
                {/* ✅ FIX 2: Safe check for ASSETS[b.placed] */}
                {b.placed && ASSETS[b.placed] ? (
                  <>
                    <img
                      src={ASSETS[b.placed].img}
                      alt={b.placed}
                      style={{
                        width: "100%",
                        borderRadius: "8px",
                        objectFit: "cover",
                      }}
                    />
                    {!checked && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFromBin(b.letter)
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
          )
        })}
      </div>

      <Group mb="md" wrap="wrap">
        {tiles.map((t) => (
          <img
            key={t}
            src={ASSETS[t].img}
            alt={t}
            draggable={!checked}
            onDragStart={(e) => onDragStart(e, t)}
            style={{
              width: "100px",
              height: "80px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              cursor: checked ? "not-allowed" : "grab",
              background: "#fff",
            }}
          />
        ))}
      </Group>

      <Group justify="space-between">
        {!checked ? (
          <Button onClick={handleCheck} disabled={!allFilled}>
            Check
          </Button>
        ) : (
          <>
            <Button color="green" onClick={onDone}>
              Continue
            </Button>
            <Button variant="outline" onClick={handleRetry}>
              Retry
            </Button>
          </>
        )}
      </Group>
    </Card>
  )
}

/* ---------- CAMERA RECAP GAME ---------- */
function CameraRecap({ letters, onDone }: CameraRecapProps) {
  const [index, setIndex] = useState<number>(0)
  const [result, setResult] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const target = letters[index]

  useEffect(() => {
    ;(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        })
        if (videoRef.current) videoRef.current.srcObject = stream
      } catch {
        setError("Camera access denied. Please allow camera access.")
      }
    })()
    return () => {
      const v = videoRef.current
      if (v && v.srcObject instanceof MediaStream)
        v.srcObject.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const capture = () => {
    const ok = new Date().getSeconds() % 2 === 0
    setResult(ok)
  }

  const next = () => {
    if (index < letters.length - 1) {
      setIndex((i) => i + 1)
      setResult(null)
    } else {
      // ✅ Stop camera before finishing
      const v = videoRef.current
      if (v && v.srcObject instanceof MediaStream) {
        v.srcObject.getTracks().forEach((t) => t.stop())
        v.srcObject = null
      }
      onDone()
    }
  }


  return (
    <Card mt="xl" p="xl" radius="lg" shadow="md">
      <Title order={3} mb="md">
        Game 2 – Show the Sign!
      </Title>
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
              borderRadius: "12px",
              background: "black",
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
          {error && (
            <Text c="red" size="sm" mt="xs">
              {error}
            </Text>
          )}
        </div>

        <div>
          <Text size="sm" mb="xs" c="dimmed">
            Reference Sign
          </Text>
          <img
            src={`https://dummyimage.com/400x250/eeeeee/000000.png&text=${target}`}
            alt={target}
            style={{ width: "100%", borderRadius: "12px" }}
          />
          {result !== null && (
            <Text mt="sm" fw={600} c={result ? "green" : "red"}>
              {result ? "Looks good!" : "Try again!"}
            </Text>
          )}
        </div>
      </div>
    </Card>
  )
}

/* ---------- MAIN LESSON ---------- */
export default function Lesson1Page() {
  const [index, setIndex] = useState<number>(0)
  const [stage, setStage] = useState<LessonStage>("learn")
  const currentLetter = letters[index]
  const progress = ((index + 1) / letters.length) * 100

  const next = () => setIndex((i) => Math.min(i + 1, letters.length - 1))
  const prev = () => setIndex((i) => Math.max(i - 1, 0))

  if (stage === "dragdrop")
    return <DragDropGame letters={["A", "B", "C", "D", "E"]} onDone={() => setStage("camera")} />

  if (stage === "camera")
    return <CameraRecap letters={["F", "G", "H", "I", "J"]} onDone={() => setStage("done")} />

  if (stage === "done")
    return (
      <Container py="xl">
        <Card p="xl" ta="center">
          <Title order={2} mb="md">
            Lesson 1 Complete 🎉
          </Title>
          <Text mb="md">You’ve finished learning and both recap games!</Text>
          <Link href="/main/learning" style={{ textDecoration: "none" }}>
            <Button color="green">Back to Learning Corner</Button>
          </Link>
        </Card>
      </Container>
    )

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

      {/* Lesson Card */}
      <Card
        p="xl"
        radius="lg"
        shadow="lg"
        style={{
          backgroundColor: "var(--color-card)",
          border: "1px solid var(--color-border)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
          <Text
            size="80px"
            fw={900}
            style={{ color: "var(--color-accent)", letterSpacing: "4px" }}
          >
            {currentLetter}
          </Text>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "2rem",
            marginBottom: "2rem",
          }}
        >
          <div>
            <Text fw={600} mb="xs" ta="center">
              ASL Sign Image
            </Text>
            <img
              src={`https://dummyimage.com/600x400/eeeeee/000000.png&text=Sign+${currentLetter}`}
              alt={currentLetter}
              style={{ borderRadius: "12px", width: "100%" }}
            />
          </div>
          <div>
            <Text fw={600} mb="xs" ta="center">
              Demonstration Video
            </Text>
            <video
              src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
              controls
              autoPlay
              loop
              muted
              style={{ borderRadius: "12px", width: "100%" }}
            />
          </div>
        </div>

        <Progress value={progress} mb="lg" color="var(--color-primary)" size="lg" radius="xl" />

        <Group justify="space-between" mt="md">
          <Button onClick={prev} disabled={index === 0} variant="outline">
            Previous
          </Button>
          {index < letters.length - 1 ? (
            <Button onClick={next}>Next</Button>
          ) : (
            <Button color="green" onClick={() => setStage("dragdrop")}>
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
  )
}

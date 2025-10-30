"use client";
import { createClient } from "@supabase/supabase-js"; //subaj
import { IconVideo, IconUpload, IconVolume, IconCamera, IconCheck, IconX, IconPhoto } from "@tabler/icons-react";
import { apiClient } from "@/lib/api";
import { 
  updateLessonProgress, 
  addLessonScore, 
  processCameraGameResult, 
  updateCameraGameProgressAndScore,
  CAMERA_GAME_CONFIGS 
} from "@/lib/lessonProgress";
import { Container, Progress, ThemeIcon, Button, Title, Group, Stack, Text, Card, Image, FileInput, Select, Radio, Textarea, Alert, Loader, Box } from "@mantine/core";
import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { IconHeart } from "@tabler/icons-react";

// TypeScript interfaces for CameraRecap
interface CameraRecapProps {
  letters: string[];
  onDone: (correctAnswers: number, totalQuestions: number) => void;
}

interface ASLAnalysisResult {
  analysis: string;
  letter_range: string;
  model_used: string;
  expected_letter: string;
  analyzed_letter: string;
  is_correct: boolean;
  score: number;
}

//supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

// Helper functions for lesson-specific progress and scoring
async function updateLesson1Progress(userId: string, progressStep: number) {
  return updateLessonProgress(userId, 'm0l1p', progressStep);
}

async function addLesson1Score(userId: string, points: number) {
  return addLessonScore(userId, 'm0l1', points);
}

/* ---------- LESSON DATA ---------- */
const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N"];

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
  const [selectedTile, setSelectedTile] = useState<string | null>(null);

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
    setSelectedTile(null);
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
        Drag each sign onto its matching letter. Double-click to remove a card before checking.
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
              onClick={() => {
                if (checked) return;
                if (!selectedTile) return;
                const token = selectedTile.trim();
                if (!ASSETS[token]) return;
                const had = bins.find((x) => x.letter === b.letter)?.placed;
                setBins((prev: Bin[]) => prev.map((x: Bin) => (x.letter === b.letter ? { ...x, placed: token } : x)));
                setTiles((prev: string[]) => {
                  const without = prev.filter((t) => t !== token);
                  return had ? shuffle(without.concat([had])) : without;
                });
                setSelectedTile(null);
              }}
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

      <Group mb="md" wrap="wrap" style={{ justifyContent: "center", margin: "20px" }}>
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
            onClick={() => {
              if (checked) return;
              setSelectedTile(t);
            }}
            style={{
              width: "100px",
              height: "120px",
              borderRadius: "8px",
              border: selectedTile === t ? "3px solid #3b82f6" : "1px solid #ccc",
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

/* ---------- CAMERA RECAP GAME – PLAYGROUND UI STYLE (Lesson 1) ---------- */
function CameraRecap({ letters, onDone }: CameraRecapProps) {
  const [index, setIndex] = useState<number>(0);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ASLAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isWebcamLoading, setIsWebcamLoading] = useState(false);
  const [showWebcamPreview, setShowWebcamPreview] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [completedQuestions, setCompletedQuestions] = useState<number>(0);
  const [correctAnswers, setCorrectAnswers] = useState<number>(0);


  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const target = letters[index];

  // Hardcode letter range for Lesson 1
  const letterRange: 'A-N' | 'O-Z' = "A-N";

  // Cleanup webcam on unmount
  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, []);

  // for progress bar for analysis on sign
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAnalyzing) {
      setElapsedTime(0); // reset when starting
      timer = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      setElapsedTime(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isAnalyzing]);

  const handleEnableWebcam = async () => {
    console.log("Starting webcam...");
    setIsWebcamLoading(true);
    setError(null);

    // First, ensure video element is rendered in DOM
    setShowWebcamPreview(true);

    // Use React's state update queue and double wait to ensure DOM rendering
    await new Promise(resolve => setTimeout(resolve, 100));
    await new Promise(resolve => {
      // Force a re-render and wait for next tick
      setShowWebcamPreview(true);
      setTimeout(resolve, 500); // Longer wait for DOM
    });

    try {
      // Stop any existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      // Get video element with enhanced checking
      const videoElement = videoRef.current;
      console.log("Looking for video element:", videoElement);
      console.log("Video ref current:", videoRef.current);
      console.log("DOM query video elements:", document.querySelectorAll('video'));

      if (!videoElement) {
        console.error("Video element not found in DOM");
        console.error("Available video elements:", document.querySelectorAll('video'));
        console.error("showWebcamPreview state:", showWebcamPreview);
        console.error("isWebcamActive state:", isWebcamActive);
        setError("Video element not available. Please refresh the page and try again.");
        setIsWebcamLoading(false);
        setShowWebcamPreview(false);
        return;
      }

      console.log("Video element found successfully:", videoElement);

      // Request webcam access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      console.log("Webcam stream obtained:", stream);
      streamRef.current = stream;

      console.log("Video element found:", videoElement);

      // Set up video element
      videoElement.srcObject = stream;
      videoElement.muted = true;
      videoElement.playsInline = true;

      // Set up event listeners
      const handleVideoReady = () => {
        console.log("Video is ready to play");
        setIsWebcamLoading(false);
        setIsWebcamActive(true);
        setShowWebcamPreview(true);
      };

      const handleVideoError = (e: Event) => {
        console.error("Video error:", e);
        setError("Failed to load video stream");
        setIsWebcamLoading(false);
      };

      // Add event listeners
      videoElement.addEventListener('loadedmetadata', handleVideoReady);
      videoElement.addEventListener('canplay', handleVideoReady);
      videoElement.addEventListener('error', handleVideoError);

      // Play the video
      try {
        await videoElement.play();
        console.log("Video play() successful");
      } catch (playError) {
        console.error("Video play() failed:", playError);
        // Still try to show the video even if play() fails
        handleVideoReady();
      }

      // Fallback timeout
      setTimeout(() => {
        if (isWebcamLoading) {
          console.log("Webcam loading timeout - forcing ready state");
          setIsWebcamLoading(false);
          setIsWebcamActive(true);
          setShowWebcamPreview(true);
        }
      }, 2000);

    } catch (err) {
      console.error("Webcam access error:", err);
      let errorMessage = "Unable to access webcam. ";

      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          errorMessage += "Please allow camera access and try again.";
        } else if (err.name === 'NotFoundError') {
          errorMessage += "No camera found on this device.";
        } else if (err.name === 'NotReadableError') {
          errorMessage += "Camera is already in use by another application.";
        } else {
          errorMessage += `Error: ${err.message}`;
        }
      }

      setError(errorMessage);
      setIsWebcamLoading(false);
    }
  };

  const handleCaptureImage = () => {
    console.log("Attempting to capture image...");

    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;

    if (!videoElement || !canvasElement) {
      console.error("Video or canvas element not available");
      setError("Camera not ready. Please try again.");
      return;
    }

    if (videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
      console.error("Video dimensions not ready:", videoElement.videoWidth, videoElement.videoHeight);
      setError("Video not ready. Please wait for camera to load completely.");
      return;
    }

    try {
      const context = canvasElement.getContext('2d');
      if (!context) {
        console.error("Could not get canvas context");
        setError("Failed to capture image. Please try again.");
        return;
      }

      // Set canvas dimensions to match video
      canvasElement.width = videoElement.videoWidth;
      canvasElement.height = videoElement.videoHeight;

      // Draw video frame to canvas
      context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

      // Convert to blob and create file
      canvasElement.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'captured-image.png', { type: 'image/png' });
          setImageFile(file);
          setCapturedImage(canvasElement.toDataURL('image/png'));
          setShowWebcamPreview(false); // Hide webcam after capture
          setError(null); // Clear any previous errors
          console.log("Image captured successfully");
        } else {
          console.error("Failed to create blob from canvas");
          setError("Failed to capture image. Please try again.");
        }
      }, 'image/png', 0.9);

    } catch (error) {
      console.error("Error capturing image:", error);
      setError("Failed to capture image. Please try again.");
    }
  };

  const handleFileUpload = (file: File | null) => {
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError("Please select a valid image file.");
        return;
      }

      setImageFile(file);
      setShowWebcamPreview(false); // Hide webcam when uploading file
      setError(null); // Clear any previous errors

      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeImage = async () => {
    if (!imageFile) {
      setError("Please capture or upload an image first.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    console.log("Starting ASL analysis...");
    console.log("Image file:", {
      name: imageFile.name,
      size: imageFile.size,
      type: imageFile.type
    });
    console.log("Letter range:", letterRange);
    console.log("Target letter:", target);

    try {
      const result = await apiClient.analyzeASLSign(imageFile, letterRange, target);
      console.log("Analysis result:", result);
      setAnalysisResult(result);
    } catch (err) {
      console.error("Analysis failed:", err);
      console.error("Error details:", {
        message: err instanceof Error ? err.message : 'Unknown error',
        stack: err instanceof Error ? err.stack : undefined
      });
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const stopWebcam = () => {
    console.log("Stopping webcam...");

    // Stop all tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log("Stopped track:", track.kind);
      });
      streamRef.current = null;
    }

    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Reset states
    setIsWebcamActive(false);
    setShowWebcamPreview(false);
    setIsWebcamLoading(false);

    console.log("Webcam stopped");
  };

  const resetAnalysis = () => {
    console.log("Resetting analysis...");
    setCapturedImage(null);
    setImageFile(null);
    setAnalysisResult(null);
    setError(null);
    setShowWebcamPreview(false);
    stopWebcam();
  };

  const retakePhoto = () => {
    console.log("Retaking photo...");
    setCapturedImage(null);
    setImageFile(null);
    setShowWebcamPreview(true);
    setError(null);

    // Re-enable webcam if not already active
    if (!isWebcamActive && !isWebcamLoading) {
      handleEnableWebcam();
    }
  };

  const next = () => {
    // If there's an analysis result, this question was completed
    if (analysisResult) {
      setCompletedQuestions(prev => prev + 1);
      // If the answer was correct, increment correct answers
      if (analysisResult.is_correct) {
        setCorrectAnswers(prev => prev + 1);
      }
    }
    
    if (index < letters.length - 1) {
      setIndex((i) => i + 1);
      setCapturedImage(null);
      setImageFile(null);
      setAnalysisResult(null);
      setError(null);
      setShowWebcamPreview(false);
    } else {
      onDone(correctAnswers + (analysisResult && analysisResult.is_correct ? 1 : 0), letters.length);
    }
  };

  return (
    <div>
      <Group grow justify="center" mt="md">
        {/* Input Card */}
        <Card withBorder radius="md" p="sm" style={{ height: 800, justifyContent: 'center', margin: 10 }}>
          <Card.Section
            style={{
              justifyContent: 'center',
              margin: 10,
              textAlign: 'center',
              minHeight: 80, // 👈 Ensures same height as Analysis Results header
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Title order={2}>Show the Sign!</Title>
            <Text size="lg" mt="xs">
              Please sign the letter <strong>{target}</strong>
            </Text>
            <Text size="sm" c="dimmed">
            </Text>
          </Card.Section>

          <Card.Section>
            <Stack mt="md" align="center">
              {/* Image Preview or Webcam Video */}
              <Box style={{ position: 'relative', width: '300px', height: '200px' }}>
                {/* Captured Image Preview */}
                {capturedImage && !showWebcamPreview && (
                  <Image
                    src={capturedImage}
                    alt="Captured ASL sign"
                    style={{
                      objectFit: "contain",
                      width: "100%",
                      height: "100%",
                      border: "2px solid #e0e0e0",
                      borderRadius: "8px"
                    }}
                  />
                )}

                {/* Webcam Video Preview */}
                {showWebcamPreview && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "2px solid #e0e0e0",
                      borderRadius: "8px",
                      objectFit: "cover"
                    }}
                  />
                )}

                {/* Loading State for Webcam */}
                {isWebcamLoading && (
                  <Box
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "2px solid #e0e0e0",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#f8f9fa"
                    }}
                  >
                    <Stack align="center" spacing="sm">
                      <Loader size="md" />
                      <Text size="sm" c="dimmed">Starting webcam...</Text>
                    </Stack>
                  </Box>
                )}

                {/* Placeholder when no image or webcam */}
                {!capturedImage && !showWebcamPreview && !isWebcamLoading && (
                  <Box
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "2px dashed #e0e0e0",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#f8f9fa"
                    }}
                  >
                    <Stack align="center" spacing="sm">
                      <IconPhoto size={48} color="#ccc" />
                      <Text size="sm" c="dimmed">No image selected</Text>
                    </Stack>
                  </Box>
                )}
              </Box>

              {/* Hidden canvas for image capture */}
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {/* Controls */}
              <Stack align="center" spacing="sm">
                {/* Webcam Controls */}
                {!showWebcamPreview && (
                  <Button
                    leftSection={<IconVideo size={18} />}
                    onClick={handleEnableWebcam}
                    variant="filled"
                    size="md"
                    loading={isWebcamLoading}
                    disabled={isWebcamLoading}
                  >
                    {isWebcamLoading ? "Starting Webcam..." : "Enable Webcam"}
                  </Button>
                )}

                {/* Webcam Active Controls */}
                {showWebcamPreview && isWebcamActive && !isWebcamLoading && (
                  <Group>
                    <Button
                      leftSection={<IconCamera size={18} />}
                      onClick={handleCaptureImage}
                      variant="filled"
                      color="green"
                      disabled={isWebcamLoading}
                    >
                      Take Screenshot
                    </Button>
                    <Button
                      leftSection={<IconX size={18} />}
                      onClick={stopWebcam}
                      variant="outline"
                      color="red"
                    >
                      Stop Webcam
                    </Button>
                  </Group>
                )}

                {/* Captured Image Controls */}
                {capturedImage && !showWebcamPreview && (
                  <Group>
                    <Button
                      leftSection={<IconCamera size={18} />}
                      onClick={retakePhoto}
                      variant="outline"
                      color="blue"
                    >
                      Retake Photo
                    </Button>
                    <Button
                      leftSection={<IconX size={18} />}
                      onClick={() => {
                        setCapturedImage(null);
                        setImageFile(null);
                      }}
                      variant="outline"
                      color="red"
                    >
                      Remove Image
                    </Button>
                  </Group>
                )}

                {/* Divider */}
                {(!isWebcamActive || capturedImage) && (
                  <Text size="sm" c="dimmed">OR</Text>
                )}

                {/* File Upload */}
                <FileInput
                  variant="filled"
                  leftSection={<IconUpload size={18} />}
                  accept="image/*"
                  placeholder="Upload Image"
                  onChange={(file) => handleFileUpload(file)}
                  w={300}
                  disabled={isWebcamLoading}
                />

                {/* ⚠️ REMOVED: Letter Range Selection (for Lesson 1) */}

                {/* Analyze Button */}
                <Button
                  onClick={handleAnalyzeImage}
                  disabled={!imageFile || isAnalyzing || isWebcamLoading}
                  loading={isAnalyzing}
                  leftSection={!isAnalyzing ? <IconCheck size={18} /> : undefined}
                  variant="filled"
                  color="blue"
                  size="lg"
                  w={300}
                >
                  {isAnalyzing ? "Analyzing..." : "Analyze ASL Sign"}
                </Button>

                {/* Reset Button */}
                {(capturedImage || analysisResult || isWebcamActive) && (
                  <Button
                    onClick={resetAnalysis}
                    variant="outline"
                    color="gray"
                    size="sm"
                    w={300}
                  >
                    Reset All
                  </Button>
                )}
              </Stack>
            </Stack>
          </Card.Section>
        </Card>

        {/* Output Card */}
        <Card withBorder radius="md" p="sm" style={{ height: 800, display: 'flex', flexDirection: 'column' }}>
          <Card.Section
            style={{
              margin: 10,
              flexShrink: 0,
              minHeight: 80, // 👈 Matches left card header
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '4px'
            }}
          >
            <Title order={2}>Analysis Results</Title>
            <Text size="sm" c="dimmed">ASL sign analysis and feedback</Text>
          </Card.Section>

          <Card.Section style={{ flex: 1, overflow: 'hidden', padding: 20 }}>
            <Stack justify="flex-start" style={{ height: '100%' }}>
              {error && (
                <Alert
                  icon={<IconX size={16} />}
                  title="Error"
                  color="red"
                  variant="light"
                >
                  {error}
                </Alert>
              )}

              {isAnalyzing && (
                <Stack spacing="xs" style={{ padding: '1rem', width: '100%' }}>
                  <Progress
                    size="md"
                    radius="xl"
                    color="blue"
                    value={Math.min(100, elapsedTime * 5)} // fills over ~20 seconds
                    animated
                    style={{ width: '100%' }}
                  />
                  <Text size="sm" c="dimmed" ta="center">
                    Analyzing your ASL sign...
                  </Text>
                  <Text size="xs" c="dimmed" ta="center">
                    {elapsedTime}s elapsed • This may take up to 20 seconds
                  </Text>
                </Stack>
              )}

              {analysisResult && (
                <Stack spacing="md" style={{ height: '100%', overflow: 'hidden' }}>
                  <Alert
                    icon={<IconCheck size={16} />}
                    title="Analysis Complete"
                    color={analysisResult.is_correct ? "green" : "orange"}
                    variant="light"
                    style={{ flexShrink: 0 }}
                  >
                    {analysisResult.is_correct 
                      ? `Correct! You signed ${analysisResult.analyzed_letter} (${analysisResult.score}/3 stars)` 
                      : `Not quite right. You signed ${analysisResult.analyzed_letter || 'unidentified'}, but the target was ${analysisResult.expected_letter} (${analysisResult.score}/3 stars)`
                    }
                  </Alert>

                  <Box style={{ flex: 1, minHeight: 0 }}>
                    <Textarea
                      label="Analysis Results"
                      value={analysisResult.analysis}
                      readOnly
                      minRows={6}
                      maxRows={6}
                      autosize={false}
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '14px',
                        lineHeight: '1.4',
                        resize: 'none',
                        height: '100%'
                      }}
                      styles={{
                        input: {
                          resize: 'none',
                          overflow: 'hidden',
                          height: '200px'
                        }
                      }}
                    />
                  </Box>

                  <Group style={{ flexShrink: 0 }}>
                    <Text size="sm" c="dimmed">
                      <strong>Letter Range:</strong> {analysisResult.letter_range}
                    </Text>
                    <Text size="sm" c="dimmed">
                      <strong>Model:</strong> {analysisResult.model_used}
                    </Text>
                  </Group>
                </Stack>
              )}

              {!analysisResult && !isAnalyzing && !error && (
                <Stack align="center" spacing="xs" style={{ padding: '1rem', minHeight: 200 }}>
                  <Text size="lg" c="dimmed">No analysis yet</Text>
                  <Text size="sm" c="dimmed" ta="center">
                    Capture or upload an image of the mentioned ASL sign and click "Analyze ASL Sign" to get started.
                  </Text>
                </Stack>
              )}
            </Stack>
          </Card.Section>
        </Card>
      </Group>

      {/* Conditional Button - Skip OR Next */}
      <Group mt="md" justify="center">
        {(analysisResult || error) ? (
          /* Show Next button when analysis is complete or there's an error */
          <Button color="green" onClick={next}>
            {index === letters.length - 1 ? "Finish" : "Next"}
          </Button>
        ) : (
          /* Show Skip button when no analysis has been done yet */
          <Button
            onClick={next}
            variant="outline"
            color="green"
            size="md"
          >
            {index === letters.length - 1 ? "Skip to Finish" : `Skip Question ${index + 1}`}
          </Button>
        )}
      </Group>
    </div>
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
      addLesson1Score(userId, totalPoints);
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
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.src = getAsset(l).img;
      img.onload = () => {/* cached */ };
      img.onerror = () => console.warn('Preload failed for', img.src);
      imgs.push(img);
    });
    return () => { imgs.forEach(i => { i.onload = null; i.onerror = null; }); };
  }, [stage]);


  // When DragDrop finishes
  if (stage === "dragdrop")
    return <DragDropGame
      letters={["A", "B", "C", "D", "E"]}
      onDone={async (score: number) => {
        setDragDropScore(score);
        setStage("camera");
        if (userId) await updateLesson1Progress(userId, 2); // first game done
      }} />;

  // When CameraRecap finishes
  if (stage === "camera")
    return <CameraRecap
      letters={["A", "L", "F", "I", "K"]}
      onDone={async (correctAnswers: number, totalQuestions: number) => {
        // Process camera game results using the new utility
        const cameraGameResult = processCameraGameResult(
          totalQuestions,
          correctAnswers,
          CAMERA_GAME_CONFIGS.lesson1.pointsPerCorrect,
          CAMERA_GAME_CONFIGS.lesson1.skipPenalty
        );
        
        setCameraScore(cameraGameResult.score);
        setStage("done");
        
        if (userId) {
          await updateCameraGameProgressAndScore(
            userId,
            0, // module 0
            1, // lesson 1
            cameraGameResult,
            dragDropScore
          );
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
              if (userId) await updateLesson1Progress(userId, 1); // learning done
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

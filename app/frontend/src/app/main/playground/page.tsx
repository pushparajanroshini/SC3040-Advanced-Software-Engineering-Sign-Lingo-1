"use client";

import { Button, Title, Group, Stack, Text, Card, Image, FileInput, Select, Radio, Textarea, Alert, Loader, Box, ThemeIcon, Container } from "@mantine/core";
import { IconMonkeybar, IconVideo, IconUpload, IconCamera, IconCheck, IconX, IconPhoto } from "@tabler/icons-react";
import { useState, useRef, useEffect } from "react";
import { apiClient } from "@/lib/api";

interface ASLAnalysisResult {
    success: boolean;
    analysis: string;
    letter_range: string;
    user_id: string;
    model_used: string;
    expected_letter: string;
    analyzed_letter: string;
    is_correct: boolean;
    score: number;
}

export default function GestureAppPage() {
    // State management
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [letterRange, setLetterRange] = useState<'A-N' | 'O-Z'>('A-N');
    const [analysisResult, setAnalysisResult] = useState<ASLAnalysisResult | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isWebcamActive, setIsWebcamActive] = useState(false);
    const [isWebcamLoading, setIsWebcamLoading] = useState(false);
    const [showWebcamPreview, setShowWebcamPreview] = useState(false);

    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Cleanup webcam on component unmount
    useEffect(() => {
        return () => {
            stopWebcam();
        };
    }, []);

    const handleEnableWebcam = async () => {
        console.log("Starting webcam...");
        setIsWebcamLoading(true);
        setError(null);

        try {
            // Stop any existing stream first
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }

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

            // Wait for next tick to ensure video element is rendered
            await new Promise(resolve => setTimeout(resolve, 100));

            // Get video element
            const videoElement = videoRef.current;
            if (!videoElement) {
                console.error("Video element not found in DOM");
                setError("Video element not available. Please try again.");
                setIsWebcamLoading(false);
                return;
            }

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

        try {
            // For playground, we'll use a default expected letter based on the range
            const defaultLetter = letterRange === "A-N" ? "A" : "O";
            const result = await apiClient.analyzeASLSign(imageFile, letterRange, defaultLetter);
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

    return (
        <Container size="xl">
            <div style={{ paddingTop: 50 }}>
                <Group align="center" gap="md" mb="md">
                    <ThemeIcon size="xl" color="red.6" variant="light">
                        <IconMonkeybar size={28} />
                    </ThemeIcon>
                    <div>
                        <Title order={1} c="red.6" fw={700}>
                            Playground
                        </Title>
                        <Text size="lg" c="dimmed">
                            Experiment with AI
                        </Text>
                    </div>
                </Group>
            </div>

            <Group grow justify="center" mt="md">
                {/* Input Card */}
                <Card withBorder radius="md" p="sm" style={{ height: 800, justifyContent: 'center', margin: 10 }}>
                    <Card.Section style={{ justifyContent: 'center', margin: 10 }}>
                        <Title>ASL Sign Input</Title>
                        <Text>Capture or upload an image of an ASL sign for analysis</Text>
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
                                {showWebcamPreview && isWebcamActive && (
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
                                {!isWebcamActive && !showWebcamPreview && (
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
                                {showWebcamPreview && isWebcamActive && (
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
                                    onChange={handleFileUpload}
                                    w={300}
                                    disabled={isWebcamLoading}
                                />

                                {/* Letter Range Selection */}
                                <Radio.Group
                                    value={letterRange}
                                    onChange={(value) => setLetterRange(value as 'A-N' | 'O-Z')}
                                    label="Letter Range to Analyze"
                                    description="Select which letters to analyze"
                                >
                                    <Group mt="xs">
                                        <Radio value="A-N" label="A-N" />
                                        <Radio value="O-Z" label="O-Z" />
                                    </Group>
                                </Radio.Group>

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
                    <Card.Section style={{ margin: 10, flexShrink: 0 }}>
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
                                <Stack align="center">
                                    <Loader size="lg" />
                                    <Text>Analyzing your ASL sign...</Text>
                                </Stack>
                            )}

                            {analysisResult && (
                                <Stack spacing="md" style={{ height: '100%', overflow: 'hidden' }}>
                                    <Alert
                                        icon={<IconCheck size={16} />}
                                        title="Analysis Complete"
                                        color="green"
                                        variant="light"
                                        style={{ flexShrink: 0 }}
                                    >
                                        Successfully analyzed your ASL sign!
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
                                <Stack align="center" spacing="md">
                                    <Text size="lg" c="dimmed">
                                        No analysis yet
                                    </Text>
                                    <Text size="sm" c="dimmed" ta="center">
                                        Capture or upload an image of an ASL sign, select the letter range, and click "Analyze ASL Sign" to get started.
                                    </Text>
                                </Stack>
                            )}
                        </Stack>
                    </Card.Section>
                </Card>
            </Group>
        </Container>
    );
}

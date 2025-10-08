"use client"

import {
    Container,
    Title,
    Text,
    Card,
    Badge,
    Button,
    Progress,
    Group,
    Stack,
    Grid,
    Timeline,
    ThemeIcon,
} from "@mantine/core"
import Link from "next/link"

import {
    IconBook,
    IconCertificate,
    IconStar,
    IconLock,
    IconCheck,
    IconTrophy,
    IconTarget,
    IconBrain,
    IconPlayerPlay,
    IconHeart,
    IconDeviceGamepad,
} from "@tabler/icons-react"

import { useEffect, useState, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { notifications } from "@mantine/notifications";



const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

/**
 * Displays a centered notification with overlay,
 * manual close (X only), and smooth fade-in.
 */

function showCenteredNotification() {
    // Create overlay background
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.background = "rgba(0, 0, 0, 0.3)";
    overlay.style.zIndex = "999";
    overlay.style.opacity = "0";
    overlay.style.transition = "opacity 0.3s ease";
    document.body.appendChild(overlay);

    // Fade in overlay
    requestAnimationFrame(() => (overlay.style.opacity = "1"));

    // Show Mantine notification (centered, persistent)
    const id = notifications.show({
        title: "🏅 Module 0 Badge Earned!",
        message:
            "Congratulations! You’ve earned the Module 0 Master badge for collecting all 9 stars!",
        color: "teal",
        icon: <IconTrophy size={20} />,
        autoClose: false, // stay open until X pressed
        withCloseButton: true,
        styles: {
            root: {
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: 1000,
                maxWidth: "400px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                transition: "opacity 0.3s ease",
            },
        },
        onClose: () => {
            overlay.style.opacity = "0";
            setTimeout(() => overlay.remove(), 300); // fade out overlay
        },
    });
}

interface Lesson {
    id: number;
    title: string;
    description: string;
    type: string;
    status?: "locked" | "current" | "completed";
    progress: number;
    lessons: number;
    games: number;
    tests: number;
    stars: number;
    icon: any;
    path: string;
}

const LearningPath: Lesson[] = [
    { id: 1, title: "ASL Alphabets 1", description: "Master the 26 letters of the ASL alphabet", type: "lesson", progress: 100, lessons: 1, games: 2, tests: 0, stars: 3, icon: IconBook, path: "/main/learning/module-0/lesson-1" },
    { id: 2, title: "ASL Alphabets 2", description: "Master the 26 letters of the ASL alphabet", type: "lesson", progress: 100, lessons: 1, games: 2, tests: 0, stars: 3, icon: IconBook, path: "/main/learning/module-0/lesson-2" },
    { id: 3, title: "Numbers 1-20", description: "Count from 1 to 20 in ASL", type: "lesson", progress: 60, lessons: 1, games: 1, tests: 0, stars: 3, icon: IconBook, path: "/main/learning/module-0/lesson-3" },
    { id: 4, title: "Basic Greetings", description: "Learn essential greeting signs", type: "lesson", progress: 100, lessons: 4, games: 2, tests: 1, stars: 3, icon: IconBook, path: "/main/learning/module-1/lesson-1" },
    { id: 5, title: "Family Signs", description: "Signs for family members", type: "lesson", progress: 0, lessons: 6, games: 4, tests: 1, stars: 0, icon: IconBook, path: "/main/learning/module-1/lesson-2" },
    { id: 6, title: "Colors & Shapes", description: "Express colors and basic shapes", type: "lesson", progress: 0, lessons: 5, games: 3, tests: 1, stars: 0, icon: IconBook, path: "/main/learning/module-2/lesson-1" },
];
const learningPath = [
    {
        id: 1,
        title: "ASL Alphabets 1",
        description: "Master the 26 letters of the ASL alphabet",
        type: "lesson",
        status: "completed",
        progress: 100,
        stars: 3,
        path: "/main/learning/module-0/lesson-1",
    },
    {
        id: 2,
        title: "ASL Alphabets 2",
        description: "Continue with the remaining letters of the ASL alphabet",
        type: "lesson",
        status: "completed",
        progress: 100,
        stars: 3,
        path: "/main/learning/module-0/lesson-2",
    },
    {
        id: 3,
        title: "Test 1",
        description: "Recap ASL alphabets here",
        type: "lesson",
        status: "completed",
        progress: 100,
        stars: 3,
        path: "/main/learning/module-0/test-1",
    },
    {
        id: 4,
        title: "Numbers 1-20",
        description: "Count from 1 to 20 in ASL",
        type: "lesson",
        status: "current",
        progress: 60,
        stars: 2,
        path: "/main/learning/module-0/lesson-3",
    },
    {
        id: 5,
        title: "Test 2",
        description: "Recap Numbers here",
        type: "lesson",
        status: "current",
        progress: 60,
        stars: 2,
        path: "/main/learning/module-0/test-2",
    },
    {
        id: 6,
        title: "Basic Greetings",
        description: "Learn essential greeting signs",
        type: "lesson",
        status: "locked",
        progress: 0,
        stars: 0,
        path: "/main/learning/module-1/lesson-1",
    },
    {
        id: 7,
        title: "Family Signs",
        description: "Signs for family members",
        type: "lesson",
        status: "locked",
        progress: 0,
        stars: 0,
        path: "/main/learning/module-1/lesson-2",
    },
    {
        id: 8,
        title: "Colors & Shapes",
        description: "Express colors and basic shapes",
        type: "lesson",
        status: "locked",
        progress: 0,
        stars: 0,
        path: "/main/learning/module-2/lesson-1",
    },
]

const achievements = [
    { title: "First Steps", description: "Complete your first lesson", earned: true },
    { title: "Speed Demon", description: "Complete 5 games in a row", earned: true },
    { title: "Perfect Score", description: "Get 100% on a test", earned: true },
    { title: "Streak Master", description: "7-day learning streak", earned: false },
]

export default function LearningCornerPage() {
    return (
        <Container size="xl">
            <Group justify="space-between" mb="xl">
                <div>
                    <Title order={1} mb="xs" style={{ color: "var(--color-primary)" }}>
                        Learning Corner
                    </Title>
                    <Text size="lg" c="dimmed">
                        Your personalized ASL learning journey
                    </Text>
                </div>

                <Card p="md" style={{ backgroundColor: "var(--color-card)" }}>
                    <Group>
                        <ThemeIcon size={40} style={{ backgroundColor: "var(--color-accent)" }}>
                            <IconTrophy size={20} />
                        </ThemeIcon>
                        <div>
                            <Text fw={600} style={{ color: "var(--color-foreground)" }}>
                                12
                            </Text>
                            <Text size="sm" c="dimmed">
                                Lessons Completed
                            </Text>
                        </div>
                    </Group>
                </Card>
            </Group>

            <Grid>
                {/* MAIN TIMELINE */}
                <Grid.Col span={{ base: 12, md: 8 }}>
                    <Card p="xl" h="100%" style={{ backgroundColor: "var(--color-card)" }}>
                        <Title order={2} mb="lg" style={{ color: "var(--color-primary)" }}>
                            <IconTarget size={24} style={{ marginRight: 8 }} />
                            Your Learning Path
                        </Title>

                        <Timeline active={2} bulletSize={24} lineWidth={3}>
                            {/* === MODULE 0 === */}
                            <Timeline.Item
                                bullet={<IconTrophy size={16} color="white" />}
                                title={
                                    <Title order={3} style={{ color: "var(--color-primary)" }}>
                                        Module 0: ASL Foundations
                                    </Title>
                                }
                                lineVariant="dashed"
                                color="var(--color-primary)"
                            >
                                <Text c="dimmed" mb="xs">
                                    Learn the core ASL basics — alphabets and numbers.
                                </Text>

                                {/* module stats */}
                                <Group mb="md">
                                    <Badge variant="light" leftSection={<IconBook size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        3 Lessons
                                    </Badge>
                                    <Badge variant="light" leftSection={<IconDeviceGamepad size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        8 Games
                                    </Badge>
                                    <Badge variant="light" leftSection={<IconCertificate size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        3 Tests
                                    </Badge>
                                </Group>
                            </Timeline.Item>

                            {/* Lessons inside module 0 */}
                            {learningPath.slice(0, 5).map((item) => (
                                <Timeline.Item
                                    key={item.id}
                                    color={
                                        item.status === "completed"
                                            ? "green"
                                            : item.status === "current"
                                                ? "red"
                                                : "gray"
                                    }
                                    bullet={
                                        item.status === "completed" ? (
                                            <IconCheck size={16} color="white" />
                                        ) : item.status === "current" ? (
                                            <IconPlayerPlay size={16} color="white" />
                                        ) : (
                                            <IconLock size={16} color="white" />
                                        )
                                    }
                                    title={
                                        <Group justify="space-between" mb="xs">
                                            <Text fw={600} size="lg" style={{ color: "var(--color-foreground)" }}>
                                                {item.title}
                                            </Text>
                                            {item.status === "completed" && (
                                                <Group gap="xs">
                                                    {[...Array(item.stars)].map((_, i) => (
                                                        <IconStar key={i} size={16} fill="var(--color-accent)" color="var(--color-accent)" />
                                                    ))}
                                                </Group>
                                            )}
                                        </Group>
                                    }
                                    style={{
                                        "--timeline-bullet-bg":
                                            item.status === "completed"
                                                ? "var(--color-primary)"
                                                : item.status === "current"
                                                    ? "var(--color-accent)"
                                                    : "#9CA3AF",
                                        "--timeline-line-color": "var(--color-border)",
                                    }}
                                >
                                    <Text c="dimmed" mb="md">
                                        {item.description}
                                    </Text>

                                    {item.status !== "locked" ? (
                                        <Group>
                                            <Link href={item.path} style={{ textDecoration: "none" }}>
                                                <Button
                                                    variant={item.status === "completed" ? "outline" : "filled"}
                                                    leftSection={
                                                        item.status === "completed" ? (
                                                            <IconCheck size={16} />
                                                        ) : (
                                                            <IconPlayerPlay size={16} />
                                                        )
                                                    }
                                                    style={{
                                                        borderColor: "var(--color-primary)",
                                                        backgroundColor:
                                                            item.status === "completed"
                                                                ? "transparent"
                                                                : "var(--color-primary)",
                                                        color:
                                                            item.status === "completed"
                                                                ? "var(--color-primary)"
                                                                : "white",
                                                    }}
                                                >
                                                    {item.status === "completed"
                                                        ? "Review"
                                                        : item.progress > 0
                                                            ? "Continue"
                                                            : "Start"}
                                                </Button>
                                            </Link>
                                        </Group>
                                    ) : (
                                        <Text c="dimmed" fs="italic">
                                            Complete previous lessons to unlock
                                        </Text>
                                    )}
                                </Timeline.Item>
                            ))}

                            {/* === MODULE 1 === */}
                            <Timeline.Item
                                bullet={<IconTrophy size={16} color="white" />}
                                title={
                                    <Title order={3} style={{ color: "var(--color-primary)" }}>
                                        Module 1: Basic Communication
                                    </Title>
                                }
                                lineVariant="dashed"
                                color="var(--color-primary)"
                            >
                                <Text c="dimmed" mb="xs">
                                    Learn greetings and simple conversational signs.
                                </Text>

                                <Group mb="md">
                                    <Badge variant="light" leftSection={<IconBook size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        2 Lessons
                                    </Badge>
                                    <Badge variant="light" leftSection={<IconDeviceGamepad size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        4 Games
                                    </Badge>
                                    <Badge variant="light" leftSection={<IconCertificate size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        2 Tests
                                    </Badge>
                                </Group>
                            </Timeline.Item>

                            {/* Lessons for module 1 */}
                            {learningPath.slice(5, 7).map((item) => (
                                <Timeline.Item
                                    key={item.id}
                                    color="gray"
                                    bullet={<IconLock size={16} color="white" />}
                                    title={
                                        <Text fw={600} size="lg" style={{ color: "var(--color-foreground)" }}>
                                            {item.title}
                                        </Text>
                                    }
                                >
                                    <Text c="dimmed" mb="md">
                                        {item.description}
                                    </Text>
                                    <Text c="dimmed" fs="italic">
                                        Complete previous lessons to unlock
                                    </Text>
                                </Timeline.Item>
                            ))}

                            {/* === MODULE 2 === */}
                            <Timeline.Item
                                bullet={<IconTrophy size={16} color="white" />}
                                title={
                                    <Title order={3} style={{ color: "var(--color-primary)" }}>
                                        Module 2: Everyday Vocabulary
                                    </Title>
                                }
                                lineVariant="dashed"
                                color="var(--color-primary)"
                            >
                                <Text c="dimmed" mb="xs">
                                    Explore family, colors, and shape signs.
                                </Text>

                                <Group mb="md">
                                    <Badge variant="light" leftSection={<IconBook size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        1 Lesson
                                    </Badge>
                                    <Badge variant="light" leftSection={<IconDeviceGamepad size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        3 Games
                                    </Badge>
                                    <Badge variant="light" leftSection={<IconCertificate size={12} />} style={{ backgroundColor: "var(--color-accent)", color: "white" }}>
                                        1 Test
                                    </Badge>
                                </Group>
                            </Timeline.Item>

                            {/* Lessons for module 2 */}
                            {learningPath.slice(7, 8).map((item) => (
                                <Timeline.Item
                                    key={item.id}
                                    color="gray"
                                    bullet={<IconLock size={16} color="white" />}
                                    title={
                                        <Text fw={600} size="lg" style={{ color: "var(--color-foreground)" }}>
                                            {item.title}
                                        </Text>
                                    }
                                >
                                    <Text c="dimmed" mb="md">
                                        {item.description}
                                    </Text>
                                    <Text c="dimmed" fs="italic">
                                        Complete previous lessons to unlock
                                    </Text>
                                </Timeline.Item>
                            ))}
                        </Timeline>
                    </Card>
                </Grid.Col>

                {/* SIDEBAR UNCHANGED */}
                <Grid.Col span={{ base: 12, md: 4 }}>
                    <Stack>
                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconBrain size={20} style={{ marginRight: 8 }} />
                                Current Focus
                            </Title>
                            <Text fw={600} mb="xs">
                                Numbers 1-20
                            </Text>
                            <Progress value={60} mb="md" color="var(--color-primary)" />
                            <Text size="sm" c="dimmed" mb="md">
                                2 of 3 lessons completed
                            </Text>
                            <Button fullWidth variant="filled" style={{ backgroundColor: "var(--color-primary)" }}>
                                Continue Learning
                            </Button>
                        </Card>

                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconTarget size={20} style={{ marginRight: 8 }} />
                                Weekly Goal
                            </Title>
                            <Text fw={600} mb="xs">
                                5 of 7 lessons
                            </Text>
                            <Progress value={71} mb="md" color="var(--color-accent)" />
                            <Text size="sm" c="dimmed">
                                2 more lessons to reach your goal!
                            </Text>
                        </Card>

                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconTrophy size={20} style={{ marginRight: 8 }} />
                                Recent Achievements
                            </Title>
                            <Stack gap="sm">
                                {achievements.slice(0, 3).map((a, i) => (
                                    <Group key={i}>
                                        <ThemeIcon
                                            size={32}
                                            radius="md"
                                            style={{
                                                backgroundColor: a.earned ? "var(--color-accent)" : "#E5E7EB",
                                            }}
                                        >
                                            <IconStar size={16} color={a.earned ? "var(--color-foreground)" : "#9CA3AF"} />
                                        </ThemeIcon>
                                        <div style={{ flex: 1 }}>
                                            <Text size="sm" fw={500}>
                                                {a.title}
                                            </Text>
                                            <Text size="xs" c="dimmed">
                                                {a.description}
                                            </Text>
                                        </div>
                                    </Group>
                                ))}
                            </Stack>
                        </Card>

                        <Card p="lg" style={{ backgroundColor: "var(--color-primary)", color: "white" }}>
                            <Group mb="md">
                                <ThemeIcon size={40} style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
                                    <IconHeart size={20} color="white" />
                                </ThemeIcon>
                                <div>
                                    <Text fw={600}>Keep it up!</Text>
                                    <Text size="sm" opacity={0.9}>
                                        You're doing great
                                    </Text>
                                </div>
                            </Group>
                            <Text size="sm" opacity={0.9}>
                                "Every expert was once a beginner. Every pro was once an amateur."
                            </Text>
                        </Card>
                    </Stack>
                </Grid.Col>
            </Grid>
        </Container>
    )
}

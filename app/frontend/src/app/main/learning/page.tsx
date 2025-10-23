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
import Link from "next/link";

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
    IconDeviceGamepad
} from "@tabler/icons-react"

import { useEffect, useState, useRef, memo, useMemo, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import { notifications } from "@mantine/notifications";
import { LearningSkeleton } from "@/components/SkeletonLoader";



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
    progress: number;
    stars: number;
    path: string;
    lessons?: number;
    games?: number;
    tests?: number;
    status?: "locked" | "current" | "completed";
    icon?: any;
}

const LearningPath: Lesson[] = [
    {
        id: 1,
        title: "ASL Alphabets 1",
        description: "Master the 26 letters of the ASL alphabet",
        type: "lesson",
        status: "completed",
        progress: 100,
        stars: 3,
        path: "/main/learning/module-0/lesson-1",
        lessons: 3,
        games: 8,
        tests: 1,
        icon: null,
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
        lessons: 3,
        games: 8,
        tests: 1,
        icon: null,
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
        lessons: 3,
        games: 8,
        tests: 1,
        icon: null,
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
        lessons: 3,
        games: 8,
        tests: 1,
        icon: null,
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
        lessons: 3,
        games: 8,
        tests: 1,
        icon: null,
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
        lessons: 2,
        games: 4,
        tests: 2,
        icon: null,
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
        lessons: 2,
        games: 4,
        tests: 2,
        icon: null,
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
        lessons: 1,
        games: 3,
        tests: 1,
        icon: null,
    },
]


const achievements = [
    { title: "First Steps", description: "Complete your first lesson", earned: true },
    { title: "Speed Demon", description: "Complete 5 games in a row", earned: true },
    { title: "Perfect Score", description: "Get 100% on a test", earned: true },
    { title: "Streak Master", description: "7-day learning streak", earned: false },
];

const LearningCornerPage = memo(() => {
    const [lessonScores, setLessonScores] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const hasRun = useRef(false);

    useEffect(() => {

        const fetchLessonScores = async () => {
            if (hasRun.current) return; // ✅ prevent double-run in dev
            hasRun.current = true;
            setLoading(true);

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from("users")
                .select("m0l1, m0l2, m0l3, m1l1, m1l2, m2l1, badge1, badges, m0l1p, m0l2p, m0l3p")
                .eq("id", user.id)
                .single();

            if (error) {
                console.error("Error fetching lesson scores:", error);
                return;
            }

            const scores = {
                m0l1: data?.m0l1 ?? 0,
                m0l2: data?.m0l2 ?? 0,
                m0l3: data?.m0l3 ?? 0,
                m1l1: data?.m1l1 ?? 0,
                m1l2: data?.m1l2 ?? 0,
                m2l1: data?.m2l1 ?? 0,
                m0l1p: data?.m0l1p ?? 0, // ✅ new
                m0l2p: data?.m0l2p ?? 0, // ✅ new
                m0l3p: data?.m0l3p ?? 0, // ✅ new
            };
            setLessonScores(scores);

            // Convert scores to stars first
            const totalStars = Object.values(scores).reduce((sum, s) => {
                const stars =
                    s >= 15 ? 3 :
                        s >= 10 ? 2 :
                            s >= 5 ? 1 : 0;
                return sum + stars;
            }, 0);

            // If badge is 0 and totalStars >= 9, update badge to 1
            if ((data?.badge1 ?? 0) === 0 && totalStars >= 9) {
                // Increment badges count + set badge1 = 1
                const newBadgesCount = (data?.badges ?? 0) + 1;

                const { error: updateError } = await supabase
                    .from("users")
                    .update({ badge1: 1, badges: newBadgesCount })
                    .eq("id", user.id);

                if (updateError) console.error("Error updating badge:", updateError);
                else {
                    console.log("Badge updated to 1, badges count incremented!");
                    showCenteredNotification();

                    /*
                    notifications.show({
                    title: "🏅 Module 0 Badge Earned!",
                    message: "Congratulations! You’ve earned the Module 0 Master badge for collecting all 9 stars!",
                    color: "teal",
                    icon: <IconTrophy size={20} />,
                    autoClose: false, // 🔹 stays until user closes manually
                    withCloseButton: true, // 🔹 adds the X button
                    style: {
                        position: "fixed",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        zIndex: 1000, // ensures it’s above everything
                        width: "auto",
                        maxWidth: "400px",
                    },
                    });*/

                }
            }

            setLoading(false);
        };


        fetchLessonScores();
    }, []);

    // Compute status and stars for each lesson - memoized for performance
    const updatedLearningPath = useMemo(() => LearningPath.map((lesson) => {
        let scoreField: string | undefined;
        if (lesson.id <= 3) scoreField = `m0l${lesson.id}`;
        else if (lesson.id <= 5) scoreField = `m1l${lesson.id - 3}`;
        else scoreField = `m2l1`;

        const score = scoreField ? lessonScores[scoreField] ?? 0 : 0;

        let status: "locked" | "current" | "completed" = "locked";
        if (score > 0) status = "completed";
        else if (lesson.id === 1) status = "current";
        else {
            // check previous lesson
            let prevScoreField: string | undefined;
            if (lesson.id <= 3) prevScoreField = `m0l${lesson.id - 1}`;
            else if (lesson.id <= 5) prevScoreField = `m1l${lesson.id - 4}`;
            else prevScoreField = `m2l0`;
            if (prevScoreField && lessonScores[prevScoreField] > 0) status = "current";
        }

        const stars =
            score >= 15 ? 3 :
                score >= 10 ? 2 :
                    score >= 5 ? 1 : 0;

        return { ...lesson, status, stars };
    }), [lessonScores]);

    if (loading) {
        return <LearningSkeleton />;
    }

    // Calculate completed lessons count
    const completedLessonsCount = updatedLearningPath.filter(lesson => lesson.status === "completed").length;

    return (
        <Container size="xl">
            <Group justify="space-between" mb="xl">

                <div style={{ paddingTop: 50 }}>
                    <Group align="center" gap="md" mb="md">
                        <ThemeIcon size="xl" color="red.6" variant="light">
                            <IconBook size={28} />
                        </ThemeIcon>
                        <div>
                            <Title order={1} c="red.6" fw={700}>
                                Learning Corner
                            </Title>
                            <Text size="lg" c="dimmed">
                                Your personalized ASL learning journey
                            </Text>
                        </div>
                    </Group>
                </div>

                <Card p="md" style={{ backgroundColor: "var(--color-card)" }}>
                    <Group>
                        <ThemeIcon size={40} style={{ backgroundColor: "var(--color-accent)" }}>
                            <IconTrophy size={20} />
                        </ThemeIcon>
                        <div>
                            <Text fw={600} style={{ color: "var(--color-foreground)" }}>
                                {completedLessonsCount}
                            </Text>
                            <Text size="sm" c="dimmed">
                                Lessons Completed
                            </Text>
                        </div>
                    </Group>
                </Card>
            </Group>

            <Grid>
                {/* Learning Path Timeline */}
                <Grid.Col span={{ base: 12, md: 8 }}>
                    <Card p="xl" h="100%" style={{ backgroundColor: "var(--color-card)" }}>
                        <Title order={2} mb="lg" style={{ color: "var(--color-primary)" }}>
                            <IconTarget size={24} style={{ marginRight: 8 }} />
                            Your Learning Path
                        </Title>

                        <Timeline active={2} bulletSize={24} lineWidth={3}>
                            {/* Module Headers and Lessons */}
                            {[
                                { module: 0, title: "ASL Foundations", description: "Learn the core ASL basics — alphabets and numbers.", range: [0, 3] },
                                { module: 1, title: "Basic Communication", description: "Learn greetings and simple conversational signs.", range: [3, 5] },
                                { module: 2, title: "Everyday Vocabulary", description: "Explore family, colors, and shape signs.", range: [5, 6] },
                            ].map((mod, i) => {
                                const moduleItems = updatedLearningPath.slice(mod.range[0], mod.range[1]);
                                const moduleLessons = moduleItems.reduce((sum, it) => sum + (it.lessons ?? 0), 0);
                                const moduleGames = moduleItems.reduce((sum, it) => sum + (it.games ?? 0), 0);
                                const moduleTests = moduleItems.reduce((sum, it) => sum + (it.tests ?? 0), 0);

                                return (
                                    <span key={i}>
                                        <Timeline.Item
                                            bullet={<IconTrophy size={16} color="white" />}
                                            title={<Title order={3} style={{ color: "var(--color-secondary)" }}>{`Module ${mod.module}: ${mod.title}`}</Title>}
                                            lineVariant="dashed"
                                            color="var(--color-primary)"
                                            style={{ marginTop: "50px" }}
                                        >
                                            <Text c="dimmed" mb="md">{mod.description}</Text>

                                            {/* Module-level aggregated badges */}
                                            <Group mb="md">
                                                <Badge variant="light" leftSection={<IconBook size={12} />} style={{ backgroundColor: "var(--mantine-color-gray-5)", color: "white" }}>{moduleLessons} Lessons</Badge>
                                                <Badge variant="light" leftSection={<IconDeviceGamepad size={12} />} style={{ backgroundColor: "var(--mantine-color-gray-5)", color: "white" }}>{moduleGames} Games</Badge>
                                                <Badge variant="light" leftSection={<IconCertificate size={12} />} style={{ backgroundColor: "var(--mantine-color-gray-5)", color: "white" }}>{moduleTests} Tests</Badge>
                                            </Group>
                                        </Timeline.Item>

                                        {moduleItems.map((item) => (
                                            <Timeline.Item
                                                key={item.id}
                                                color={item.status === "completed" ? "green" : item.status === "current" ? "red" : "gray"}
                                                bullet={item.status === "completed" ? <IconCheck size={16} color="white" /> : item.status === "current" ? <IconPlayerPlay size={16} color="white" /> : <IconLock size={16} color="white" />}
                                                title={
                                                    <Group justify="space-between" mb="xs">
                                                        <Text fw={600} size="lg" style={{ color: "var(--color-foreground)" }}>{item.title}</Text>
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
                                                    "--timeline-bullet-bg": item.status === "completed" ? "var(--color-primary)" : item.status === "current" ? "var(--color-accent)" : "#9CA3AF",
                                                    "--timeline-line-color": "var(--color-border)",
                                                }}
                                            >
                                                <Text c="dimmed" mb="md">{item.description}</Text>

                                                {item.status !== "locked" && (
                                                    <>
                                                        {/* per-lesson badges removed — module header shows aggregated counts */}

                                                        <Progress value={
                                                            item.id === 1 ? (lessonScores.m0l1p ?? 0) / 3 * 100 :
                                                                item.id === 2 ? (lessonScores.m0l2p ?? 0) / 3 * 100 :
                                                                    item.id === 3 ? (lessonScores.m0l3p ?? 0) / 2 * 100 :
                                                                        item.progress
                                                        } mb="md" color="var(--color-primary)" size="lg" />

                                                        <Group >
                                                            {item.status === "completed" ? (
                                                                <Link href={item.path} style={{ textDecoration: "none" }}>
                                                                    <Button variant="outline" leftSection={<IconCheck size={16} />} style={{ borderColor: "var(--color-primary)", color: "var(--color-primary)" }}>Review</Button>
                                                                </Link>
                                                            ) : (
                                                                <Link href={item.path} style={{ textDecoration: "none" }}>
                                                                    <Button variant="filled" leftSection={<IconPlayerPlay size={16} />} style={{ backgroundColor: "var(--color-primary)" }}>
                                                                        {item.progress > 0 ? "Continue" : "Start"}
                                                                    </Button>
                                                                </Link>
                                                            )}
                                                        </Group>
                                                    </>
                                                )}

                                                {item.status === "locked" && (
                                                    <Text c="dimmed" fs="italic">Complete previous lessons to unlock</Text>
                                                )}
                                            </Timeline.Item>
                                        ))}
                                    </span>
                                );
                            })}
                        </Timeline>
                    </Card>
                </Grid.Col>

                {/* Sidebar: Current Focus, Weekly Goal, Achievements, Motivation */}
                <Grid.Col span={{ base: 12, md: 4 }}>
                    <Stack>
                        {/* Current Focus */}
                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconBrain size={20} style={{ marginRight: 8 }} />
                                Current Focus
                            </Title>
                            {(() => {
                                const currentLesson = updatedLearningPath.find(lesson => lesson.status === "current");
                                if (currentLesson) {
                                    const progressValue = currentLesson.id === 1 ? (lessonScores.m0l1p ?? 0) / 3 * 100 :
                                        currentLesson.id === 2 ? (lessonScores.m0l2p ?? 0) / 3 * 100 :
                                            currentLesson.id === 3 ? (lessonScores.m0l3p ?? 0) / 2 * 100 :
                                                currentLesson.progress;
                                    return (
                                        <>
                                            <Text fw={600} mb="xs">{currentLesson.title}</Text>
                                            <Progress value={progressValue} mb="md" color="var(--color-primary)" />
                                            <Text size="sm" c="dimmed" mb="md">
                                                {Math.round(progressValue)}% completed
                                            </Text>
                                            <Link href={currentLesson.path} style={{ textDecoration: "none" }}>
                                                <Button fullWidth variant="filled" style={{ backgroundColor: "var(--color-primary)" }}>
                                                    Continue Learning
                                                </Button>
                                            </Link>
                                        </>
                                    );
                                } else {
                                    return (
                                        <>
                                            <Text fw={600} mb="xs">All lessons completed!</Text>
                                            <Text size="sm" c="dimmed" mb="md">Great job on finishing all available lessons</Text>
                                            <Button fullWidth variant="outline" disabled>
                                                No more lessons
                                            </Button>
                                        </>
                                    );
                                }
                            })()}
                        </Card>

                        {/* Weekly Goal */}
                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconTarget size={20} style={{ marginRight: 8 }} />
                                Weekly Goal
                            </Title>
                            {(() => {
                                const totalLessons = updatedLearningPath.length;
                                const weeklyGoal = Math.min(7, totalLessons); // Cap at 7 or total available lessons
                                const progressPercentage = (completedLessonsCount / weeklyGoal) * 100;
                                const remainingLessons = Math.max(0, weeklyGoal - completedLessonsCount);

                                return (
                                    <>
                                        <Text fw={600} mb="xs">{completedLessonsCount} of {weeklyGoal} lessons</Text>
                                        <Progress value={Math.min(100, progressPercentage)} mb="md" color="var(--color-accent)" />
                                        <Text size="sm" c="dimmed">
                                            {remainingLessons > 0
                                                ? `${remainingLessons} more lesson${remainingLessons === 1 ? '' : 's'} to reach your goal!`
                                                : "Weekly goal completed! 🎉"
                                            }
                                        </Text>
                                    </>
                                );
                            })()}
                        </Card>

                        {/* Achievements */}
                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconTrophy size={20} style={{ marginRight: 8 }} />
                                Recent Achievements
                            </Title>
                            <Stack gap="sm">
                                {achievements.slice(0, 3).map((ach, idx) => (
                                    <Group key={idx}>
                                        <ThemeIcon size={32} radius="md" style={{ backgroundColor: ach.earned ? "var(--color-accent)" : "#E5E7EB" }}>
                                            <IconStar size={16} color={ach.earned ? "var(--background)" : "#9CA3AF"} />
                                        </ThemeIcon>
                                        <div style={{ flex: 1 }}>
                                            <Text size="sm" fw={500}>{ach.title}</Text>
                                            <Text size="xs" c="dimmed">{ach.description}</Text>
                                        </div>
                                    </Group>
                                ))}
                            </Stack>
                        </Card>

                        {/* Motivation */}
                        <Card p="lg" style={{ backgroundColor: "var(--color-primary)", color: "white" }}>
                            <Group mb="md">
                                <ThemeIcon size={40} style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}>
                                    <IconHeart size={20} color="white" />
                                </ThemeIcon>
                                <div>
                                    <Text fw={600}>Keep it up!</Text>
                                    <Text size="sm" opacity={0.9}>You're doing great</Text>
                                </div>
                            </Group>
                            <Text size="sm" opacity={0.9}>"Every expert was once a beginner. Every pro was once an amateur."</Text>
                        </Card>
                    </Stack>
                </Grid.Col>
            </Grid>
        </Container>
    );
});

LearningCornerPage.displayName = 'LearningCornerPage';

export default LearningCornerPage;

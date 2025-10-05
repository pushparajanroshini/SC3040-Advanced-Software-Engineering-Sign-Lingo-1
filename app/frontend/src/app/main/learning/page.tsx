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

const learningPath = [
    {
        id: 1,
        title: "ASL Alphabets 1",
        description: "Master the 26 letters of the ASL alphabet",
        type: "lesson",
        status: "completed",
        progress: 100,
        lessons: 5,
        games: 3,
        tests: 1,
        stars: 3,
        icon: IconBook,
        path: "/main/learning/module-0/lesson-1",
    },
    {
        id: 2,
        title: "ASL Alphabets 2",
        description: "Master the 26 letters of the ASL alphabet",
        type: "lesson",
        status: "completed",
        progress: 100,
        lessons: 5,
        games: 3,
        tests: 1,
        stars: 3,
        icon: IconBook,
        path: "/main/learning/module-0/lesson-2", 
    },
    {
        id: 3,
        title: "Numbers 1-20",
        description: "Count from 1 to 20 in ASL",
        type: "lesson",
        status: "current",
        progress: 60,
        lessons: 3,
        games: 2,
        tests: 1,
        stars: 2,
        icon: IconBook,
        path: "/main/learning/module-0/lesson-3",
    },
    {
        id: 4,
        title: "Basic Greetings",
        description: "Learn essential greeting signs",
        type: "lesson",
        status: "locked",
        progress: 100,
        lessons: 4,
        games: 2,
        tests: 1,
        stars: 3,
        icon: IconBook,
        path: "/main/learning/module-1/lesson-1",
    },

    {
        id: 5,
        title: "Family Signs",
        description: "Signs for family members",
        type: "lesson",
        status: "locked",
        progress: 0,
        lessons: 6,
        games: 4,
        tests: 1,
        stars: 0,
        icon: IconBook,
        path: "/main/learning/module-1/lesson-32",
    },
    {
        id: 6,
        title: "Colors & Shapes",
        description: "Express colors and basic shapes",
        type: "lesson",
        status: "locked",
        progress: 0,
        lessons: 5,
        games: 3,
        tests: 1,
        stars: 0,
        icon: IconBook,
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
                {/* Learning Path Timeline */}
                <Grid.Col span={{ base: 12, md: 8 }}>
                    <Card p="xl" h="100%" style={{ backgroundColor: "var(--color-card)" }}>
                        <Title order={2} mb="lg" style={{ color: "var(--color-primary)" }}>
                            <IconTarget size={24} style={{ marginRight: 8 }} />
                            Your Learning Path
                        </Title>

                        <Timeline active={2} bulletSize={24} lineWidth={3}>
                            {/* --- Module 0 Header --- */}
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
                                <Text c="dimmed" mb="md">
                                Learn the core ASL basics — alphabets and numbers.
                                </Text>
                            </Timeline.Item>

                            {/* Lessons for Module 0 */}
                            {learningPath.slice(0, 3).map((item) => (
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
                                            <IconStar
                                            key={i}
                                            size={16}
                                            fill="var(--color-accent)"
                                            color="var(--color-accent)"
                                            />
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

                                {item.status !== "locked" && (
                                    <>
                                    <Group mb="md">
                                        <Badge
                                        variant="light"
                                        leftSection={<IconBook size={12} />}
                                        style={{
                                            backgroundColor: "var(--mantine-color-gray-5)",
                                            color: "white",
                                        }}
                                        >
                                        {item.lessons} Lessons
                                        </Badge>
                                        <Badge
                                        variant="light"
                                        leftSection={<IconDeviceGamepad size={12} />}
                                        style={{
                                            backgroundColor: "var(--mantine-color-gray-5)",
                                            color: "white",
                                        }}
                                        >
                                        {item.games} Games
                                        </Badge>
                                        <Badge
                                        variant="light"
                                        leftSection={<IconCertificate size={12} />}
                                        style={{
                                            backgroundColor: "var(--mantine-color-gray-5)",
                                            color: "white",
                                        }}
                                        >
                                        {item.tests} Test
                                        </Badge>
                                    </Group>

                                    <Progress
                                        value={item.progress}
                                        mb="md"
                                        color="var(--color-primary)"
                                        size="lg"
                                    />

                                    <Group>
                                        {item.status === "completed" ? (
                                        <Link href={item.path} style={{ textDecoration: "none" }}>
                                            <Button
                                                variant="outline"
                                                leftSection={<IconCheck size={16} />}
                                                style={{
                                                borderColor: "var(--color-primary)",
                                                color: "var(--color-primary)",
                                                }}
                                            >
                                                Review
                                            </Button>
                                        </Link>
                                        ) : (
                                        <Link href={item.path} style={{ textDecoration: "none" }}>
                                            <Button
                                                variant="filled"
                                                leftSection={<IconPlayerPlay size={16} />}
                                                style={{ backgroundColor: "var(--color-primary)" }}
                                            >
                                                {item.progress > 0 ? "Continue" : "Start"}
                                            </Button>
                                        </Link>
                                        )}
                                    </Group>
                                    </>
                                )}

                                {item.status === "locked" && (
                                    <Text c="dimmed" fs="italic">
                                    Complete previous lessons to unlock
                                    </Text>
                                )}
                                </Timeline.Item>
                            ))}

                            {/* --- Module 1 Header --- */}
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
                                <Text c="dimmed" mb="md">
                                Learn greetings and simple conversational signs.
                                </Text>
                            </Timeline.Item>

                            {/* Lessons for Module 1 */}
                            {learningPath.slice(3, 4).map((item) => (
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
                                            <IconStar
                                            key={i}
                                            size={16}
                                            fill="var(--color-accent)"
                                            color="var(--color-accent)"
                                            />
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
                                {/* reuse buttons, progress, badges same as above */}
                                </Timeline.Item>
                            ))}

                            {/* --- Module 2 Header --- */}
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
                                <Text c="dimmed" mb="md">
                                Explore family, colors, and shape signs.
                                </Text>
                            </Timeline.Item>

                            {/* Lessons for Module 2 */}
                            {learningPath.slice(4, 6).map((item) => (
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
                                            <IconStar
                                            key={i}
                                            size={16}
                                            fill="var(--color-accent)"
                                            color="var(--color-accent)"
                                            />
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
                                {/* reuse buttons, progress, badges same as above */}
                                </Timeline.Item>
                            ))}
                            </Timeline>

                    </Card>
                </Grid.Col>

                {/* Sidebar with Stats and Achievements */}
                <Grid.Col span={{ base: 12, md: 4 }}>
                    <Stack>
                        {/* Current Progress */}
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

                        {/* Weekly Goal */}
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

                        {/* Achievements */}
                        <Card p="lg" style={{ backgroundColor: "var(--color-card)" }}>
                            <Title order={3} mb="md" style={{ color: "var(--color-primary)" }}>
                                <IconTrophy size={20} style={{ marginRight: 8 }} />
                                Recent Achievements
                            </Title>
                            <Stack gap="sm">
                                {achievements.slice(0, 3).map((achievement, index) => (
                                    <Group key={index}>
                                        <ThemeIcon
                                            size={32}
                                            radius="md"
                                            style={{
                                                backgroundColor: achievement.earned ? "var(--color-accent)" : "#E5E7EB",
                                            }}
                                        >
                                            <IconStar size={16} color={achievement.earned ? "var(--color-foreground)" : "#9CA3AF"} />
                                        </ThemeIcon>
                                        <div style={{ flex: 1 }}>
                                            <Text size="sm" fw={500}>
                                                {achievement.title}
                                            </Text>
                                            <Text size="xs" c="dimmed">
                                                {achievement.description}
                                            </Text>
                                        </div>
                                    </Group>
                                ))}
                            </Stack>
                        </Card>

                        {/* Motivation Card */}
                        <Card p="lg" style={{ backgroundColor: "var(--color-primary)", color: "white" }}>
                            <Group mb="md">
                                <ThemeIcon size={40} style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}>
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

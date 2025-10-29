"use client"

import {
    Text,
    Button,
    Card,
    Progress,
    Tabs,
    Avatar,
    Group,
    Stack,
    Grid,
    Center,
    Box,
    Title,
    Paper,
} from "@mantine/core"
import {
    IconTrophy,
    IconUsers,
    IconBook,
    IconBolt,
    IconTarget,
    IconAward,
    IconPlayerPlay,
    IconCircleCheck,
} from "@tabler/icons-react"
import { TypeAnimation } from "react-type-animation";
import { Nunito, Lobster } from 'next/font/google'
import Link from "next/link";

import { useEffect, useState, memo, useMemo } from "react";
import { createClient } from "@supabase/supabase-js";
import { ProgressSkeleton } from "@/components/SkeletonLoader";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const nunito = Nunito({ subsets: ['latin'], weight: ['700'] })
const lobster = Lobster({ weight: '400', subsets: ['latin'] });

const ASLHomePage = memo(() => {
    const [lessonsCompleted, setLessonsCompleted] = useState(0);
    const [totalLessons, setTotalLessons] = useState(0);
    const [badges, setBadges] = useState(0);
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // fetch current user
    useEffect(() => {
        if (process.env.NEXT_PUBLIC_TEST_MODE === 'true') {
            setUserId('test-user-id');
            return;
        }
        (async () => {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error) {
                console.error("Error fetching user:", error);
                return;
            }
            if (user) setUserId(user.id);
        })();
    }, []);

    // fetch user lessons
    useEffect(() => {
        if (!userId) return;
        (async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from("users")
                .select("lessons, badges")
                .eq("id", userId)
                .single();

            if (error) {
                console.error("Error fetching lessons:", error);
            } else if (data) {
                setLessonsCompleted(data.lessons ?? 0);
                setBadges(data.badges ?? 0);
                setTotalLessons(3);
            }
            setLoading(false);
        })();
    }, [userId]);

    const progressPercent = useMemo(() =>
        totalLessons > 0 ? (lessonsCompleted / totalLessons) * 100 : 0,
        [lessonsCompleted, totalLessons]
    );

    if (loading) {
        return <ProgressSkeleton />;
    }

    return (
        <div>
            <Tabs defaultValue="progress" orientation="horizontal">
                <Center mb="xl">
                    <Stack align="center" gap="lg" maw={600} style={{ paddingTop: 100 }}>
                        <Title order={1} className={lobster.className} style={{ display: "inline-block", fontSize: '4.5rem', textAlign: "center" }}>
                            Welcome back to{" "}
                            <span style={{ display: "inline-block", minWidth: "800px", textAlign: "center" }}>
                                <TypeAnimation
                                    sequence={[
                                        "SignLingo 🙌",
                                        6000,
                                        "Your ASL Journey! 🌟",
                                        6000,
                                    ]}
                                    wrapper="span"
                                    speed={1}
                                    repeat={Infinity}
                                />
                            </span>
                        </Title>
                        <Text size="lg" c="dimmed" ta="center">
                            Continue learning American Sign Language through interactive lessons, games, and real-time translation
                            practice.
                        </Text>
                        <Group gap="md">
                            <Link href="/main/learning" passHref style={{ textDecoration: "none" }}>
                                <Button size="lg" color="red.6" leftSection={<IconPlayerPlay size={20} />}>
                                    Continue Learning
                                </Button>
                            </Link>
                        </Group>
                    </Stack>
                </Center>

                <Tabs.Panel value="progress">
                    <Grid>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Group gap="sm" mb="md">
                                    <IconAward size={20} color="var(--mantine-color-orange-7)" />
                                    <Text fw={600}>Your Progress</Text>
                                </Group>
                                <Stack gap="md">
                                    <Progress value={progressPercent} color="red.6" mb="md" />
                                    <Grid>
                                        <Grid.Col span={6}>
                                            <Center>
                                                <Stack align="center" gap={0}>
                                                    <Text size="2rem" fw={700} c="red.6">
                                                        {lessonsCompleted}/3
                                                    </Text>
                                                    <Text size="sm" c="dimmed">
                                                        Lessons
                                                    </Text>
                                                </Stack>
                                            </Center>
                                        </Grid.Col>
                                        <Grid.Col span={6}>
                                            <Center>
                                                <Stack align="center" gap={0}>
                                                    <Text size="2rem" fw={700} c="orange.8">
                                                        {badges}/1
                                                    </Text>
                                                    <Text size="sm" c="dimmed">
                                                        Badges
                                                    </Text>
                                                </Stack>
                                            </Center>
                                        </Grid.Col>
                                    </Grid>
                                </Stack>
                            </Card>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="md">
                                    Recent Badges
                                </Text>
                                <Grid>
                                    {["🏆", "⭐", "🎯", "🔥", "💎", "🌟"].map((emoji, i) => (
                                        <Grid.Col span={4} key={i}>
                                            <Paper p="sm" bg="gray.1" radius="md">
                                                <Center>
                                                    <Stack align="center" gap={2}>
                                                        <Text size="xl">{emoji}</Text>
                                                        <Text size="xs" c="dimmed">
                                                            Badge {i + 1}
                                                        </Text>
                                                    </Stack>
                                                </Center>
                                            </Paper>
                                        </Grid.Col>
                                    ))}
                                </Grid>
                            </Card>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="md">
                                    Learning Roadmap
                                </Text>
                                <Stack gap="sm">
                                    {[
                                        { name: "Basic Greetings", completed: true },
                                        { name: "Family Signs", completed: true },
                                        { name: "Daily Activities", completed: false },
                                        { name: "Numbers & Time", completed: false },
                                    ].map((unit, i) => (
                                        <Group key={i} gap="sm">
                                            <IconCircleCheck
                                                size={16}
                                                color={unit.completed ? "var(--mantine-color-orange-7)" : "var(--mantine-color-gray-5)"}
                                            />
                                            <Text c={unit.completed ? "dark.8" : "dimmed"}>{unit.name}</Text>
                                        </Group>
                                    ))}
                                </Stack>
                            </Card>
                        </Grid.Col>
                    </Grid>
                </Tabs.Panel>

                <Tabs.Panel value="leaderboard">
                    <Card shadow="sm" padding="lg" radius="md" withBorder maw={600}>
                        <Group gap="sm" mb="md">
                            <IconTrophy size={20} color="var(--mantine-color-orange-7)" />
                            <Text fw={600}>Weekly Leaderboard</Text>
                        </Group>
                        <Text size="sm" c="dimmed" mb="lg">
                            Top learners this week
                        </Text>

                        <Stack gap="md">
                            {[
                                { name: "Sarah Chen", points: 2450, rank: 1, avatar: "SC" },
                                { name: "Mike Johnson", points: 2380, rank: 2, avatar: "MJ" },
                                { name: "You", points: 2120, rank: 3, avatar: "JD" },
                                { name: "Emma Davis", points: 1980, rank: 4, avatar: "ED" },
                                { name: "Alex Kim", points: 1850, rank: 5, avatar: "AK" },
                            ].map((user, i) => (
                                <Paper
                                    key={i}
                                    p="md"
                                    radius="md"
                                    bg={user.name === "You" ? "yellow.0" : "gray.0"}
                                    style={user.name === "You" ? { border: "1px solid var(--mantine-color-orange-3)" } : {}}
                                >
                                    <Group gap="md">
                                        <Text size="lg" fw={700} c="orange.8" w={24}>
                                            #{user.rank}
                                        </Text>
                                        <Avatar size="md">{user.avatar}</Avatar>
                                        <Box flex={1}>
                                            <Text fw={500}>{user.name}</Text>
                                            <Text size="sm" c="dimmed">
                                                {user.points} points
                                            </Text>
                                        </Box>
                                        {user.rank <= 3 && (
                                            <Text size="xl">{user.rank === 1 ? "🥇" : user.rank === 2 ? "🥈" : "🥉"}</Text>
                                        )}
                                    </Group>
                                </Paper>
                            ))}
                        </Stack>
                    </Card>
                </Tabs.Panel>

                <Tabs.Panel value="lessons">
                    <Grid>
                        <Grid.Col span={{ base: 12, md: 6 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="xs">
                                    Current Lesson Path
                                </Text>
                                <Text size="sm" c="dimmed" mb="md">
                                    Daily Activities - Lesson 3 of 8
                                </Text>
                                <Stack gap="md">
                                    <Progress value={37.5} color="red.6" />
                                    <Group justify="space-between">
                                        <Text size="sm" c="dimmed">
                                            3 of 8 lessons completed
                                        </Text>
                                        <Text size="sm" c="dimmed">
                                            37% complete
                                        </Text>
                                    </Group>
                                    <Button fullWidth color="red.6" leftSection={<IconPlayerPlay size={16} />}>
                                        Continue Lesson
                                    </Button>
                                </Stack>
                            </Card>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 6 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="xs">
                                    Practice Games
                                </Text>
                                <Text size="sm" c="dimmed" mb="md">
                                    Reinforce your learning with fun activities
                                </Text>
                                <Grid>
                                    <Grid.Col span={6}>
                                        <Button variant="outline" color="red.6" h={80} style={{ flexDirection: "column" }}>
                                            <Text size="xl" mb="xs">
                                                🎯
                                            </Text>
                                            <Text size="sm">Sign Match</Text>
                                        </Button>
                                    </Grid.Col>
                                    <Grid.Col span={6}>
                                        <Button variant="outline" color="red.6" h={80} style={{ flexDirection: "column" }}>
                                            <Text size="xl" mb="xs">
                                                ⚡
                                            </Text>
                                            <Text size="sm">Speed Quiz</Text>
                                        </Button>
                                    </Grid.Col>
                                    <Grid.Col span={6}>
                                        <Button variant="outline" color="red.6" h={80} style={{ flexDirection: "column" }}>
                                            <Text size="xl" mb="xs">
                                                🧩
                                            </Text>
                                            <Text size="sm">Memory</Text>
                                        </Button>
                                    </Grid.Col>
                                    <Grid.Col span={6}>
                                        <Button variant="outline" color="red.6" h={80} style={{ flexDirection: "column" }}>
                                            <Text size="xl" mb="xs">
                                                🎪
                                            </Text>
                                            <Text size="sm">Challenge</Text>
                                        </Button>
                                    </Grid.Col>
                                </Grid>
                            </Card>
                        </Grid.Col>
                    </Grid>
                </Tabs.Panel>

                <Tabs.Panel value="basics">
                    <Grid>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="md">
                                    Quick Reference
                                </Text>
                                <Stack gap="xs">
                                    <Button variant="subtle" color="red.6" justify="flex-start" leftSection={<IconBook size={16} />}>
                                        ASL Alphabet
                                    </Button>
                                    <Button variant="subtle" color="red.6" justify="flex-start" leftSection={<IconUsers size={16} />}>
                                        Common Phrases
                                    </Button>
                                    <Button variant="subtle" color="red.6" justify="flex-start" leftSection={<IconBolt size={16} />}>
                                        Numbers 1-100
                                    </Button>
                                </Stack>
                            </Card>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="md">
                                    ASL Etiquette
                                </Text>
                                <Stack gap="sm">
                                    <Group gap="sm" align="flex-start">
                                        <Box w={8} h={8} bg="orange.7" style={{ borderRadius: "50%", marginTop: 8, flexShrink: 0 }} />
                                        <Text size="sm">Maintain eye contact when signing</Text>
                                    </Group>
                                    <Group gap="sm" align="flex-start">
                                        <Box w={8} h={8} bg="orange.7" style={{ borderRadius: "50%", marginTop: 8, flexShrink: 0 }} />
                                        <Text size="sm">Use appropriate facial expressions</Text>
                                    </Group>
                                    <Group gap="sm" align="flex-start">
                                        <Box w={8} h={8} bg="orange.7" style={{ borderRadius: "50%", marginTop: 8, flexShrink: 0 }} />
                                        <Text size="sm">Respect personal signing space</Text>
                                    </Group>
                                </Stack>
                            </Card>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                                <Text fw={600} mb="md">
                                    Resources
                                </Text>
                                <Stack gap="xs">
                                    <Button variant="outline" color="red.6" size="sm" justify="flex-start">
                                        ASL Dictionary
                                    </Button>
                                    <Button variant="outline" color="red.6" size="sm" justify="flex-start">
                                        Video Library
                                    </Button>
                                    <Button variant="outline" color="red.6" size="sm" justify="flex-start">
                                        Practice Partners
                                    </Button>
                                </Stack>
                            </Card>
                        </Grid.Col>
                    </Grid>
                </Tabs.Panel>

                <Tabs.Panel value="translation">
                    <Card shadow="sm" padding="lg" radius="md" withBorder maw={800}>
                        <Group gap="sm" mb="md">
                            <IconUsers size={20} color="var(--mantine-color-orange-7)" />
                            <Text fw={600}>Real-Time ASL Translation</Text>
                        </Group>
                        <Text size="sm" c="dimmed" mb="lg">
                            Practice with our AI-powered gesture recognition
                        </Text>

                        <Stack gap="lg">
                            <Paper
                                h={300}
                                bg="gray.1"
                                radius="md"
                                style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
                            >
                                <Center>
                                    <Stack align="center" gap="md">
                                        <Text size="3rem">📹</Text>
                                        <Text c="dimmed">Camera feed will appear here</Text>
                                        <Button color="red.6" leftSection={<IconPlayerPlay size={16} />}>
                                            Start Translation
                                        </Button>
                                    </Stack>
                                </Center>
                            </Paper>

                            <Grid>
                                <Grid.Col span={{ base: 12, md: 6 }}>
                                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                                        <Text fw={600} mb="md">
                                            Detected Signs
                                        </Text>
                                        <Center h={100}>
                                            <Text c="dimmed" ta="center">
                                                Start signing to see translations appear here
                                            </Text>
                                        </Center>
                                    </Card>
                                </Grid.Col>

                                <Grid.Col span={{ base: 12, md: 6 }}>
                                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                                        <Text fw={600} mb="md">
                                            Speech Output
                                        </Text>
                                        <Center h={100}>
                                            <Text c="dimmed" ta="center">
                                                Translated speech will be generated here
                                            </Text>
                                        </Center>
                                    </Card>
                                </Grid.Col>
                            </Grid>
                        </Stack>
                    </Card>
                </Tabs.Panel>
            </Tabs>
        </div>
    );
});

ASLHomePage.displayName = 'ASLHomePage';

export default ASLHomePage;

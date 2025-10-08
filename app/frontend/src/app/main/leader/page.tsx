"use client"

import { createClient } from "@supabase/supabase-js"; //supaj
import { useEffect, useState } from "react"; //supaj

import {
  Container,
  Title,
  Text,
  Card,
  Group,
  Stack,
  Avatar,
  Badge,
  Progress,
  Button,
  Table,
  Grid,
  Paper,
  RingProgress,
  Center,
  ActionIcon,
} from "@mantine/core"
import {
  IconTrophy,
  IconMedal,
  IconStar,
  IconFlame,
  IconTarget,
  IconUsers,
  IconChevronUp,
  IconChevronDown,
  IconSwords,
  IconCrown,
  IconAward,
  IconBolt,
} from "@tabler/icons-react"

//supaj
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);


export default function LeaderboardPage() {
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // ✅ Fetch data from your backend API instead of Supabase
  useEffect(() => {
  const fetchLeaderboard = async () => {
    try {
      const response = await fetch("https://sc3040-backend.onrender.com/api/leaderboard");
      const data = await response.json();

      console.log("Leaderboard data from backend:", data);

      // ✅ The array is inside data.items
      if (Array.isArray(data.items)) {
        setAllUsers(data.items);
      } else {
        console.error("Unexpected API format:", data);
        setAllUsers([]);
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      setAllUsers([]);
    } finally {
      setLoading(false);
    }
  };

  fetchLeaderboard();
  // ✅ Fetch data from Supabase

  /* from supa directly
  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("score", { ascending: false });

      if (error) {
        console.error("Error fetching leaderboard:", error);
      } else {
        console.log("Leaderboard data:", data); // ← check this
        setAllUsers(data);
      }
      setLoading(false);
    };

    fetchData();
    */
  }, []);

  // ✅ Derived data
  const topUsers = allUsers.slice(0, 3);


//removed default all users
//removed default top users

  const achievements = [
    { icon: IconFlame, label: "Fire Streak", count: 28, color: "orange" },
    { icon: IconTarget, label: "Perfect Games", count: 15, color: "green" },
    { icon: IconStar, label: "Daily Goals", count: 45, color: "yellow" },
    { icon: IconBolt, label: "Speed Rounds", count: 32, color: "blue" },
  ]

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <IconCrown size={24} color="gold" />
      case 2:
        return <IconMedal size={24} color="silver" />
      case 3:
        return <IconAward size={24} color="#CD7F32" />
      default:
        return (
          <Text fw={700} c="dimmed">
            #{rank}
          </Text>
        )
    }
  }

  const getChangeIcon = (change: string) => {
    switch (change) {
      case "up":
        return <IconChevronUp size={16} color="green" />
      case "down":
        return <IconChevronDown size={16} color="red" />
      default:
        return null
    }
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* Header Section */}
        <div style={{ textAlign: "center" }}>
          <Group justify="center" mb="md">
            <IconTrophy size={48} color="var(--mantine-color-red-6)" />
          </Group>
          <Title order={1} size="3rem" fw={900} c="red.6" mb="sm">
            Global Leaderboard
          </Title>
          <Text size="xl" c="dimmed" maw={600} mx="auto">
            Join the competition! See how you stack up against ASL learners worldwide
          </Text>
        </div>

        {/* Top 3 Users Podium */}
        <Card
          shadow="md"
          padding="xl"
          radius="lg"
          style={{ background: "linear-gradient(135deg, #fdf2f8 0%, #ffffff 100%)" }}
        >
          <Title order={2} ta="center" mb="xl" c="red.6">
            🏆 Top Performers
          </Title>
          <Grid>
            {topUsers.map((user, index) => (
              <Grid.Col key={user.id} span={{ base: 12, sm: 4 }}>
                <Paper
                  shadow="sm"
                  p="xl"
                  radius="lg"
                  style={{
                    background:
                      index === 0
                        ? "linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%)"
                        : index === 1
                          ? "linear-gradient(135deg, #f3f4f6 0%, #9ca3af 100%)"
                          : "linear-gradient(135deg, #fed7aa 0%, #fb923c 100%)",
                    transform: index === 0 ? "scale(1.05)" : "scale(1)",
                    border: index === 0 ? "3px solid gold" : "2px solid transparent",
                  }}
                >
                  <Stack align="center" gap="md">
                    <Group>
                      {getRankIcon(user.rank)}
                      {getChangeIcon(user.change)}
                    </Group>
                    <Avatar src={user.avatar} size={80} radius="xl" />
                    <div style={{ textAlign: "center" }}>
                      <Text fw={700} size="lg" c={index === 0 ? "yellow.9" : "dark"}>
                        {user.username}
                      </Text>
                      <Badge
                        variant="filled"
                        color={index === 0 ? "yellow" : index === 1 ? "gray" : "orange"}
                        size="lg"
                      >
                        Level {user.level}
                      </Badge>
                    </div>
                    <Text size="xl" fw={900} c={index === 0 ? "yellow.9" : "dark"}>
                      {user.score.toLocaleString()} pts
                    </Text>
                    <Group gap="xs">
                      <IconFlame size={16} color="orange" />
                      <Text size="sm" c={index === 0 ? "yellow.9" : "dimmed"}>
                        {user.streak} day streak
                      </Text>
                    </Group>
                  </Stack>
                </Paper>
              </Grid.Col>
            ))}
          </Grid>
        </Card>

        <Grid>
          {/* Full Leaderboard Table */}
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card shadow="md" padding="xl" radius="lg">
              <Group justify="space-between" mb="xl">
                <Title order={2} c="red.6">
                  <IconUsers size={28} style={{ marginRight: 8 }} />
                  All Rankings
                </Title>
                <Button variant="filled" color="red" leftSection={<IconSwords size={16} />}>
                  Challenge Friend
                </Button>
              </Group>

              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Rank</Table.Th>
                    <Table.Th>User</Table.Th>
                    <Table.Th>Level</Table.Th>
                    <Table.Th>Score</Table.Th>
                    <Table.Th>Streak</Table.Th>
                    <Table.Th>Signs</Table.Th>
                    <Table.Th>Change</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {allUsers.map((user) => (
                    <Table.Tr
                      key={user.id}
                      style={{
                        backgroundColor: user.username === "You" ? "#fef2f2" : undefined,
                        fontWeight: user.username === "You" ? 600 : undefined,
                      }}
                    >
                      <Table.Td>
                        <Group gap="xs">{getRankIcon(user.rank)}</Group>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="sm">
                          <Avatar src={user.avatar} size={32} radius="xl" />
                          <Text fw={user.username === "You" ? 700 : 500}>{user.username}</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" color="red">
                          {user.level}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Text fw={600}>{user.score.toLocaleString()}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <IconFlame size={14} color="orange" />
                          <Text size="sm">{user.streak}</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>{user.signsLearned}</Table.Td>
                      <Table.Td>{getChangeIcon(user.change)}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Card>
          </Grid.Col>

          {/* User Stats Sidebar */}
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack gap="md">
              {/* Personal Stats */}
              <Card shadow="md" padding="xl" radius="lg">
                <Title order={3} mb="lg" c="red.6">
                  Your Progress
                </Title>
                <Stack gap="lg">
                  <Center>
                    <RingProgress
                      size={120}
                      thickness={12}
                      sections={[
                        { value: 75, color: "red.6" },
                        { value: 15, color: "orange.6" },
                      ]}
                      label={
                        <Center>
                          <Stack align="center" gap={0}>
                            <Text size="xs" c="dimmed">
                              Level
                            </Text>
                            <Text fw={700} size="lg">
                              10
                            </Text>
                          </Stack>
                        </Center>
                      }
                    />
                  </Center>

                  <div>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">Weekly Goal</Text>
                      <Text size="sm" c="dimmed">
                        6/7 days
                      </Text>
                    </Group>
                    <Progress value={85} color="red.6" size="lg" radius="xl" />
                  </div>

                  <div>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">Signs Mastered</Text>
                      <Text size="sm" c="dimmed">
                        310/500
                      </Text>
                    </Group>
                    <Progress value={62} color="orange.6" size="lg" radius="xl" />
                  </div>
                </Stack>
              </Card>

              {/* Achievements */}
              <Card shadow="md" padding="xl" radius="lg">
                <Title order={3} mb="lg" c="red.6">
                  Your Achievements
                </Title>
                <Stack gap="md">
                  {achievements.map((achievement, index) => (
                    <Paper key={index} p="md" radius="md" style={{ backgroundColor: "#fdf2f8" }}>
                      <Group justify="space-between">
                        <Group gap="sm">
                          <ActionIcon variant="light" color={achievement.color} size="lg">
                            <achievement.icon size={20} />
                          </ActionIcon>
                          <div>
                            <Text fw={600} size="sm">
                              {achievement.label}
                            </Text>
                          </div>
                        </Group>
                        <Badge variant="filled" color={achievement.color}>
                          {achievement.count}
                        </Badge>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Card>

              {/* Motivational Section */}
              <Card
                shadow="md"
                padding="xl"
                radius="lg"
                style={{ background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)" }}
              >
                <Stack align="center" gap="md">
                  <IconTarget size={32} color="var(--mantine-color-red-6)" />
                  <Text ta="center" fw={600} c="red.7">
                    "Every sign you learn opens a new door to communication!"
                  </Text>
                  <Button variant="filled" color="red" fullWidth>
                    Start Daily Challenge
                  </Button>
                </Stack>
              </Card>
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  )
}


"use client";

import { Skeleton, Card, Stack, Group, Grid, Timeline, Box } from '@mantine/core';

export function ProgressSkeleton() {
  return (
    <Grid>
      <Grid.Col span={{ base: 12, md: 8 }}>
        <Card p="xl" h="100%">
          <Skeleton height={32} width="60%" mb="lg" />
          <Stack gap="md">
            <Skeleton height={20} width="100%" />
            <Skeleton height={20} width="80%" />
            <Skeleton height={20} width="90%" />
          </Stack>
        </Card>
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 4 }}>
        <Stack gap="md">
          <Card p="lg">
            <Skeleton height={24} width="50%" mb="md" />
            <Skeleton height={16} width="100%" mb="xs" />
            <Skeleton height={8} width="100%" mb="md" />
            <Skeleton height={32} width="100%" />
          </Card>
          <Card p="lg">
            <Skeleton height={24} width="50%" mb="md" />
            <Skeleton height={16} width="100%" mb="xs" />
            <Skeleton height={8} width="100%" mb="md" />
            <Skeleton height={16} width="80%" />
          </Card>
        </Stack>
      </Grid.Col>
    </Grid>
  );
}

export function LearningSkeleton() {
  return (
    <Grid>
      <Grid.Col span={{ base: 12, md: 8 }}>
        <Card p="xl" h="100%">
          <Skeleton height={32} width="60%" mb="lg" />
          <Timeline active={2} bulletSize={24} lineWidth={3}>
            {[1, 2, 3].map((i) => (
              <Timeline.Item key={i} bullet={<Skeleton height={16} width={16} radius="50%" />}>
                <Skeleton height={24} width="70%" mb="xs" />
                <Skeleton height={16} width="100%" mb="md" />
                <Group mb="md">
                  <Skeleton height={24} width={80} radius="xl" />
                  <Skeleton height={24} width={80} radius="xl" />
                  <Skeleton height={24} width={80} radius="xl" />
                </Group>
                <Skeleton height={8} width="100%" mb="md" />
                <Skeleton height={32} width={100} />
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 4 }}>
        <Stack gap="md">
          {[1, 2, 3].map((i) => (
            <Card key={i} p="lg">
              <Skeleton height={24} width="60%" mb="md" />
              <Skeleton height={16} width="100%" mb="xs" />
              <Skeleton height={8} width="100%" mb="md" />
              <Skeleton height={32} width="100%" />
            </Card>
          ))}
        </Stack>
      </Grid.Col>
    </Grid>
  );
}

export function LeaderboardSkeleton() {
  return (
    <Grid>
      <Grid.Col span={{ base: 12, md: 8 }}>
        <Card p="xl" h="100%">
          <Skeleton height={32} width="50%" mb="lg" />
          <Stack gap="md">
            {[1, 2, 3, 4, 5].map((i) => (
              <Group key={i} justify="space-between" p="md" style={{ border: '1px solid #e9ecef', borderRadius: '8px' }}>
                <Group>
                  <Skeleton height={40} width={40} radius="50%" />
                  <div>
                    <Skeleton height={16} width={120} mb="xs" />
                    <Skeleton height={12} width={80} />
                  </div>
                </Group>
                <Skeleton height={20} width={60} />
              </Group>
            ))}
          </Stack>
        </Card>
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 4 }}>
        <Stack gap="md">
          <Card p="lg">
            <Skeleton height={24} width="50%" mb="md" />
            <Skeleton height={16} width="100%" mb="xs" />
            <Skeleton height={8} width="100%" mb="md" />
            <Skeleton height={32} width="100%" />
          </Card>
        </Stack>
      </Grid.Col>
    </Grid>
  );
}

export function NavigationSkeleton() {
  return (
    <nav style={{ padding: '1rem' }}>
      <Stack gap="md">
        <Skeleton height={40} width="100%" />
        <Skeleton height={40} width="100%" />
        <Skeleton height={40} width="100%" />
        <Skeleton height={40} width="100%" />
        <Skeleton height={40} width="100%" />
        <Skeleton height={40} width="100%" />
      </Stack>
    </nav>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { 
  Container, 
  Paper, 
  Title, 
  Text, 
  Button, 
  Stack, 
  Alert, 
  Group,
  Badge,
  Code,
  Divider
} from '@mantine/core';
import { IconCheck, IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { apiClient } from '../../../lib/api';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  learning_goals: string;
  created_at: string;
}

interface LearningProgress {
  user_id: string;
  module: string;
  lesson: string;
  score: number;
  completed_at: string;
}

export default function ApiExamplePage() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [myData, setMyData] = useState<any>(null);
  const [learningHistory, setLearningHistory] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleApiCall = async (apiCall: () => Promise<any>, successMessage: string) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await apiCall();
      setSuccess(successMessage);
      return result;
    } catch (err: any) {
      setError(err.message || 'API call failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    const profile = await handleApiCall(
      () => apiClient.getUserProfile(),
      'User profile fetched successfully!'
    );
    setUserProfile(profile);
  };

  const fetchMyData = async () => {
    const data = await handleApiCall(
      () => apiClient.getMyData(),
      'User data fetched successfully!'
    );
    setMyData(data);
  };

  const fetchLearningHistory = async () => {
    const history = await handleApiCall(
      () => apiClient.getLearningHistory(),
      'Learning history fetched successfully!'
    );
    setLearningHistory(history);
  };

  const saveProgress = async () => {
    const progressData = {
      user_id: userProfile?.id || 'temp-user-id',
      module: 'Basic Signs',
      lesson: 'Alphabet',
      score: 95,
      completed_at: new Date().toISOString()
    };

    await handleApiCall(
      () => apiClient.saveLearningProgress(progressData),
      'Learning progress saved successfully!'
    );
  };

  const fetchPublicData = async () => {
    const data = await handleApiCall(
      () => apiClient.getPublicData(),
      'Public data fetched successfully!'
    );
    console.log('Public data:', data);
  };

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>API Authentication Example</Title>
          <Text c="dimmed" size="sm">
            This page demonstrates how to make authenticated requests to your FastAPI backend.
            All requests include the JWT token from Supabase automatically.
          </Text>
        </div>

        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red" onClose={() => setError(null)} withCloseButton>
            {error}
          </Alert>
        )}

        {success && (
          <Alert icon={<IconCheck size={16} />} color="green" onClose={() => setSuccess(null)} withCloseButton>
            {success}
          </Alert>
        )}

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Protected Endpoints</Title>
            <Text size="sm" c="dimmed">
              These endpoints require authentication. The JWT token is automatically included.
            </Text>

            <Group>
              <Button 
                onClick={fetchUserProfile} 
                loading={loading}
                leftSection={<IconRefresh size={16} />}
              >
                Get User Profile
              </Button>
              
              <Button 
                onClick={fetchMyData} 
                loading={loading}
                leftSection={<IconRefresh size={16} />}
              >
                Get My Data
              </Button>
              
              <Button 
                onClick={fetchLearningHistory} 
                loading={loading}
                leftSection={<IconRefresh size={16} />}
              >
                Get Learning History
              </Button>
            </Group>

            <Button 
              onClick={saveProgress} 
              loading={loading}
              leftSection={<IconCheck size={16} />}
              color="green"
            >
              Save Learning Progress
            </Button>
          </Stack>
        </Paper>

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Optional Authentication</Title>
            <Text size="sm" c="dimmed">
              This endpoint works with or without authentication.
            </Text>

            <Button 
              onClick={fetchPublicData} 
              loading={loading}
              leftSection={<IconRefresh size={16} />}
              variant="outline"
            >
              Get Public Data
            </Button>
          </Stack>
        </Paper>

        {userProfile && (
          <Paper p="md" withBorder>
            <Title order={3}>User Profile Response</Title>
            <Code block>{JSON.stringify(userProfile, null, 2)}</Code>
          </Paper>
        )}

        {myData && (
          <Paper p="md" withBorder>
            <Title order={3}>My Data Response</Title>
            <Code block>{JSON.stringify(myData, null, 2)}</Code>
          </Paper>
        )}

        {learningHistory && (
          <Paper p="md" withBorder>
            <Title order={3}>Learning History Response</Title>
            <Code block>{JSON.stringify(learningHistory, null, 2)}</Code>
          </Paper>
        )}

        <Paper p="md" withBorder>
          <Title order={3}>How It Works</Title>
          <Stack gap="sm">
            <Text size="sm">
              <Badge color="blue" size="sm">1</Badge> Frontend gets JWT token from Supabase session
            </Text>
            <Text size="sm">
              <Badge color="blue" size="sm">2</Badge> Token is included in Authorization header: <Code>Bearer {`{token}`}</Code>
            </Text>
            <Text size="sm">
              <Badge color="blue" size="sm">3</Badge> FastAPI backend verifies token with Supabase
            </Text>
            <Text size="sm">
              <Badge color="blue" size="sm">4</Badge> Backend returns user data and processes request
            </Text>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}

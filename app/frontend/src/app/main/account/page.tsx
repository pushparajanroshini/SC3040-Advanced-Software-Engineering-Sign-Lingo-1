'use client';

import { useState, useEffect } from 'react';
import { 
  Text, 
  Button, 
  Card, 
  TextInput, 
  Stack, 
  Group, 
  Title, 
  Avatar, 
  Paper,
  Alert,
  LoadingOverlay,
  Box
} from '@mantine/core';
import { IconUser, IconMail, IconTarget, IconCheck, IconAlertCircle } from '@tabler/icons-react';
import { useAuth } from '@/contexts/AuthContext';
import { notifications } from '@mantine/notifications';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  learning_goals: string;
  created_at: string;
  updated_at?: string;
}

export default function AccountPage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    full_name: '',
    learning_goals: ''
  });

  useEffect(() => {
    getProfile();
  }, []);

  const getProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        // Fetch user profile from database
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
        } else if (profile) {
          setProfile(profile);
          setFormData({
            full_name: profile.full_name || '',
            learning_goals: profile.learning_goals || ''
          });
        } else {
          // Create default profile if none exists
          setFormData({
            full_name: user.user_metadata?.full_name || '',
            learning_goals: ''
          });
        }
      }
    } catch (error) {
      console.error('Error getting profile:', error);
      setMessage({ type: 'error', text: 'Failed to load profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    setMessage(null);
    
    try {
      // Update or create profile
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: formData.full_name,
          learning_goals: formData.learning_goals,
          updated_at: new Date().toISOString()
        });
      
      if (error) {
        throw error;
      }
      
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      await getProfile(); // Refresh profile data
    } catch (error) {
      console.error('Error saving profile:', error);
      setMessage({ type: 'error', text: 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      notifications.show({
        title: 'Success',
        message: 'You have been logged out successfully',
        color: 'green',
      });
    } catch (error) {
      console.error('Error logging out:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to logout. Please try again.',
        color: 'red',
      });
    }
  };

  if (loading) {
    return (
      <Box pos="relative" h={400}>
        <LoadingOverlay visible />
      </Box>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <Title order={1} mb="xl" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <IconUser size={32} />
        Account Management
      </Title>

      {message && (
        <Alert 
          icon={message.type === 'success' ? <IconCheck size={16} /> : <IconAlertCircle size={16} />}
          color={message.type === 'success' ? 'green' : 'red'}
          mb="lg"
          onClose={() => setMessage(null)}
          withCloseButton
        >
          {message.text}
        </Alert>
      )}

      <Stack gap="lg">
        {/* Profile Information Card */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Title order={3} mb="md">Profile Information</Title>
          
          <Stack gap="md">
            <Group>
              <Avatar size="lg" color="red.6">
                {formData.full_name ? formData.full_name.charAt(0).toUpperCase() : 'U'}
              </Avatar>
              <div>
                <Text fw={500} size="lg">{formData.full_name || 'No name set'}</Text>
                <Text size="sm" c="dimmed">{user?.email}</Text>
              </div>
            </Group>

            <TextInput
              label="Full Name"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              leftSection={<IconUser size={16} />}
            />

            <TextInput
              label="Email"
              value={user?.email || ''}
              disabled
              leftSection={<IconMail size={16} />}
              description="Email cannot be changed"
            />
          </Stack>
        </Card>

        {/* Learning Goals Card */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Title order={3} mb="md">Learning Goals</Title>
          
          <TextInput
            label="Learning Goals"
            placeholder="e.g., Learn 10 signs per week, Practice 30 minutes daily"
            value={formData.learning_goals}
            onChange={(e) => setFormData({ ...formData, learning_goals: e.target.value })}
            leftSection={<IconTarget size={16} />}
            description="Set your personal learning objectives"
          />
        </Card>

        {/* Account Actions */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Title order={3} mb="md">Account Actions</Title>
          
          <Stack gap="sm">
            <Button
              onClick={handleSave}
              loading={saving}
              variant="gradient"
              gradient={{ from: 'indigo', to: 'violet', deg: 90 }}
              leftSection={<IconCheck size={16} />}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            
            <Button
              onClick={handleLogout}
              variant="outline"
              color="red"
              leftSection={<IconUser size={16} />}
            >
              Logout
            </Button>
          </Stack>
        </Card>

        {/* Account Stats */}
        {profile && (
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Title order={3} mb="md">Account Information</Title>
            
            <Stack gap="sm">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Member since</Text>
                <Text size="sm">{new Date(profile.created_at).toLocaleDateString()}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Last updated</Text>
                <Text size="sm">{new Date(profile.updated_at || profile.created_at).toLocaleDateString()}</Text>
              </Group>
            </Stack>
          </Card>
        )}
      </Stack>
    </div>
  );
}

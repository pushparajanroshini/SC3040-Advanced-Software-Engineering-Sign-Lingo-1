'use client';

import { useState } from 'react';
import { 
  TextInput, 
  Button, 
  Stack, 
  Group, 
  Text, 
  Alert,
  Paper,
  Title,
  Center
} from '@mantine/core';
import { IconShield, IconCheck, IconAlertCircle, IconArrowLeft } from '@tabler/icons-react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''
);

interface Props {
  email: string;
  onBack: () => void;
  onSuccess: () => void;
}

export function OTPVerification({ email, onBack, onSuccess }: Props) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'email'
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 1500);
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      setError(error.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false
        }
      });

      if (error) {
        throw error;
      }

      setError(null);
      // Show success message briefly
      const tempError = error;
      setError('OTP sent! Check your email.');
      setTimeout(() => setError(null), 3000);
    } catch (error: any) {
      console.error('Resend OTP error:', error);
      setError(error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Paper p="xl" radius="md" withBorder style={{ maxWidth: 400, margin: '0 auto' }}>
        <Center>
          <Stack align="center" gap="md">
            <IconCheck size={48} color="var(--mantine-color-green-6)" />
            <Title order={3} c="green">Verification Successful!</Title>
            <Text c="dimmed" ta="center">
              Redirecting to your dashboard...
            </Text>
          </Stack>
        </Center>
      </Paper>
    );
  }

  return (
    <Paper p="xl" radius="md" withBorder style={{ maxWidth: 400, margin: '0 auto' }}>
      <Stack gap="lg">
        <Center>
          <Stack align="center" gap="sm">
            <IconShield size={48} color="var(--mantine-color-blue-6)" />
            <Title order={3}>Verify Your Email</Title>
            <Text c="dimmed" ta="center" size="sm">
              We've sent a 6-digit code to<br />
              <Text span fw={500}>{email}</Text>
            </Text>
          </Stack>
        </Center>

        {error && (
          <Alert 
            icon={<IconAlertCircle size={16} />}
            color="red"
            onClose={() => setError(null)}
            withCloseButton
          >
            {error}
          </Alert>
        )}

        <Stack gap="md">
          <TextInput
            label="Enter OTP"
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            maxLength={6}
            size="lg"
            ta="center"
            styles={{
              input: { 
                textAlign: 'center', 
                fontSize: '1.5rem',
                letterSpacing: '0.5rem'
              }
            }}
          />

          <Button
            onClick={handleVerifyOTP}
            loading={loading}
            disabled={otp.length !== 6}
            fullWidth
            size="lg"
            variant="gradient"
            gradient={{ from: 'indigo', to: 'violet', deg: 90 }}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </Button>

          <Group justify="space-between">
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
              onClick={onBack}
              disabled={loading}
            >
              Back
            </Button>
            
            <Button
              variant="subtle"
              onClick={handleResendOTP}
              loading={loading}
              disabled={loading}
            >
              Resend OTP
            </Button>
          </Group>
        </Stack>

        <Text size="xs" c="dimmed" ta="center">
          Didn't receive the code? Check your spam folder or try resending.
        </Text>
      </Stack>
    </Paper>
  );
}

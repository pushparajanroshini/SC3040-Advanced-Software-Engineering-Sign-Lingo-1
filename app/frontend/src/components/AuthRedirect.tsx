"use client";

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Loader, Center, Text, Stack } from '@mantine/core';

interface AuthRedirectProps {
  children: React.ReactNode;
}

export function AuthRedirect({ children }: AuthRedirectProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && user) {
      // User is authenticated, redirect to progress dashboard
      // Only redirect if we're on the root page to avoid conflicts
      if (pathname === '/') {
        router.push('/main/progress');
      }
    }
  }, [user, loading, router, pathname]);

  if (loading) {
    return (
      <Center h="100vh">
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">Checking authentication...</Text>
        </Stack>
      </Center>
    );
  }

  if (user) {
    // User is authenticated, show loading while redirecting
    return (
      <Center h="100vh">
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">Redirecting to dashboard...</Text>
        </Stack>
      </Center>
    );
  }

  // User is not authenticated, show login page
  return <>{children}</>;
}

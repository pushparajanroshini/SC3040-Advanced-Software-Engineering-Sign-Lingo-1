'use client';

import { Anchor, Button, Group, PasswordInput, Stack, TextInput } from '@mantine/core';

interface Props {
    loading: boolean;
    onToggle: () => void;
}

export function LoginForm({ loading, onToggle }: Props) {
    return (
        <form>
            <Stack>
                <TextInput label="Email" required />
                <PasswordInput label="Password" required />
            </Stack>

            <Group justify="space-between" mt="xl">
                <Anchor component="button" size="xs" onClick={onToggle}>
                    Don't have an account? Register
                </Anchor>
                <Button component="a" href="/main/progress" radius="xl" loading={loading} variant="gradient" gradient={{ from: 'indigo', to: 'violet', deg: 90 }} >
                    {loading ? 'Please wait...' : 'Login'}
                </Button>
            </Group>
        </form>
    );
}
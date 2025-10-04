'use client';

import { Anchor, Button, Checkbox, Group, PasswordInput, Stack, TextInput } from '@mantine/core';
import { useTransition } from "react";

interface Props {
    loading: boolean;
    onToggle: () => void;
}

export function RegisterForm({ loading, onToggle }: Props) {
    const [isPending, startTransition] = useTransition();

    return (
        <form>
            <Stack>
                <TextInput label="Email" required disabled={isPending} />
                <PasswordInput label="Password" required disabled={isPending} />
                <Checkbox label="I accept the terms and conditions" required disabled={isPending} />
            </Stack>

            <Group justify="space-between" mt="xl">
                <Anchor component="button" size="xs" onClick={onToggle}>
                    Already have an account? Login
                </Anchor>
                <Button type="submit" radius="xl" loading={loading} variant="gradient" gradient={{ from: 'indigo', to: 'violet', deg: 90 }} disabled={isPending}>
                    {loading ? 'Please wait...' : 'Register'}
                </Button>
            </Group>
        </form>
    );
}

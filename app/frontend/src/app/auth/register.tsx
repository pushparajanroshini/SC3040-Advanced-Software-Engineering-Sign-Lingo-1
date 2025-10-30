'use client';

import { useState } from 'react';
import { Anchor, Button, Checkbox, Group, Stack, TextInput } from '@mantine/core';
import { useTransition } from "react";

interface Props {
    loading: boolean;
    onToggle: () => void;
    onAuth: (email: string, password?: string) => void;
}

export function RegisterForm({ loading, onToggle, onAuth }: Props) {
    const [email, setEmail] = useState('');
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            onAuth(email);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <Stack>
                <TextInput 
                    label="Email" 
                    required 
                    disabled={isPending} 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                />
                <Checkbox label="I accept the terms and conditions" required disabled={isPending} />
            </Stack>

            <Group justify="space-between" mt="xl">
                <Anchor component="button" size="xs" onClick={onToggle}>
                    Already have an account? Login
                </Anchor>
                <Button 
                    type="submit" 
                    radius="xl" 
                    loading={loading} 
                    variant="gradient" 
                    gradient={{ from: 'indigo', to: 'violet', deg: 90 }} 
                    disabled={isPending || !email}
                >
                    {loading ? 'Sending confirmation link...' : 'Send confirmation link'}
                </Button>
            </Group>
        </form>
    );
}

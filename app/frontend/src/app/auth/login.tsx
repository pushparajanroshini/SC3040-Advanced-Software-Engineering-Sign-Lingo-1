'use client';

import { useState } from 'react';
import { Anchor, Button, Group, Stack, TextInput } from '@mantine/core';

interface Props {
    loading: boolean;
    onToggle: () => void;
    onAuth: (email: string, password?: string) => void;
}

export function LoginForm({ loading, onToggle, onAuth }: Props) {
    const [email, setEmail] = useState('');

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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                />
            </Stack>

            <Group justify="space-between" mt="xl">
                <Anchor component="button" size="xs" onClick={onToggle}>
                    Don't have an account? Register
                </Anchor>
                <Button 
                    type="submit" 
                    radius="xl" 
                    loading={loading} 
                    variant="gradient" 
                    gradient={{ from: 'indigo', to: 'violet', deg: 90 }}
                    disabled={!email}
                >
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                </Button>
            </Group>
        </form>
    );
}
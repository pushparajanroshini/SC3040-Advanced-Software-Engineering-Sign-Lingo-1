'use client';

import { useState } from 'react';
import { useToggle } from '@mantine/hooks';
import { Anchor, Container, Paper, PaperProps, Text, Title, Stack } from '@mantine/core';
import { TypeAnimation } from "react-type-animation";
import { LoginForm } from './login';
import { RegisterForm } from './register';

export function AuthenticationPage(props: PaperProps) {
    const [type, toggle] = useToggle(['login', 'register']);
    const [loading, setLoading] = useState(false);

    return (
        <Container size={420} my={40} style={{ display: "flex", justifyContent: "center" }}>
            <Stack>
                <Container size="sm" ta="center" mt="xl" >
                    <Title order={1} style={{ display: "inline-block", fontFamily: 'Libre Baskerville, serif' }}>
                        Welcome to{" "}
                        <span style={{ display: "inline-block", minWidth: "500px", textAlign: "center" }}>
                            <TypeAnimation
                                sequence={[
                                    "EchoSign",
                                    2500,
                                    "Sign Language Speech Translator",
                                    3000,
                                    "The Future 🚀",
                                    2500,
                                ]}
                                wrapper="span"
                                speed={1}
                                repeat={Infinity}
                            />
                        </span>
                    </Title>
                </Container>

                <Text c="dimmed" size="sm" ta="center" mt={5}>
                    Learning Platform:{' '}
                    <Anchor size="sm" href="https://docs.google.com/...">Read Terms and conditions.</Anchor>
                </Text>

                <Paper radius="md" p="xl" withBorder {...props}>
                    {type === 'login'
                        ? <LoginForm loading={loading} onToggle={toggle} />
                        : <RegisterForm loading={loading} onToggle={toggle} />
                    }
                </Paper>
            </Stack>
        </Container>
    );
}
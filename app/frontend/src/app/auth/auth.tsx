'use client';

import { useState } from 'react';
import { useToggle } from '@mantine/hooks';
import { Anchor, Container, Paper, PaperProps, Text, Title, Stack } from '@mantine/core';
import { TypeAnimation } from "react-type-animation";
import { LoginForm } from './login';
import { RegisterForm } from './register';
import { OTPVerification } from './otp';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''
);

export function AuthenticationPage(props: PaperProps) {
    const [type, toggle] = useToggle(['login', 'register']);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [confirmationSent, setConfirmationSent] = useState(false);

    const handleAuth = async (email: string, password?: string) => {
        setLoading(true);
        setEmail(email);
        
        try {
            if (type === 'register') {
                // Sign up with OTP
                const { error } = await supabase.auth.signInWithOtp({
                    email,
                    options: {
                        shouldCreateUser: true
                    }
                });
                
                if (error) throw error;
                // For register flow, show a confirmation message instead of the OTP view
                setConfirmationSent(true);
            } else {
                // Sign in with OTP
                const { error } = await supabase.auth.signInWithOtp({
                    email,
                    options: {
                        shouldCreateUser: false
                    }
                });
                
                if (error) throw error;
                setShowOTP(true);
            }
        } catch (error: any) {
            console.error('Auth error:', error);
            alert(error.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const handleOTPSuccess = () => {
        // Redirect to progress dashboard
        window.location.href = '/main/progress';
    };

    const handleBack = () => {
        setShowOTP(false);
    };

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
                    {confirmationSent && type === 'register' && !showOTP ? (
                        <Stack>
                            <Title order={4}>Confirmation email was sent</Title>
                            <Text c="dimmed">Please check your inbox and click the confirmation link to continue.</Text>
                            <Anchor component="button" onClick={() => setConfirmationSent(false)}>Back</Anchor>
                        </Stack>
                    ) : showOTP ? (
                        <OTPVerification email={email} onBack={handleBack} onSuccess={handleOTPSuccess} />
                    ) : type === 'login' ? (
                        <LoginForm loading={loading} onToggle={toggle} onAuth={handleAuth} />
                    ) : (
                        <RegisterForm loading={loading} onToggle={toggle} onAuth={handleAuth} />
                    )}
                </Paper>
            </Stack>
        </Container>
    );
}
"use client";

import { Button, Title, Group, Stack, Text, Card, Image, FileInput, Select } from "@mantine/core";
import { IconVideo, IconUpload, IconVolume } from "@tabler/icons-react";

const mockdata = {
    image:
        'https://e0.pxfuel.com/wallpapers/81/790/desktop-wallpaper-dark-peace-sign-finger-sign-language.jpg',
    title: 'Sign Language',
    description:
        'Completely renovated for the season 2020, Arena Verudela Bech Apartments are fully equipped and modernly furnished 4-star self-service apartments located on the Adriatic coastline by one of the most beautiful beaches in Pula.',
    badges: [
        { emoji: '☀️', label: 'Sunny weather' },
        { emoji: '🦓', label: 'Onsite zoo' },
        { emoji: '🌊', label: 'Sea' },
        { emoji: '🌲', label: 'Nature' },
        { emoji: '🤽', label: 'Water sports' },
    ],
};

export default function GestureAppPage() {
    const { image, title, description, badges } = mockdata;

    const handleEnableWebcam = () => {
        // Request for webcam permission
        navigator.mediaDevices
            .getUserMedia({ video: true })
            .then((stream) => {
                console.log("Webcam enabled!", stream);
            })
            .catch((err) => {
                console.error("Webcam access denied:", err);
            });
    };

    return (
        <div>
            <Group grow justify="center" mt="md">
                <Card withBorder radius="md" p="sm" style={{ height: 800, justifyContent: 'center', margin: 10 }}>
                    <Card.Section style={{ justifyContent: 'center', margin: 10 }}>
                        <Title>Input</Title>
                        <Text>Input visual actions, generate text translation</Text>
                    </Card.Section>

                    <Card.Section>
                        <Group justify="center" mt="xl">
                            {/* <Image src={image} alt={title} style={{ objectFit: "contain", width: "auto", height: "200px" }} /> */}
                            <Stack mt="md">
                                <Text size="md">Enable your webcam or upload a video file:</Text>
                                <Button
                                    leftSection={<IconVideo size={18} />}
                                    onClick={handleEnableWebcam}
                                    variant="filled"
                                >
                                    Enable Webcam
                                </Button>
                                <FileInput
                                    variant="filled"
                                    leftSection={<IconUpload size={18} />}
                                    accept="video/*" // allows all video formats
                                    placeholder="Upload Video"
                                    w={300} // optional: fixed width
                                />
                            </Stack>
                        </Group>
                    </Card.Section>
                </Card>

                <Card withBorder radius="md" p="sm" style={{ height: 800, justifyContent: 'center' }}>
                    <Card.Section style={{ justifyContent: 'center', margin: 10 }}>
                        <Title>Output</Title>
                        <Text>Generated text translation</Text>
                    </Card.Section>

                    <Card.Section>
                        <Stack justify="center" mt="xl" style={{ padding: 50 }}>
                            <Select
                                variant="filled"
                                label="Voice"
                                description="Input description"
                                placeholder="Select Voice"
                                data={['Male', 'Female']}
                                leftSection={<IconVolume size={18} />}
                            />
                            <Text>Mock Text</Text>
                        </Stack>

                    </Card.Section>
                </Card>
            </Group>
        </div>
    );
}

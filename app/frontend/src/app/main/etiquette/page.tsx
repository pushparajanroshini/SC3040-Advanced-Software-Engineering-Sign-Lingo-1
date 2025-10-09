"use client"

import {
    AppShell,
    Container,
    Title,
    Text,
    Card,
    Grid,
    Stack,
    Group,
    Badge,
    Button,
    Divider,
    List,
    ThemeIcon,
    Accordion,
    Paper,
    Anchor,
    SimpleGrid,
} from "@mantine/core"
import {
    IconHandStop,
    IconEye,
    IconUsers,
    IconHeart,
    IconBook,
    IconUserHeart,
    IconExternalLink,
    IconBulb,
    IconStar,
    IconStars,
    IconWorld,
    IconDownload,
    IconQuestionMark,
} from "@tabler/icons-react"

export default function BasicsEtiquettePage() {
    const basicTips = [
        {
            icon: IconHandStop,
            title: "Hand Positioning",
            description:
                "Keep your hands in the signing space - between your waist and the top of your head, within shoulder width.",
        },
        {
            icon: IconEye,
            title: "Eye Contact",
            description: "Maintain eye contact when signing. Look at the signer's face, not their hands.",
        },
        {
            icon: IconUsers,
            title: "Getting Attention",
            description: "Gently tap someone's shoulder or wave in their peripheral vision to get their attention.",
        },
        {
            icon: IconHeart,
            title: "Be Patient",
            description: "Learning ASL takes time. Be patient with yourself and others as you practice.",
        },
    ]

    const etiquetteRules = [
        {
            title: "Deaf Culture Respect",
            points: [
                "Never interrupt a signed conversation by walking between signers",
                "Learn about Deaf culture and history",
                "Don't assume all deaf people can read lips",
                "Face the person when communicating",
            ],
        },
        {
            title: "Communication Guidelines",
            points: [
                "Use clear facial expressions - they're part of the grammar",
                "Don't exaggerate your mouth movements",
                "Keep your signing space clear and visible",
                "Ask before helping - don't assume assistance is needed",
            ],
        },
        {
            title: "Social Etiquette",
            points: [
                "Turn lights on and off to get group attention",
                "Introduce yourself when meeting new people",
                "Be direct in communication - it's not considered rude",
                "Respect personal space while maintaining visibility",
            ],
        },
    ]

    const resources = [
        {
            category: "Online Learning",
            items: [
                { name: "ASL University", url: "https://www.lifeprint.com/asl101/pages-layout/index.htm", description: "Comprehensive online ASL lessons" },
                { name: "Signing Savvy", url: "https://www.signingsavvy.com/", description: "ASL dictionary with video demonstrations" },
                { name: "Handspeak", url: "https://www.handspeak.com/", description: "ASL dictionary and cultural information" },
            ],
        },
        {
            category: "Mobile Apps",
            items: [
                { name: "The ASL App", url: "https://theaslapp.com/", description: "Interactive ASL learning on mobile" },
                { name: "ASL Dictionary", url: "https://www.signasl.org/", description: "Quick reference for signs" },
                { name: "SignSchool", url: "https://www.signschool.com/", description: "Structured ASL curriculum" },
            ],
        },
        {
            category: "Books & Materials",
            items: [
                { name: "A Basic Course in ASL", url: "https://archive.org/details/basiccourseiname0000hump_c3h1", description: "Comprehensive textbook series" },
                { name: "Deaf Culture Guide", url: "https://www.startasl.com/deaf-culture/", description: "Understanding Deaf community" },
                { name: "ASL Grammar Workbook", url: "https://www.amazon.sg/ASL-Grammar-Workbook-Rochelle-Barlow/dp/1720953562", description: "Practice exercises and rules" },
            ],
        },
    ]

    const quickReference = [
        { sign: "Hello", description: "Wave with open palm" },
        { sign: "Thank You", description: "Touch chin, move hand forward" },
        { sign: "Please", description: "Circular motion on chest with flat hand" },
        { sign: "Sorry", description: "Circular motion on chest with fist" },
        { sign: "Yes", description: "Nod fist up and down" },
        { sign: "No", description: "Index and middle finger close on thumb" },
        { sign: "Help", description: "Flat hand on top of fist, lift together" },
        { sign: "More", description: "Fingertips touch, tap together" },
    ]

    return (

        <Container size="xl">
            <Stack gap="xl">
                {/* Header Section */}
                <div style={{ paddingTop: 50 }}>
                    <Group align="center" gap="md" mb="md">
                        <ThemeIcon size="xl" color="red.6" variant="light">
                            <IconUserHeart size={28} />
                        </ThemeIcon>
                        <div>
                            <Title order={1} c="red.6" fw={700}>
                                ASL Basics & Etiquette
                            </Title>
                            <Text size="lg" c="dimmed">
                                Essential knowledge for respectful ASL communication and Deaf culture understanding
                            </Text>
                        </div>
                    </Group>
                </div>

                {/* Basic Tips Section */}
                <div>
                    <Group align="center" gap="sm" mb="lg">
                        <ThemeIcon size="lg" color="orange.6" variant="light">
                            <IconBulb size={20} />
                        </ThemeIcon>
                        <Title order={2} c="orange.6">
                            Getting Started Tips
                        </Title>
                    </Group>

                    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
                        {basicTips.map((tip, index) => (
                            <Card key={index} shadow="sm" padding="lg" radius="md" h="100%">
                                <Stack align="center" gap="md">
                                    <ThemeIcon size="xl" color="red.6" variant="light">
                                        <tip.icon size={24} />
                                    </ThemeIcon>
                                    <Title order={4} ta="center" c="red.6">
                                        {tip.title}
                                    </Title>
                                    <Text size="sm" ta="center" c="dimmed">
                                        {tip.description}
                                    </Text>
                                </Stack>
                            </Card>
                        ))}
                    </SimpleGrid>
                </div>

                <Divider />

                {/* Etiquette Guidelines */}
                <div>
                    <Group align="center" gap="sm" mb="lg">
                        <ThemeIcon size="lg" color="orange.6" variant="light">
                            <IconHeart size={20} />
                        </ThemeIcon>
                        <Title order={2} c="orange.6">
                            Cultural Etiquette
                        </Title>
                    </Group>

                    <Accordion variant="separated" radius="md">
                        {etiquetteRules.map((rule, index) => (
                            <Accordion.Item key={index} value={rule.title}>
                                <Accordion.Control>
                                    <Title order={4} c="red.6">
                                        {rule.title}
                                    </Title>
                                </Accordion.Control>
                                <Accordion.Panel>
                                    <List spacing="sm" size="sm" center>
                                        {rule.points.map((point, pointIndex) => (
                                            <List.Item key={pointIndex}>
                                                <Text>{point}</Text>
                                            </List.Item>
                                        ))}
                                    </List>
                                </Accordion.Panel>
                            </Accordion.Item>
                        ))}
                    </Accordion>
                </div>

                <Divider />

                {/* Quick Reference Cheatsheet */}
                <div>
                    <Group align="center" gap="sm" mb="lg">
                        <ThemeIcon size="lg" color="orange.6" variant="light">
                            <IconStar size={20} />
                        </ThemeIcon>
                        <Title order={2} c="orange.6">
                            Quick Reference Cheatsheet
                        </Title>
                    </Group>

                    <Paper shadow="sm" p="lg" radius="md" bg="red.0">
                        <Title order={3} c="red.6" mb="md">
                            Essential Signs
                        </Title>
                        <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
                            {quickReference.map((item, index) => (
                                <Card key={index} shadow="xs" padding="md" radius="sm" bg="white">
                                    <Stack gap="xs">
                                        <Badge color="red.6" variant="light" size="sm">
                                            {item.sign}
                                        </Badge>
                                        <Text size="xs" c="dimmed">
                                            {item.description}
                                        </Text>
                                    </Stack>
                                </Card>
                            ))}
                        </SimpleGrid>
                    </Paper>
                </div>

                <Divider />

                {/* Resources Section */}
                <div>
                    <Group align="center" gap="sm" mb="lg">
                        <ThemeIcon size="lg" color="orange.6" variant="light">
                            <IconWorld size={20} />
                        </ThemeIcon>
                        <Title order={2} c="orange.6">
                            Learning Resources
                        </Title>
                    </Group>

                    <Grid>
                        {resources.map((category, index) => (
                            <Grid.Col key={index} span={{ base: 12, md: 4 }}>
                                <Card shadow="sm" padding="lg" radius="md" h="100%">
                                    <Stack gap="md">
                                        <Group align="center" gap="sm">
                                            <ThemeIcon size="md" color="red.6" variant="light">
                                                {category.category === "Online Learning" && <IconStars size={16} />}
                                                {category.category === "Mobile Apps" && <IconDownload size={16} />}
                                                {category.category === "Books & Materials" && <IconBook size={16} />}
                                            </ThemeIcon>
                                            <Title order={4} c="red.6">
                                                {category.category}
                                            </Title>
                                        </Group>

                                        <Stack gap="sm">
                                            {category.items.map((item, itemIndex) => (
                                                <Paper key={itemIndex} p="sm" bg="gray.0" radius="sm">
                                                    <Group justify="space-between" align="flex-start">
                                                        <div style={{ flex: 1 }}>
                                                            <Text fw={500} size="sm">
                                                                {item.name}
                                                            </Text>
                                                            <Text size="xs" c="dimmed">
                                                                {item.description}
                                                            </Text>
                                                        </div>
                                                        <Anchor href={item.url} target="_blank">
                                                            <ThemeIcon size="sm" color="orange.6" variant="light">
                                                                <IconExternalLink size={12} />
                                                            </ThemeIcon>
                                                        </Anchor>
                                                    </Group>
                                                </Paper>
                                            ))}
                                        </Stack>
                                    </Stack>
                                </Card>
                            </Grid.Col>
                        ))}
                    </Grid>
                </div>

                {/* Call to Action */}
                <Paper shadow="sm" p="xl" radius="md" bg="red.0">
                    <Stack align="center" gap="md">
                        <ThemeIcon size="xl" color="red.6" variant="light">
                            <IconQuestionMark size={28} />
                        </ThemeIcon>
                        <Title order={3} ta="center" c="red.6">
                            Ready to Practice?
                        </Title>
                        <Text ta="center" c="dimmed" maw={600}>
                            Now that you know the basics and etiquette, head over to the Learning Corner to start your ASL journey
                            with structured lessons and interactive games.
                        </Text>
                        <Button size="lg" color="red.6" radius="md">
                            Start Learning
                        </Button>
                    </Stack>
                </Paper>
            </Stack>
        </Container>

    )
}
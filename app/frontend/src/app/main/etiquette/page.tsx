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
                { name: "ASL University", url: "#", description: "Comprehensive online ASL lessons" },
                { name: "Signing Savvy", url: "#", description: "ASL dictionary with video demonstrations" },
                { name: "Handspeak", url: "#", description: "ASL dictionary and cultural information" },
            ],
        },
        {
            category: "Mobile Apps",
            items: [
                { name: "The ASL App", url: "#", description: "Interactive ASL learning on mobile" },
                { name: "ASL Dictionary", url: "#", description: "Quick reference for signs" },
                { name: "SignSchool", url: "#", description: "Structured ASL curriculum" },
            ],
        },
        {
            category: "Books & Materials",
            items: [
                { name: "A Basic Course in ASL", url: "#", description: "Comprehensive textbook series" },
                { name: "Deaf Culture Guide", url: "#", description: "Understanding Deaf community" },
                { name: "ASL Grammar Workbook", url: "#", description: "Practice exercises and rules" },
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
                            <IconBook size={28} />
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

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// "use client"

// import { ScrollArea, Title, Card, Group, Image, Anchor, Accordion, List } from "@mantine/core";
// import classes from "./etiquette.module.css"

// const introduction = [
//     {
//         emoji: '🍎',
//         question: 'What is American Sign Language (ASL)?',
//         answer:
//             'American Sign Language (ASL) is a visual language used mainly in the United States and parts of Canada. It is a complete, natural language with its own unique grammar, syntax, and vocabulary, distinct from English. ASL is expressed through the movement and configuration of the hands, combined with facial expressions and body language, which are essential components for conveying meaning. Unlike spoken languages, which use sound, ASL relies on visual cues processed by the eyes, making it a fully expressive language that grows and evolves over time. ASL is the primary language for many Deaf and hard-of-hearing individuals and is used by some hearing people as well.',
//     },
//     {
//         emoji: '🍌',
//         question: 'Importance of ASL in Deaf Culture and Communication',
//         answer:
//             'ASL is much more than a means of communication; it is a fundamental part of Deaf culture and identity. It provides access to language, education, and social connections within the Deaf community. ASL fosters a sense of belonging and cultural pride among Deaf individuals. Because it is a shared language, it supports the transmission of cultural values, stories, traditions, and history. Respecting and using ASL correctly is crucial to communicating respectfully with Deaf people and acknowledging their rich cultural heritage. ASL also enables full participation in everyday life, education, and professional environments for Deaf individuals, promoting inclusion and equality.',
//     },
//     {
//         emoji: '🥦',
//         question: 'Differences Between ASL and Other Sign Languages',
//         answer:
//             'There is no universal sign language. Each country or region tends to have its own unique sign language, similar to spoken languages. Although ASL is widely used in the United States and parts of Canada, it is different from British Sign Language (BSL), French Sign Language (LSF), and other sign languages worldwide. For example, BSL and ASL are mutually unintelligible despite both being used in English-speaking countries. ASL originated in the early 19th century and developed from the mixing of local sign systems with French Sign Language influences, making it distinct from other sign languages that evolved separately. Each sign language has its own grammar, vocabulary, and cultural context.',
//     },
// ];

// export default function Etiquette() {
//     const items = introduction.map((item) => (
//         <Accordion.Item key={item.question} value={item.question}>
//             <Accordion.Control icon={item.emoji}>{item.question}</Accordion.Control>
//             <Accordion.Panel>{item.answer}</Accordion.Panel>
//         </Accordion.Item>
//     ));

//     return (
//         <div>
//             <ScrollArea h={1000}>
//                 <Card withBorder radius="md" p="md">
//                     <Title order={1} ta="center">Basics and Etiquette</Title>

//                     <Card.Section className={classes.card}>
//                         <Title order={3}>Introduction to ASL</Title>
//                         <Accordion variant="separated" defaultValue="Apples" style={{ padding: 20 }}>
//                             {items}
//                         </Accordion>
//                     </Card.Section>

//                     <Card.Section className={classes.card}>
//                         <Title order={3}>ASL Alphabet Chart</Title>
//                         <Image src="/asl-signs.png" height={500} style={{ objectFit: 'contain', width: '100%' }} alt="ASL signs" />
//                     </Card.Section>

//                     <Card.Section className={classes.card}>
//                         <Title order={3}>ASL Etiquette and Cultural Tips</Title>
//                         <List spacing="sm" size="md" withPadding style={{ padding: 20 }}>
//                             <List.Item>Always get the attention of the Deaf person before signing (tapping or waving).</List.Item>
//                             <List.Item>Do not shout or speak loudly – ASL is visual.</List.Item>
//                             <List.Item>Use appropriate eye contact.</List.Item>
//                             <List.Item>Don’t interrupt when someone is signing.</List.Item>
//                             <List.Item>Avoid using the term “sign language” to refer only to ASL; it is a distinct language.</List.Item>
//                             <List.Item>Respect personal space while signing.</List.Item>
//                             <List.Item>Understand the difference between Deaf culture and hearing culture.</List.Item>
//                         </List>
//                     </Card.Section>

//                     <Group>
//                         <Card.Section className={classes.card}>
//                             <Title order={3}>Practice Tips for Learners</Title>
//                             <List spacing="sm" size="md" withPadding style={{ padding: 20 }}>
//                                 <List.Item>Practice regularly in front of a mirror.</List.Item>
//                                 <List.Item>Use videos and live conversations to practice.</List.Item>
//                                 <List.Item>Join Deaf community events or ASL groups.</List.Item>
//                                 <List.Item>Be patient and open to learning from mistakes.</List.Item>
//                             </List>
//                         </Card.Section>

//                         <Card.Section className={classes.card}>
//                             <Title order={3}>Resources and Links</Title>
//                             <List spacing="sm" size="md" withPadding>
//                                 <List.Item>
//                                     <Anchor href="https://www.startasl.com/" target="_blank" rel="noopener noreferrer">
//                                         Start ASL - Comprehensive American Sign Language lessons
//                                     </Anchor>
//                                 </List.Item>
//                                 <List.Item>
//                                     <Anchor href="https://www.lifeprint.com/" target="_blank" rel="noopener noreferrer">
//                                         Lifeprint ASL University - Free ASL resources and courses
//                                     </Anchor>
//                                 </List.Item>
//                                 <List.Item>
//                                     <Anchor href="https://www.handspeak.com/" target="_blank" rel="noopener noreferrer">
//                                         Handspeak - ASL dictionaries and educational videos
//                                     </Anchor>
//                                 </List.Item>
//                                 <List.Item>
//                                     <Anchor href="https://www.nad.org/resources/american-sign-language/" target="_blank" rel="noopener noreferrer">
//                                         National Association of the Deaf - ASL information and advocacy
//                                     </Anchor>
//                                 </List.Item>
//                                 <List.Item>
//                                     <Anchor href="https://www.aslpro.com/" target="_blank" rel="noopener noreferrer">
//                                         ASLPro - Video dictionary and sign language quizzes
//                                     </Anchor>
//                                 </List.Item>
//                             </List>
//                         </Card.Section>
//                     </Group>



//                 </Card>
//             </ScrollArea>
//         </div>
//     );
// }

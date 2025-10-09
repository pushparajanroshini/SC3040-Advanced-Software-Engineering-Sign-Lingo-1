"use client"

import '@mantine/core/styles.css';
// import "./main.module.css"
import { AppShell } from "@mantine/core";
import { Navbar } from "./navigation/navbar"
import { Footer } from "./navigation/footer";
import { ProtectedRoute } from '@/components/ProtectedRoute';

const MainAppLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <ProtectedRoute>
            <AppShell
                navbar={{ width: 300, breakpoint: 'sm' }}
                padding="md"
                footer={{ height: 40 }}
            >
                <AppShell.Navbar p="md">
                    <Navbar />
                </AppShell.Navbar>

                <AppShell.Main>
                    {children}
                </AppShell.Main>

                <AppShell.Footer>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'grey', paddingTop: '5px' }}>
                        <Footer />
                    </div>
                </AppShell.Footer>

            </AppShell>
        </ProtectedRoute>
    );
}

export default MainAppLayout;
import "./globals.css";
import '@mantine/core/styles.css';
import { MantineProvider } from '@mantine/core';
import { Notifications } from "@mantine/notifications";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <MantineProvider forceColorScheme="light">
          {/* ✅ Must be inside MantineProvider and in a client component */}
          <Notifications position="top-right" zIndex={9999} />
          <main>{children}</main>
        </MantineProvider>
      </body>
    </html>
  );
}

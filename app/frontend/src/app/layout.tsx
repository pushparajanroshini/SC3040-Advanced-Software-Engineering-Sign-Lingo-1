import "./globals.css";
import '@mantine/core/styles.css';
import { MantineProvider } from '@mantine/core';

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <main >
          <MantineProvider forceColorScheme="light">
            {children}
          </MantineProvider>
        </main>
      </body>
    </html>
  );
}

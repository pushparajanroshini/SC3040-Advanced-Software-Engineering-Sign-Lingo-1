"use client"

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconHandClick,
  IconBellRinging,
  IconLaurelWreath1,
  IconBook,
  IconMoodHeart,
  IconBrain,
  IconLogout,
  IconSettings,
} from '@tabler/icons-react';
import { Code, Group } from '@mantine/core';
import { createClient } from '@supabase/supabase-js';
import classes from './navbar.module.css';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''
);

const data = [
  { link: '/main/progress', label: 'Progress Dashboard', icon: IconBellRinging },
  { link: '/main/leader', label: 'Leader Dashboard', icon: IconLaurelWreath1 },
  { link: '/main/learning', label: 'Learning Corner', icon: IconBook },
  { link: '/main/etiquette', label: 'Basics & Etiquette', icon: IconMoodHeart },
  { link: '/main/playground', label: 'Playground', icon: IconBrain },
];

export function Navbar() {
  const [active, setActive] = useState('Progress Dashboard');
  const pathname = usePathname();

  // Update active state based on current pathname
useEffect(() => {
  const pathToLabel: { [key: string]: string } = {
    '/main/progress': 'Progress Dashboard',
    '/main/leader': 'Leader Dashboard',
    '/main/learning': 'Learning Corner',
    '/main/etiquette': 'Basics & Etiquette',
    '/main/playground': 'Playground',
    '/main/account': 'Account',
    '/main': 'Home',
  };

  // Normalize pathname (remove trailing slash if any)
  const normalizedPath = pathname.replace(/\/$/, '');

  // Find the first matching prefix
  const matchedKey = Object.keys(pathToLabel).find((key) =>
    normalizedPath.startsWith(key)
  );

  // Fallback to Progress Dashboard if nothing matched
  const currentLabel = matchedKey
    ? pathToLabel[matchedKey]
    : 'Progress Dashboard';

  setActive(currentLabel);
}, [pathname]);


  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      window.location.href = '/';
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const links = data.map((item) => (
    <Link
      href={item.link}
      key={item.label}
      className={classes.link}
      data-active={item.label === active || undefined}
      onClick={() => setActive(item.label)}
    >
      <item.icon className={classes.linkIcon} stroke={1.5} />
      <span>{item.label}</span>
    </Link>
  ));

  return (
    <nav>
      <div className={classes.navbarMain}>
        <Group className={classes.header} justify="space-between">
          <Link
            href='/main'
            key='/main'
            data-active={active === 'Home' || undefined}
            onClick={() => setActive('Home')}
          >
            <IconHandClick size={24} />
          </Link>

          <Code fw={700}>v1.0</Code>
        </Group>
        {links}
      </div>

      <div className={classes.footer}>
        <Link 
          href="/main/account" 
          className={classes.link}
          data-active={active === 'Account' || undefined}
          onClick={() => setActive('Account')}
        >
          <IconSettings className={classes.linkIcon} stroke={1.5} />
          <span>Account</span>
        </Link>

        <button 
          className={classes.link} 
          onClick={handleLogout} 
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          data-active={active === 'Logout' || undefined}
        >
          <IconLogout className={classes.linkIcon} stroke={1.5} />
          <span>Logout</span>
        </button>
      </div>


    </nav>
  );
}
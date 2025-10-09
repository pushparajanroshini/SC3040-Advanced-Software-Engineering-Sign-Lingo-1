"use client"

import { useState, useEffect, memo, useCallback } from 'react';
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
import { Code, Group, Button, Loader } from '@mantine/core';
import { useAuth } from '@/contexts/AuthContext';
import { notifications } from '@mantine/notifications';
import classes from './navbar.module.css';

const data = [
  { link: '/main/progress', label: 'Progress Dashboard', icon: IconBellRinging },
  { link: '/main/leader', label: 'Leader Dashboard', icon: IconLaurelWreath1 },
  { link: '/main/learning', label: 'Learning Corner', icon: IconBook },
  { link: '/main/etiquette', label: 'Basics & Etiquette', icon: IconMoodHeart },
  { link: '/main/playground', label: 'Playground', icon: IconBrain },
];

const Navbar = memo(() => {
  const [active, setActive] = useState('Progress Dashboard');
  const [logoutLoading, setLogoutLoading] = useState(false);
  const pathname = usePathname();
  const { signOut } = useAuth();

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

    const matched = Object.keys(pathToLabel).find((path) =>
      pathname.startsWith(path)
    );

    const currentLabel = matched ? pathToLabel[matched] : 'Progress Dashboard';

    setActive(currentLabel);
  }, [pathname]);

  const handleLogout = useCallback(async () => {
    try {
      setLogoutLoading(true);
      await signOut();
      notifications.show({
        title: 'Success',
        message: 'You have been logged out successfully',
        color: 'green',
      });
    } catch (error) {
      console.error('Error logging out:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to logout. Please try again.',
        color: 'red',
      });
    } finally {
      setLogoutLoading(false);
    }
  }, [signOut]);

  const handleNavClick = useCallback((label: string) => {
    setActive(label);
  }, []);

  const links = data.map((item) => (
    <Link
      href={item.link}
      key={item.label}
      className={classes.link}
      data-active={item.label === active ? "true" : undefined}
      onClick={() => handleNavClick(item.label)}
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
            data-active={active === 'Home' ? "true" : undefined}
            onClick={() => handleNavClick('Home')}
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
          data-active={active === 'Account' ? "true" : undefined}
          onClick={() => handleNavClick('Account')}
        >
          <IconSettings className={classes.linkIcon} stroke={1.5} />
          <span>Account</span>
        </Link>

        <button
          className={classes.link}
          onClick={handleLogout}
          disabled={logoutLoading}
          style={{ 
            background: 'none', 
            border: 'none', 
            cursor: logoutLoading ? 'not-allowed' : 'pointer',
            opacity: logoutLoading ? 0.6 : 1
          }}
          data-active={active === 'Logout' ? "true" : undefined}
        >
          {logoutLoading ? (
            <Loader size="sm" />
          ) : (
            <IconLogout className={classes.linkIcon} stroke={1.5} />
          )}
          <span>{logoutLoading ? 'Logging out...' : 'Logout'}</span>
        </button>
      </div>


    </nav>
  );
});

Navbar.displayName = 'Navbar';

export { Navbar };
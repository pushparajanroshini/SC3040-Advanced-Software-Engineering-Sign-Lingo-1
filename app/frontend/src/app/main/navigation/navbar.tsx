"use client"

import { useState } from 'react';
import Link from 'next/link';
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
import classes from './navbar.module.css';

const data = [
  { link: '/main/progress', label: 'Progress Dashboard', icon: IconBellRinging },
  { link: '/main/leader', label: 'Leader Dashboard', icon: IconLaurelWreath1 },
  { link: '/main/learning', label: 'Learning Corner', icon: IconBook },
  { link: '/main/etiquette', label: 'Basics & Etiquette', icon: IconMoodHeart },
  { link: '/main/playground', label: 'Playground', icon: IconBrain },
];

export function Navbar() {
  const [active, setActive] = useState('Progress Dashboard');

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
            data-active={'/main' === active || undefined}
            onClick={() => setActive('/main')}
          >
            <IconHandClick size={24} />
          </Link>

          <Code fw={700}>v1.0</Code>
        </Group>
        {links}
      </div>

      <div className={classes.footer}>
        <a href="/main/account" className={classes.link} onClick={(event) => event.preventDefault()}>
          <IconSettings className={classes.linkIcon} stroke={1.5} />
          <span>Account</span>
        </a>

        <a href="/" className={classes.link} onClick={(event) => event.preventDefault()}>
          <IconLogout className={classes.linkIcon} stroke={1.5} />
          <span>Logout</span>
        </a>
      </div>


    </nav>
  );
}
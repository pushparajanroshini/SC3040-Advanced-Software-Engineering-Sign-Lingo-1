"use client"

import { Group, Text } from "@mantine/core";
import classes from "./footer.module.css";
import { IconApiApp, IconEmpathize, IconDeviceImac } from '@tabler/icons-react';

export function Footer() {
  return (
    <div className={classes.page}>
      <footer className={classes.footer}>
        <Group align="center">
          <IconApiApp className={classes.like} stroke={1.5} />
          <Text>SC3040</Text>
        </Group>

        <Group align="center">
          <IconEmpathize className={classes.like} stroke={1.5} />
          <Text>Group 1</Text>
        </Group>

        <Group align="center">
          <IconDeviceImac className={classes.like} stroke={1.5} />
          <Text>Visit our Github →</Text>
        </Group>
      </footer>
    </div>
  );
}

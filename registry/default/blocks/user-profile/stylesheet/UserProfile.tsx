/**
 * Nativra — User Profile Block (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add user-profile
 */
import React from "react";
import { View, StyleSheet } from "react-native";
import { Card } from "./Card";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Text } from "./Text";
import { Separator } from "./Separator";
import { themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { Enter, Count } from "@/components/ui/Pressable";

export interface UserProfileStats {
  followers?: string;
  following?: string;
  projects?: string;
}

export interface UserProfileProps {
  name?: string;
  handle?: string;
  avatarFallback?: string;
  bio?: string;
  verified?: boolean;
  stats?: UserProfileStats;
  isFollowing?: boolean;
  onFollow?: () => void;
  onMessage?: () => void;
}

export function UserProfile({
  name = "Sophia Martinez",
  handle = "@sophiam",
  avatarFallback = "SM",
  bio = "Senior Mobile Engineer building design systems & fluid React Native mobile apps.",
  verified = true,
  stats = { followers: "14.2k", following: "420", projects: "38" },
  isFollowing = false,
  onFollow,
  onMessage,
}: UserProfileProps) {
  return (
    <Card padding="lg" style={styles.card}>
      <Enter order={1} style={styles.header}>
        <Avatar size="lg" fallback={avatarFallback} />
        {verified && <Badge variant="primary" size="sm" label="Verified Pro" />}
      </Enter>

      <Enter order={2} style={styles.info}>
        <Text variant="h3">{name}</Text>
        <Text variant="muted" style={styles.handle}>{handle}</Text>
        <Text variant="p" style={styles.bio}>{bio}</Text>
      </Enter>

      <Enter order={3} style={styles.separatorContainer}>
        <Separator />
      </Enter>

      <Enter order={4} style={styles.statsRow}>
        <View style={styles.statCol}>
          <Text accessibilityLabel={stats.followers ?? "0"} variant="h4"><Count>{stats.followers ?? "0"}</Count></Text>
          <Text variant="muted" style={styles.statLabel}>Followers</Text>
        </View>
        <Separator orientation="vertical" />
        <View style={styles.statCol}>
          <Text accessibilityLabel={stats.following ?? "0"} variant="h4"><Count>{stats.following ?? "0"}</Count></Text>
          <Text variant="muted" style={styles.statLabel}>Following</Text>
        </View>
        <Separator orientation="vertical" />
        <View style={styles.statCol}>
          <Text accessibilityLabel={stats.projects ?? "0"} variant="h4"><Count>{stats.projects ?? "0"}</Count></Text>
          <Text variant="muted" style={styles.statLabel}>Projects</Text>
        </View>
      </Enter>

      <Enter order={5} style={styles.actionsRow}>
        <Button
          variant={isFollowing ? "outline" : "default"}
          size="sm"
          style={styles.actionBtn}
          onPress={onFollow}
        >
          {isFollowing ? "Following" : "Follow"}
        </Button>
        {onMessage && (
          <Button variant="secondary" size="sm" style={styles.actionBtn} onPress={onMessage}>
            Message
          </Button>
        )}
      </Enter>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: themeStyle.radius.card,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  info: {
    marginTop: 16,
  },
  handle: {
    fontSize: ts(12),
    marginTop: 2,
  },
  bio: {
    fontSize: ts(12),
    lineHeight: ts(18),
    marginTop: 8,
  },
  separatorContainer: {
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: sp(4),
  },
  statCol: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: ts(10),
    marginTop: 2,
  },
  actionsRow: {
    marginTop: 20,
    flexDirection: "row",
    gap: sp(8),
  },
  actionBtn: {
    flex: 1,
  },
});

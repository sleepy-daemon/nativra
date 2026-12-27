/**
 * The docs landing page's wall of cards, all built from registry items:
 *
 *   /preview/index.html?showcase&scheme=light|dark
 *
 * One page with many items, so the landing page loads the app once instead of once per item. It has
 * no background of its own and never scrolls: the landing page shows through and fades out the end.
 */
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ArrowLeftRight, ArrowUp, CalendarClock, Gauge, Lock, Plus, Repeat, X } from "lucide-react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Button } from "./components/nativra/Button";
import { Card } from "./components/nativra/Card";
import { IconButton } from "./components/nativra/IconButton";
import { Input } from "./components/nativra/Input";
import { ListItem } from "./components/nativra/ListItem";
import { Count, Enter } from "./components/nativra/Pressable";
import { Progress } from "./components/nativra/Progress";
import { Slider } from "./components/nativra/Slider";
import { Switch } from "./components/nativra/Switch";
import { alpha, themeStyle, ts, useThemeColors } from "./components/nativra/use-theme-colors";
import { Boundary, ItemDemo } from "./Embed";

function Title({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  const c = useThemeColors();
  return (
    <View style={styles.title}>
      <View style={styles.fill}>
        <Text accessibilityRole="header" style={[styles.heading, { color: c.foreground }]}>
          {title}
        </Text>
        {body ? <Text style={[styles.body, { color: c["muted-foreground"] }]}>{body}</Text> : null}
      </View>
      {children}
    </View>
  );
}

/** A tinted box inside a card. */
function Tile({ order, children, style }: { order?: number; children: React.ReactNode; style?: object }) {
  const c = useThemeColors();
  return <Enter order={order} style={[styles.tile, { backgroundColor: alpha(c.foreground, 0.05) }, style]}>{children}</Enter>;
}

const GOALS = [
  { name: "Emergency fund", target: "$12,000", saved: "$9,360", percent: 78 },
  { name: "Japan trip", target: "$4,500", saved: "$1,845", percent: 41 },
];

function SavingsGoals() {
  const c = useThemeColors();
  const muted = { color: c["muted-foreground"] };
  return (
    <Card style={styles.card}>
      <Title title="Savings goals" body="Two goals this year. You're ahead of plan on one of them." />
      {GOALS.map((g, i) => (
        <Tile key={g.name} order={i + 1}>
          <Text style={[styles.caption, muted]}>{g.name}</Text>
          <Text accessibilityLabel={g.target} style={[styles.figure, { color: c.foreground }]}>
            <Count>{g.target}</Count>
          </Text>
          <Progress value={g.percent} accessibilityLabel={g.name} />
          <View style={styles.between}>
            <Text style={[styles.body, muted]}>{g.percent}% saved</Text>
            <Text style={[styles.strong, { color: c.foreground }]}>{g.saved}</Text>
          </View>
        </Tile>
      ))}
    </Card>
  );
}

const HOLDINGS = [
  { name: "World index", detail: "320 shares", bars: [14, 17, 15, 28] },
  { name: "Green energy", detail: "85 shares", bars: [12, 16, 27, 19] },
  { name: "Short bonds", detail: "140 shares", bars: [18, 19, 22, 24] },
];

function Holdings() {
  const c = useThemeColors();
  const [open, setOpen] = useState(HOLDINGS);
  return (
    <Card style={styles.card}>
      <Title title="Dividends" body="What each fund paid over the last four quarters.">
        <IconButton size="sm" variant="secondary" accessibilityLabel="Show fewer" onPress={() => setOpen(open.length > 1 ? open.slice(0, -1) : HOLDINGS)}>
          <X size={16} color={c.foreground} />
        </IconButton>
      </Title>
      {open.map((h, i) => (
        <Tile key={h.name} order={i + 1} style={styles.between}>
          <View>
            <Text style={[styles.strong, { color: c.foreground }]}>{h.name}</Text>
            <Text style={[styles.body, { color: c["muted-foreground"] }]}>{h.detail}</Text>
          </View>
          <View style={styles.bars}>
            {h.bars.map((height, b) => (
              <Enter key={b} order={i + b} from={height} style={{ width: 18, height, borderRadius: 5, backgroundColor: alpha(c.foreground, b === 3 ? 0.6 : 0.35) }} />
            ))}
          </View>
        </Tile>
      ))}
    </Card>
  );
}

function SpendingLimit() {
  const c = useThemeColors();
  const [limit, setLimit] = useState(600);
  const [alerts, setAlerts] = useState(true);
  return (
    <Card style={styles.card}>
      <Title title="Spending limit" body="We'll tell you before you reach it." />
      <View style={styles.between}>
        <Text style={[styles.body, { color: c["muted-foreground"] }]}>Per month</Text>
        <Text style={[styles.strong, { color: c.foreground }]}>${limit}</Text>
      </View>
      <Slider value={limit} min={100} max={1000} step={50} onValueChange={setLimit} accessibilityLabel="Monthly limit" />
      <View style={styles.between}>
        <Text style={[styles.strong, { color: c.foreground }]}>Alerts</Text>
        <Switch value={alerts} onValueChange={setAlerts} accessibilityLabel="Alerts" />
      </View>
      <Button>Save limit</Button>
    </Card>
  );
}

function AccountAccess() {
  return (
    <Card style={styles.card}>
      <Title title="Account access" body="Change your email or password." />
      <Input label="Email" placeholder="ana@example.com" autoComplete="off" />
      <Input label="New password" placeholder="At least 12 characters" secureTextEntry autoComplete="off" />
      <Button leftIcon={(color) => <Lock size={16} color={color} />}>Update access</Button>
    </Card>
  );
}

function Transfers() {
  const c = useThemeColors();
  const rows = [
    { title: "Change transfer limit", subtitle: "How much you can send per day.", Icon: Gauge },
    { title: "Scheduled transfers", subtitle: "Send money at a later date.", Icon: CalendarClock },
    { title: "Repeat payments", subtitle: "Rent, subscriptions and more.", Icon: Repeat },
    { title: "Between accounts", subtitle: "Move money to your savings.", Icon: ArrowLeftRight },
  ];
  return (
    <Card style={styles.card}>
      <Title title="Transfers" />
      <View style={styles.rows}>
        {rows.map(({ title, subtitle, Icon }, i) => (
          <ListItem
            key={title}
            order={i + 1}
            title={title}
            subtitle={subtitle}
            leading={<Icon size={18} color={c.foreground} />}
            onPress={() => {}}
            style={{ borderRadius: themeStyle.radius.control, backgroundColor: alpha(c.foreground, 0.05) }}
          />
        ))}
      </View>
    </Card>
  );
}

function Composer() {
  const c = useThemeColors();
  return (
    <Card style={styles.card}>
      <Title title="New post" body="Share something with your followers." />
      <Input placeholder="What are you working on?" accessibilityLabel="Post" />
      <View style={styles.between}>
        <IconButton size="sm" variant="outline" accessibilityLabel="Add an attachment">
          <Plus size={16} color={c.foreground} />
        </IconButton>
        <IconButton size="sm" accessibilityLabel="Send">
          <ArrowUp size={16} color={c.background} />
        </IconButton>
      </View>
    </Card>
  );
}

const demo = (id: string, fixture = 0) => <ItemDemo id={id} fixture={fixture} />;

/** Most telling first: narrow screens show only the first columns. */
const COLUMNS: React.ReactNode[][] = [
  [demo("action-tile", 1), <SavingsGoals />, demo("date-picker", 2), demo("user-profile")],
  [<Holdings />, demo("order-summary"), demo("bottom-tab-bar", 1), demo("stat-progress-card")],
  [<SpendingLimit />, <AccountAccess />, demo("chat-bubble"), demo("notification-item")],
  [<Composer />, <Transfers />, demo("segmented-control"), demo("pricing-card")],
];

export default function Showcase() {
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const columns = width >= 1240 ? 4 : width >= 940 ? 3 : width >= 620 ? 2 : 1;

  useEffect(() => {
    // A frame is only see-through when its color scheme matches the page around it.
    document.documentElement.style.colorScheme = new URLSearchParams(window.location.search).get("scheme") ?? "";
    document.body.style.backgroundColor = "transparent";
  }, [c]);

  return (
    <SafeAreaProvider>
      <View style={styles.wall}>
        {COLUMNS.slice(0, columns).map((cards, column) => (
          <View key={column} style={styles.column}>
            {cards.map((card, i) => (
              <Enter key={i} order={column + i * 2}>
                <Boundary>{card}</Boundary>
              </Enter>
            ))}
          </View>
        ))}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  wall: { flex: 1, flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: 24, padding: 4, overflow: "hidden" },
  // The blocks are at most 360 wide.
  column: { flex: 1, minWidth: 0, maxWidth: 360, gap: 24 },
  card: { width: "100%", gap: 16 },
  title: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  fill: { flex: 1, gap: 4 },
  tile: { borderRadius: themeStyle.radius.control, padding: 16, gap: 8 },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 4 },
  rows: { gap: 10 },
  heading: { fontSize: ts(17), lineHeight: ts(24), fontWeight: "600" },
  body: { fontSize: ts(14), lineHeight: ts(20) },
  strong: { fontSize: ts(14), lineHeight: ts(20), fontWeight: "600" },
  caption: { fontSize: ts(13), lineHeight: ts(18), fontWeight: "500" },
  figure: { fontSize: ts(30), lineHeight: ts(36), fontWeight: "700" },
});

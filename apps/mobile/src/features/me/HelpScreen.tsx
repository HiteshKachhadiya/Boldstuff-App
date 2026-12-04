// Help & support (mockup "shelp", SUP-01): five questions that cover most support, WhatsApp and email
// (both set in admin), and Delete account at the bottom.
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Icon, Screen, SectionLabel, type IconName } from '../../components';
import { useSetting } from '../../data/config';
import { DeleteAccountSheet } from './DeleteAccountSheet';
import { BackBar, Group, Row } from './parts';

type Faq = { q: string; a: string[]; link?: { label: string; href: Href } };

const FAQ: Faq[] = [
  {
    q: 'Tap not working?',
    a: [
      "1. Turn on NFC in your phone's settings.",
      '2. Hold the top back of your phone on the tag on your bottle for a second.',
      '3. Thick or metal phone cases can block it. Try without the case.',
      '4. Android: let the app run in the background (battery settings for Hydration Care).',
    ],
  },
  {
    q: 'A sip did not count',
    a: [
      'Taps less than 45 seconds apart count once, so a double tap is never logged twice. You can also add a sip by hand from Home.',
    ],
  },
  {
    q: 'Water level looks wrong',
    a: [
      'The level is an estimate from your taps. Tap Refill when you fill up, or Still has water if you drank smaller sips.',
    ],
  },
  {
    q: 'How do I change my goal?',
    a: ['My goal shows how it is worked out. Move it up or down, or update your weight and activity in Profile.'],
    link: { label: 'My goal', href: '/me/goal' },
  },
  {
    q: 'Reminders are not coming',
    a: ['Check that notifications are on, and your quiet hours.'],
    link: { label: 'Reminder settings', href: '/reminders/settings' },
  },
];

export function HelpScreen() {
  const whatsapp = String(useSetting('support.whatsapp'));
  const email = String(useSetting('support.email'));
  const [open, setOpen] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  return (
    <View style={styles.flex}>
      <Screen>
        <BackBar title="Help & support" />

        <SectionLabel>Common questions</SectionLabel>
        <View style={styles.faqs}>
          {FAQ.map((f, i) => (
            <FaqItem key={f.q} faq={f} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </View>

        <SectionLabel>Talk to us</SectionLabel>
        <View style={styles.contact}>
          <Contact
            icon="chat"
            color="#25D366"
            title="WhatsApp"
            sub="Fastest reply"
            onPress={() => void Linking.openURL(`https://wa.me/91${whatsapp}`)}
          />
          <Contact
            icon="mail"
            color="#0A9CC7"
            title="Email"
            sub="Within a day"
            onPress={() => void Linking.openURL(`mailto:${email}?subject=${encodeURIComponent('Hydration Care help')}`)}
          />
        </View>

        <SectionLabel>Your account</SectionLabel>
        <Group>
          <Row
            icon="close"
            tint="red"
            red
            title="Delete account"
            sub="30 days to change your mind"
            onPress={() => setDeleting(true)}
            last
          />
        </Group>

        <AppText variant="small" color="ink3" align="center" style={styles.foot}>
          Version 0.1.0 · Made in India
        </AppText>
      </Screen>
      <DeleteAccountSheet open={deleting} onClose={() => setDeleting(false)} />
    </View>
  );
}

function FaqItem({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.faq}>
      <Pressable
        style={styles.faqQ}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <AppText variant="body" weight={800} style={styles.flex}>
          {faq.q}
        </AppText>
        <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}>
          <Icon name="chevron" size={16} color={theme.colors.ink3} />
        </View>
      </Pressable>
      {open ? (
        <View style={styles.faqA}>
          {faq.a.map((line) => (
            <AppText key={line} variant="small" color="ink2">
              {line}
            </AppText>
          ))}
          {faq.link ? (
            <Pressable onPress={() => router.push(faq.link!.href)} accessibilityRole="link">
              <AppText variant="small" weight={800} color="accentDeep">
                {`${faq.link.label} ›`}
              </AppText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Contact({
  icon,
  color,
  title,
  sub,
  onPress,
}: {
  icon: IconName;
  color: string;
  title: string;
  sub: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.contactBtn}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${sub}`}
    >
      <View style={[styles.contactIcon, { backgroundColor: color }]}>
        <Icon name={icon} size={18} color="#FFFFFF" />
      </View>
      <AppText variant="body" weight={800}>
        {title}
      </AppText>
      <AppText variant="small" color="ink3" numberOfLines={1}>
        {sub}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  faqs: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.group,
    borderWidth: 1,
    borderColor: theme.colors.line,
    overflow: 'hidden',
  },
  faq: { borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  faqQ: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 16 },
  faqA: { paddingHorizontal: 16, paddingBottom: 14, gap: 6 },
  contact: { flexDirection: 'row', gap: 10 },
  contactBtn: {
    flex: 1,
    padding: 14,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    gap: 4,
  },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  foot: { marginTop: 24 },
}));

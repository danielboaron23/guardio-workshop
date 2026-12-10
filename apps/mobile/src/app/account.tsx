// Account tab — one scrolling screen (design canvas "Account — mobile").
// Protection settings are desktop-only, so they are left out here.
import { subscription } from '@guardio/data';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/components/app-tabs';
import { Icon } from '@/components/icon';
import {
  BillingList,
  ConfirmSheet,
  EmailPreferences,
  FamilyList,
  HelpList,
  PlanCard,
  ProfileForm,
  Section,
  SecurityList,
} from '@/components/settings/account-sections';
import { textStyle, theme } from '@/constants/theme';

type Sheet = 'logout' | 'cancel' | null;

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<Sheet>(null);
  const close = () => setSheet(null);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + theme.spacing[3] }]}>
        <Icon name="logo" width={105} height={28} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + TAB_BAR_SPACE + theme.spacing[8] }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.title}>
          <Text accessibilityRole="header" style={textStyle('headline-md', 'textStrong')}>
            Account
          </Text>
          <Text style={textStyle('body-md', 'textSecondary')}>Your plan, billing, profile and emails.</Text>
        </View>

        <PlanCard onCancel={() => setSheet('cancel')} />
        <Section title="Billing">
          <BillingList />
        </Section>
        <Section title="Profile">
          <ProfileForm />
        </Section>
        <Section title="Sign-in and security">
          <SecurityList onLogout={() => setSheet('logout')} />
        </Section>
        <Section title="Emails from Guardio" description="Choose which emails we send you.">
          <EmailPreferences />
        </Section>
        <Section
          title={`Family members (${subscription.membersUsed} of ${subscription.membersMax})`}
          description="Everyone on your plan gets the same protection.">
          <FamilyList />
        </Section>
        <Section title="Get help">
          <HelpList />
        </Section>
      </ScrollView>

      <ConfirmSheet
        open={sheet === 'logout'}
        title="Log out of Guardio?"
        body="Protection turns off in this app until you log in again."
        confirmLabel="Log out"
        cancelLabel="Stay logged in"
        onConfirm={close}
        onClose={close}
      />
      <ConfirmSheet
        open={sheet === 'cancel'}
        title="Cancel your Family plan?"
        body={`You and your family stay protected until ${subscription.nextBilling}. After that, Guardio stops protecting everyone on the plan.`}
        confirmLabel="Keep my plan"
        cancelLabel="Cancel subscription"
        onConfirm={close}
        onClose={close}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.color.surface },
  header: {
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[3],
    backgroundColor: theme.color.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.accent,
  },
  content: { padding: theme.spacing[5], gap: theme.spacing[8] },
  title: { gap: theme.spacing[1], paddingHorizontal: theme.spacing[1] },
});

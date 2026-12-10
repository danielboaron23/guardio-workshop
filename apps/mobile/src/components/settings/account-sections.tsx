// Sections of the mobile Account screen (design canvas "Account — mobile").
// Protection settings are desktop-only, so they are not here.
import { account, emailPreferences, helpLinks, subscription } from '@guardio/data';
import { useState, type ReactNode } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import type { AssetKey } from '@/constants/assets';
import { font, textStyle, theme } from '@/constants/theme';

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text accessibilityRole="header" style={textStyle('title-lg', 'textStrong')}>
          {title}
        </Text>
        {description && <Text style={textStyle('body-md', 'textSecondary')}>{description}</Text>}
      </View>
      {children}
    </View>
  );
}

// ——— Plan ———

export function PlanCard({ onCancel }: { onCancel: () => void }) {
  const s = subscription;
  return (
    <View style={[styles.card, styles.cardPad, { gap: theme.spacing[4] }]}>
      <View style={styles.rowTop}>
        <View style={styles.flex}>
          <Text style={textStyle('body-md-medium', 'textSecondary')}>Your plan</Text>
          <Text accessibilityRole="header" style={textStyle('title-xl', 'textStrong')}>
            {s.plan}
          </Text>
        </View>
        <View style={[styles.pill, { backgroundColor: theme.color.successSubtle }]}>
          <Icon name="settingsCheck" size={12} />
          <Text style={textStyle('label-sm', 'successSubtleForeground')}>{s.status}</Text>
        </View>
      </View>

      <View>
        <Fact label="Members" value={`${s.membersUsed} of ${s.membersMax} · ${s.membersBody.toLowerCase()}`} />
        <Fact label="Renews on" value={`${s.nextBilling} · ${s.billingCycle.toLowerCase()}`} />
        <View style={[styles.fact, { gap: theme.spacing[2] }]}>
          <Text style={textStyle('body-md', 'textSecondary')}>Protections · 2 of 4 on</Text>
          {s.protections.map((p) => (
            <View key={p.id} style={styles.protectionRow}>
              <Text style={[textStyle('body-lg'), styles.flex]}>{p.label}</Text>
              <StatusPill on={p.on} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.warning}>
        <Text style={textStyle('title-sm', 'textStrong')}>Scam SMS and call protection are off</Text>
        <Text style={textStyle('body-md')}>Turn them on to protect your phone too.</Text>
        <View style={{ marginTop: theme.spacing[2] }}>
          <Button label="Set up now" variant="outline" size="sm" />
        </View>
      </View>

      <View style={{ gap: theme.spacing[2] }}>
        <Button label="Manage plan" />
        <Button label="Cancel subscription" variant="ghost" onPress={onCancel} />
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={textStyle('body-md', 'textSecondary')}>{label}</Text>
      <Text style={textStyle('body-lg-medium', 'textStrong')}>{value}</Text>
    </View>
  );
}

function StatusPill({ on }: { on: boolean }) {
  return (
    <View style={[styles.pill, { backgroundColor: on ? theme.color.successSubtle : theme.color.accent }]}>
      <Text style={textStyle('label-sm', on ? 'successSubtleForeground' : 'textSecondary')}>{on ? 'On' : 'Off'}</Text>
    </View>
  );
}

// ——— Lists of rows (billing, security, family, help) ———

export function RowList({ children }: { children: ReactNode }) {
  return <View style={{ gap: theme.spacing[3] }}>{children}</View>;
}

export function Row({
  title,
  body,
  icon,
  leading,
  action,
  onPress,
}: {
  title: string;
  body?: string;
  icon?: AssetKey;
  leading?: ReactNode;
  /** A trailing button; without one, a tappable row shows a chevron. */
  action?: ReactNode;
  onPress?: () => void;
}) {
  const content = (
    <>
      {icon && <Icon name={icon} size={24} />}
      {leading}
      <View style={[styles.flex, { gap: 2 }]}>
        <Text style={textStyle('title-md')}>{title}</Text>
        {body && <Text style={textStyle('body-md', 'textSecondary')}>{body}</Text>}
      </View>
      {action ?? (onPress && <Icon name="chevronRight" size={20} />)}
    </>
  );
  if (onPress && !action) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}>
        {content}
      </Pressable>
    );
  }
  return <View style={[styles.card, styles.row]}>{content}</View>;
}

export function BillingList() {
  const s = subscription;
  return (
    <RowList>
      <Row icon="settingsDollar" title="Next payment" body={`${s.nextBilling} · ${s.billingCycle.toLowerCase()}`} onPress={() => {}} />
      <Row icon="settingsVisa" title="Payment method" body={s.paymentMethod} onPress={() => {}} />
      <Row icon="settingsReceipt" title="Invoices" body={`${s.invoices} · ${s.invoicesLink.toLowerCase()}`} onPress={() => {}} />
    </RowList>
  );
}

export function SecurityList({ onLogout }: { onLogout: () => void }) {
  const [changing, setChanging] = useState(false);
  return (
    <RowList>
      <View style={[styles.card, changing && { gap: 0 }]}>
        <View style={styles.row}>
          <View style={[styles.flex, { gap: 2 }]}>
            <Text style={textStyle('title-md')}>Password</Text>
            <Text style={textStyle('body-md', 'textSecondary')}>Reset or update your password.</Text>
          </View>
          <Button
            label={changing ? 'Close' : 'Change'}
            variant="outline"
            size="sm"
            onPress={() => setChanging(!changing)}
            expanded={changing}
          />
        </View>
        {changing && (
          <View style={styles.passwordForm}>
            <Field label="Current password" secureTextEntry autoComplete="current-password" />
            <Field label="New password" secureTextEntry hint="Minimum 6 characters" autoComplete="new-password" />
            <Button label="Save password" variant="outline" />
          </View>
        )}
      </View>
      <Row
        title="Log out"
        body="Turns off protection in this app."
        action={<Button label="Log out" variant="destructive" size="sm" icon="settingsLogout" onPress={onLogout} />}
      />
    </RowList>
  );
}

export function FamilyList() {
  return (
    <RowList>
      {subscription.members.map((m) => (
        <Row
          key={m.id}
          title={m.name}
          body={m.role}
          leading={
            <View style={[styles.avatar, m.owner && { backgroundColor: theme.color.avatarBg }]}>
              <Text style={textStyle('body-md-medium', m.owner ? 'avatarText' : 'textPrimary')}>{m.initials}</Text>
            </View>
          }
          onPress={m.owner ? undefined : () => {}}
        />
      ))}
      <Button label="Add member" variant="outline" />
    </RowList>
  );
}

export function HelpList() {
  return (
    <RowList>
      {helpLinks.map((link) => (
        <Row key={link.id} title={link.title} body={link.body} onPress={() => {}} />
      ))}
    </RowList>
  );
}

// ——— Profile ———

const SAVED = { first: account.firstName, last: account.lastName, phone: `${account.phonePrefix} ${account.phone}` };

export function ProfileForm() {
  const [form, setForm] = useState(SAVED);
  const [saved, setSaved] = useState(false);
  const dirty = form.first !== SAVED.first || form.last !== SAVED.last || form.phone !== SAVED.phone;
  const firstError = form.first.trim() ? undefined : 'Enter your first name.';
  const lastError = form.last.trim() ? undefined : 'Enter your last name.';
  const set = (key: keyof typeof form) => (value: string) => {
    setForm({ ...form, [key]: value });
    setSaved(false);
  };
  return (
    <View style={[styles.card, styles.cardPad, { gap: theme.spacing[4] }]}>
      {saved && (
        <View accessibilityLiveRegion="polite" style={styles.saved}>
          <Icon name="settingsCheck" size={16} />
          <Text style={textStyle('body-md-medium', 'successSubtleForeground')}>Profile saved</Text>
        </View>
      )}
      <Field label="First name" required value={form.first} onChangeText={set('first')} error={firstError} autoComplete="given-name" />
      <Field label="Last name" required value={form.last} onChangeText={set('last')} error={lastError} autoComplete="family-name" />
      <Field label="Email" defaultValue={account.email} editable={false} hint="To change your email, contact support." />
      <Field label="Phone number" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" />
      <Button
        label="Save changes"
        variant="outline"
        disabled={!dirty || !!firstError || !!lastError}
        onPress={() => setSaved(true)}
      />
    </View>
  );
}

export function EmailPreferences() {
  const [state, setState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(emailPreferences.flatMap((g) => g.items.map((i) => [i.id, i.on]))),
  );
  return (
    <View style={{ gap: theme.spacing[5] }}>
      {emailPreferences.map((group) => (
        <View key={group.group} style={{ gap: theme.spacing[2] }}>
          <Text style={[textStyle('body-md-medium', 'textSecondary'), styles.groupLabel]}>{group.group}</Text>
          {group.items.map((item) => (
            <View key={item.id} style={[styles.card, styles.row, styles.rowTopAligned]}>
              <View style={[styles.flex, { gap: theme.spacing[1] }]}>
                <Text style={textStyle('body-lg')}>{item.title}</Text>
                <Text style={textStyle('body-md', 'textSecondary')}>{item.body}</Text>
              </View>
              <Switch
                value={state[item.id]}
                onValueChange={(on) => setState({ ...state, [item.id]: on })}
                trackColor={{ true: theme.color.info, false: theme.color.switchOff }}
                ios_backgroundColor={theme.color.switchOff}
                accessibilityLabel={item.title}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

// ——— Confirmation sheet ———

/** Bottom sheet for decisions people may regret: primary action on top, a calm way out below. */
export function ConfirmSheet({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, theme.spacing[4]) + theme.spacing[2] }]} accessibilityViewIsModal>
          <View style={styles.handle} />
          <Text accessibilityRole="header" style={[textStyle('headline-sm', 'textStrong'), styles.center]}>
            {title}
          </Text>
          <Text style={[textStyle('body-lg'), styles.center]}>{body}</Text>
          <View style={{ gap: theme.spacing[2], alignSelf: 'stretch' }}>
            <Button label={confirmLabel} onPress={onConfirm} />
            <Button label={cancelLabel} variant="ghost" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ——— Form controls ———

function Field({
  label,
  required,
  hint,
  error,
  editable = true,
  ...input
}: { label: string; required?: boolean; hint?: string; error?: string } & TextInputProps) {
  const help = error ?? hint;
  return (
    <View style={{ gap: theme.spacing[1.5] }}>
      <Text style={textStyle('body-md-medium')}>
        {label}
        {required && <Text style={[font(500), { color: theme.color.destructive }]}> *</Text>}
      </Text>
      <TextInput
        {...input}
        editable={editable}
        accessibilityLabel={label}
        accessibilityHint={help}
        style={[
          styles.input,
          font(400),
          !editable && styles.inputDisabled,
          error ? { borderColor: theme.color.destructive } : null,
        ]}
        placeholderTextColor={theme.color.textSecondary}
      />
      {help && <Text style={textStyle('body-sm', error ? 'destructive' : 'textSecondary')}>{help}</Text>}
    </View>
  );
}

export function Button({
  label,
  variant = 'primary',
  size = 'lg',
  icon,
  disabled,
  expanded,
  onPress,
}: {
  label: string;
  variant?: 'primary' | 'outline' | 'destructive' | 'ghost';
  /** `lg` is full width (stacked actions); `sm` hugs its label (inline actions). */
  size?: 'lg' | 'sm';
  icon?: AssetKey;
  disabled?: boolean;
  expanded?: boolean;
  onPress?: () => void;
}) {
  const color = { primary: 'primaryForeground', outline: 'textPrimary', destructive: 'destructive', ghost: 'textPrimary' } as const;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled, expanded }}
      style={({ pressed }) => [
        styles.button,
        size === 'sm' ? styles.buttonSm : styles.buttonLg,
        variant === 'primary' && { backgroundColor: theme.color.primary },
        (variant === 'outline' || variant === 'destructive') && styles.buttonOutline,
        variant === 'destructive' && { borderColor: theme.color.destructive },
        (disabled || pressed) && { opacity: 0.5 },
      ]}>
      {icon && <Icon name={icon} size={16} />}
      <Text style={textStyle(size === 'sm' ? 'body-md-medium' : 'body-lg-medium', color[variant])}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  section: { gap: theme.spacing[3] },
  sectionHead: { gap: theme.spacing[1], paddingHorizontal: theme.spacing[1] },
  groupLabel: { paddingHorizontal: theme.spacing[1] },
  card: {
    backgroundColor: theme.color.background,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.color.border,
  },
  cardPad: { padding: theme.spacing[5] },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing[3], padding: theme.spacing[4] },
  rowTopAligned: { alignItems: 'flex-start' },
  pressed: { backgroundColor: theme.color.surface },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    borderRadius: theme.radius.full,
  },
  fact: { gap: 2, paddingVertical: theme.spacing[3], borderTopWidth: 1, borderTopColor: theme.color.border },
  protectionRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing[3], minHeight: 32 },
  warning: {
    gap: theme.spacing[1],
    padding: theme.spacing[4],
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: `${theme.color.warning}66`,
    backgroundColor: `${theme.color.warning}1A`,
  },
  saved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    padding: theme.spacing[3],
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.successSubtle,
  },
  passwordForm: {
    gap: theme.spacing[4],
    marginHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[4],
    borderTopWidth: 1,
    borderTopColor: theme.color.border,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.accent,
  },
  input: {
    height: 44,
    paddingHorizontal: theme.spacing[3],
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: theme.color.background,
    fontSize: theme.text['body-lg'].size,
    color: theme.color.textPrimary,
  },
  inputDisabled: { backgroundColor: theme.color.accent, color: theme.color.textSecondary },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing[2],
    borderRadius: theme.radius.sm,
  },
  buttonLg: { height: 48, alignSelf: 'stretch' },
  buttonSm: { height: 36, paddingHorizontal: theme.spacing[4], alignSelf: 'flex-start' },
  buttonOutline: { borderWidth: 1, borderColor: theme.color.border, backgroundColor: theme.color.background },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: theme.color.textStrong, opacity: 0.6 },
  sheet: {
    alignItems: 'center',
    gap: theme.spacing[4],
    paddingTop: theme.spacing[3],
    paddingHorizontal: theme.spacing[6],
    borderTopLeftRadius: theme.radius['2xl'],
    borderTopRightRadius: theme.radius['2xl'],
    backgroundColor: theme.color.background,
  },
  handle: { width: 44, height: 6, borderRadius: theme.radius.full, backgroundColor: theme.color.border },
});

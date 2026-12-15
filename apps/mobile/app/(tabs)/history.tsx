import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Eye, Globe, LogOut, ShieldCheck, Volume2 } from 'lucide-react-native';
import { INDIAN_LANGUAGES, POPULAR_INDIAN_LANGUAGES } from '@resqlink/shared/i18n/languages';
import type { NetworkTier } from '@resqlink/shared/types';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';
import { MONO_FONT, RADIUS, SPACE } from '../../src/theme/tokens';

export default function HistoryAndSettingsScreen() {
  const router = useRouter();
  const {
    palette,
    authUser,
    alertHistory,
    language,
    setLanguage,
    assistiveHighContrast,
    toggleHighContrast,
    voiceGuidanceEnabled,
    toggleVoiceGuidance,
    networkTier,
    setManualNetworkTier,
    logout,
  } = useResqLinkMobile();

  const quickLanguages = INDIAN_LANGUAGES.filter((l) => POPULAR_INDIAN_LANGUAGES.includes(l.code));

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View>
          <Text style={[styles.pageTitle, { color: palette.textPrimary }]}>History & settings</Text>
          <Text style={[styles.pageSub, { color: palette.textMuted }]}>
            Signed in as {authUser?.displayName || 'Citizen'}
          </Text>
        </View>

        {/* Accessibility & voice settings */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Accessibility</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLabelWrap}>
              <Eye size={16} strokeWidth={1.75} color={palette.textSecondary} />
              <View style={styles.settingTextCol}>
                <Text style={[styles.settingTitle, { color: palette.textPrimary }]}>High-contrast mode</Text>
                <Text style={[styles.settingSub, { color: palette.textMuted }]}>
                  Black background with high-visibility yellow ink
                </Text>
              </View>
            </View>
            <Switch value={assistiveHighContrast} onValueChange={toggleHighContrast} />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLabelWrap}>
              <Volume2 size={16} strokeWidth={1.75} color={palette.textSecondary} />
              <View style={styles.settingTextCol}>
                <Text style={[styles.settingTitle, { color: palette.textPrimary }]}>Voice guidance</Text>
                <Text style={[styles.settingSub, { color: palette.textMuted }]}>
                  Speak dispatch confirmation in your language
                </Text>
              </View>
            </View>
            <Switch value={voiceGuidanceEnabled} onValueChange={toggleVoiceGuidance} />
          </View>
        </View>

        {/* Language selector */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sectionHeader}>
            <Globe size={16} strokeWidth={1.75} color={palette.textSecondary} />
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Language</Text>
          </View>
          <View style={styles.chipWrap}>
            {quickLanguages.map((lang) => {
              const selected = lang.code === language;
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => setLanguage(lang.code)}
                  style={[
                    styles.langChip,
                    {
                      backgroundColor: selected ? palette.inkDark : palette.surfaceAlt,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.langChipText,
                      { color: selected ? palette.surface : palette.textPrimary },
                    ]}
                  >
                    {lang.nativeName}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Network simulation override */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Connectivity test mode</Text>
          <View style={styles.chipWrap}>
            {(
              [
                { label: 'Auto (NetInfo)', value: null },
                { label: '5G', value: '5G_HIGH_SPEED' },
                { label: '3G', value: '3G_SPOTTY' },
                { label: '2G SMS', value: '2G_SMS_FALLBACK' },
              ] as { label: string; value: NetworkTier | null }[]
            ).map((item) => {
              const active = item.value === networkTier && item.value !== null;
              return (
                <Pressable
                  key={item.label}
                  onPress={() => setManualNetworkTier(item.value)}
                  style={[
                    styles.langChip,
                    {
                      backgroundColor: active ? palette.accentSoft : palette.surfaceAlt,
                      borderColor: active ? palette.accent : palette.border,
                    },
                  ]}
                >
                  <Text style={[styles.langChipText, { color: active ? palette.accent : palette.textPrimary }]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Recent emergency history */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sectionHeader}>
            <Clock size={16} strokeWidth={1.75} color={palette.textSecondary} />
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Recent alerts</Text>
          </View>
          {alertHistory.length === 0 ? (
            <Text style={[styles.emptyText, { color: palette.textMuted }]}>
              No past emergency requests recorded on this account.
            </Text>
          ) : (
            alertHistory.slice(0, 10).map((item) => (
              <View
                key={item.id}
                style={[styles.historyRow, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <View style={styles.historyBody}>
                  <Text style={[styles.historyTitle, { color: palette.textPrimary }]}>
                    #{item.shortCode} · {item.category.replace(/_/g, ' ')}
                  </Text>
                  <Text style={[styles.historyMeta, { color: palette.textMuted }]}>
                    {item.equityMetadata?.wardName || 'Bengaluru'} · {item.status}
                  </Text>
                </View>
                <Text style={[styles.historyTime, { color: palette.textMuted }]}>
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* DPDP Privacy */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sectionHeader}>
            <ShieldCheck size={16} strokeWidth={1.75} color={palette.ready} />
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>DPDP Act 2023 notice</Text>
          </View>
          <Text style={[styles.dpdpText, { color: palette.textSecondary }]}>
            Location and ABHA medical fields are transmitted only when you initiate an SOS dispatch and logged in the SHA-256 governance ledger.
          </Text>
        </View>

        <Pressable
          onPress={() => void handleLogout()}
          style={[styles.logoutBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}
        >
          <LogOut size={16} strokeWidth={1.75} color={palette.accent} />
          <Text style={[styles.logoutText, { color: palette.accent }]}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: SPACE[4], gap: SPACE[4], paddingBottom: SPACE[8] },
  pageTitle: { fontSize: 20, fontWeight: '600' },
  pageSub: { fontSize: 12, marginTop: 2 },
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[4],
    gap: SPACE[3],
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACE[2] },
  sectionTitle: { fontSize: 15, fontWeight: '600' },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[3],
  },
  settingLabelWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACE[3] },
  settingTextCol: { flex: 1, gap: 2 },
  settingTitle: { fontSize: 14, fontWeight: '500' },
  settingSub: { fontSize: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE[2] },
  langChip: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  langChipText: { fontSize: 13, fontWeight: '500' },
  emptyText: { fontSize: 13 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
    gap: SPACE[2],
  },
  historyBody: { flex: 1, gap: 2 },
  historyTitle: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  historyMeta: { fontSize: 12 },
  historyTime: { fontFamily: MONO_FONT, fontSize: 11, fontVariant: ['tabular-nums'] },
  dpdpText: { fontSize: 13, lineHeight: 19 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[2],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[4],
  },
  logoutText: { fontSize: 14, fontWeight: '600' },
});

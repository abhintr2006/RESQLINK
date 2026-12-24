import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Clock, Eye, Globe, LogOut, Search, ShieldCheck, Volume2 } from 'lucide-react-native';
import {
  INDIAN_LANGUAGES,
  LOW_RESOURCE_REVIEW_LANGUAGES,
  isRtlLanguage,
} from '@resqlink/shared/i18n/languages';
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
    isRtl,
    setLanguage,
    t,
    assistiveHighContrast,
    toggleHighContrast,
    voiceGuidanceEnabled,
    toggleVoiceGuidance,
    networkTier,
    setManualNetworkTier,
    logout,
  } = useResqLinkMobile();

  const [languageQuery, setLanguageQuery] = useState('');

  const filteredLanguages = useMemo(() => {
    const q = languageQuery.trim().toLowerCase();
    if (!q) return INDIAN_LANGUAGES;
    return INDIAN_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q) ||
        lang.region.toLowerCase().includes(q)
    );
  }, [languageQuery]);

  const rowDir = isRtl ? 'row-reverse' : 'row';
  const textDirStyle = useMemo(
    () => ({
      textAlign: (isRtl ? 'right' : 'left') as 'right' | 'left',
      writingDirection: (isRtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
    }),
    [isRtl]
  );

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View>
          <Text style={[styles.pageTitle, textDirStyle, { color: palette.textPrimary }]}>
            {t('mobile.history_settings', 'History & settings')}
          </Text>
          <Text style={[styles.pageSub, textDirStyle, { color: palette.textMuted }]}>
            {t('mobile.signed_in_as', 'Signed in as')} {authUser?.displayName || t('patient.active_citizen', 'Citizen')}
          </Text>
        </View>

        {/* Accessibility & voice settings */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
            {t('mobile.accessibility', 'Accessibility')}
          </Text>

          <View style={[styles.settingRow, { flexDirection: rowDir }]}>
            <View style={[styles.settingLabelWrap, { flexDirection: rowDir }]}>
              <Eye size={16} strokeWidth={1.75} color={palette.textSecondary} />
              <View style={styles.settingTextCol}>
                <Text style={[styles.settingTitle, textDirStyle, { color: palette.textPrimary }]}>
                  {t('sim.high_contrast', 'High-contrast mode')}
                </Text>
                <Text style={[styles.settingSub, textDirStyle, { color: palette.textMuted }]}>
                  {t('mobile.high_contrast_sub', 'Black background with high-visibility yellow ink')}
                </Text>
              </View>
            </View>
            <Switch value={assistiveHighContrast} onValueChange={toggleHighContrast} />
          </View>

          <View style={[styles.settingRow, { flexDirection: rowDir }]}>
            <View style={[styles.settingLabelWrap, { flexDirection: rowDir }]}>
              <Volume2 size={16} strokeWidth={1.75} color={palette.textSecondary} />
              <View style={styles.settingTextCol}>
                <Text style={[styles.settingTitle, textDirStyle, { color: palette.textPrimary }]}>
                  {t('sim.voice_guidance', 'Voice guidance')}
                </Text>
                <Text style={[styles.settingSub, textDirStyle, { color: palette.textMuted }]}>
                  {t('mobile.voice_guidance_sub', 'Speak dispatch confirmation in your language')}
                </Text>
              </View>
            </View>
            <Switch value={voiceGuidanceEnabled} onValueChange={toggleVoiceGuidance} />
          </View>
        </View>

        {/* Searchable 23-language selector */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={[styles.languageHeaderRow, { flexDirection: rowDir }]}>
            <View style={[styles.sectionHeader, { flexDirection: rowDir }]}>
              <Globe size={16} strokeWidth={1.75} color={palette.textSecondary} />
              <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
                {t('mobile.language_section', 'Language')}
              </Text>
            </View>
            <Text style={[styles.countBadge, { color: palette.textMuted }]}>
              {t('mobile.all_languages_badge', '22 scheduled languages + English')}
            </Text>
          </View>

          <View
            style={[
              styles.searchWrap,
              {
                flexDirection: rowDir,
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.border,
              },
            ]}
          >
            <Search size={16} strokeWidth={1.75} color={palette.textMuted} />
            <TextInput
              value={languageQuery}
              onChangeText={setLanguageQuery}
              placeholder={t('nav.search_language', 'Search language...')}
              placeholderTextColor={palette.textMuted}
              style={[styles.searchInput, textDirStyle, { color: palette.textPrimary }]}
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          <View style={styles.languageList}>
            {filteredLanguages.map((lang) => {
              const selected = lang.code === language;
              const langRtl = isRtlLanguage(lang.code);
              const needsReview = LOW_RESOURCE_REVIEW_LANGUAGES.includes(lang.code);
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => setLanguage(lang.code)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={[
                    styles.langRow,
                    {
                      flexDirection: rowDir,
                      backgroundColor: selected ? palette.inkDark : palette.surfaceAlt,
                      borderColor: selected ? palette.inkDark : palette.border,
                    },
                  ]}
                >
                  <View style={styles.langInfoCol}>
                    <Text
                      style={[
                        styles.langNative,
                        {
                          color: selected ? palette.surface : palette.textPrimary,
                          textAlign: isRtl ? 'right' : 'left',
                        },
                      ]}
                    >
                      {lang.nativeName}
                    </Text>
                    <Text
                      style={[
                        styles.langMeta,
                        {
                          color: selected ? palette.surface : palette.textMuted,
                          textAlign: isRtl ? 'right' : 'left',
                          opacity: selected ? 0.8 : 1,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {lang.name} · {lang.region}
                    </Text>
                  </View>

                  <View style={[styles.langBadges, { flexDirection: rowDir }]}>
                    {langRtl && (
                      <View
                        style={[
                          styles.tagPill,
                          {
                            borderColor: selected ? palette.surface : palette.border,
                            backgroundColor: 'transparent',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagText,
                            { color: selected ? palette.surface : palette.textSecondary },
                          ]}
                        >
                          RTL
                        </Text>
                      </View>
                    )}
                    {needsReview && (
                      <View
                        style={[
                          styles.tagPill,
                          {
                            borderColor: selected ? palette.surface : palette.border,
                            backgroundColor: 'transparent',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagText,
                            { color: selected ? palette.surface : palette.textMuted },
                          ]}
                        >
                          Draft
                        </Text>
                      </View>
                    )}
                    {selected && <Check size={16} strokeWidth={1.75} color={palette.surface} />}
                  </View>
                </Pressable>
              );
            })}
            {filteredLanguages.length === 0 && (
              <Text style={[styles.emptyText, textDirStyle, { color: palette.textMuted }]}>
                No matching language for "{languageQuery}".
              </Text>
            )}
          </View>
        </View>

        {/* Network simulation override */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
            {t('mobile.connectivity_test', 'Connectivity test mode')}
          </Text>
          <View style={[styles.chipWrap, { flexDirection: rowDir }]}>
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
          <View style={[styles.sectionHeader, { flexDirection: rowDir }]}>
            <Clock size={16} strokeWidth={1.75} color={palette.textSecondary} />
            <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
              {t('mobile.recent_alerts', 'Recent alerts')}
            </Text>
          </View>
          {alertHistory.length === 0 ? (
            <Text style={[styles.emptyText, textDirStyle, { color: palette.textMuted }]}>
              {t('mobile.no_recent_alerts', 'No past emergency requests recorded on this account.')}
            </Text>
          ) : (
            alertHistory.slice(0, 10).map((item) => (
              <View
                key={item.id}
                style={[
                  styles.historyRow,
                  {
                    flexDirection: rowDir,
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View style={styles.historyBody}>
                  <Text style={[styles.historyTitle, textDirStyle, { color: palette.textPrimary }]}>
                    #{item.shortCode} · {item.category.replace(/_/g, ' ')}
                  </Text>
                  <Text style={[styles.historyMeta, textDirStyle, { color: palette.textMuted }]}>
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
          <View style={[styles.sectionHeader, { flexDirection: rowDir }]}>
            <ShieldCheck size={16} strokeWidth={1.75} color={palette.ready} />
            <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
              {t('dpdp.title', 'DPDP Act 2023 notice')}
            </Text>
          </View>
          <Text style={[styles.dpdpText, textDirStyle, { color: palette.textSecondary }]}>
            {t(
              'dpdp.item1_desc',
              'Only real-time GPS coordinates and chosen emergency type are processed. Zero background telemetry or contact harvesting.'
            )}
          </Text>
        </View>

        <Pressable
          onPress={() => void handleLogout()}
          style={[
            styles.logoutBtn,
            {
              flexDirection: rowDir,
              borderColor: palette.border,
              backgroundColor: palette.surface,
            },
          ]}
        >
          <LogOut size={16} strokeWidth={1.75} color={palette.accent} />
          <Text style={[styles.logoutText, { color: palette.accent }]}>
            {t('mobile.sign_out', 'Sign out')}
          </Text>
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
  languageHeaderRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[2],
    flexWrap: 'wrap',
  },
  sectionHeader: { alignItems: 'center', gap: SPACE[2] },
  sectionTitle: { fontSize: 15, fontWeight: '600' },
  countBadge: { fontFamily: MONO_FONT, fontSize: 11, fontVariant: ['tabular-nums'] },
  searchWrap: {
    alignItems: 'center',
    gap: SPACE[2],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  languageList: { gap: SPACE[2] },
  langRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[3],
    borderWidth: 1,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2] + 2,
  },
  langInfoCol: { flex: 1, gap: 2 },
  langNative: { fontSize: 14, fontWeight: '600' },
  langMeta: { fontSize: 12 },
  langBadges: { alignItems: 'center', gap: SPACE[2] },
  tagPill: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[2],
    paddingVertical: 2,
  },
  tagText: { fontFamily: MONO_FONT, fontSize: 10, fontWeight: '500' },
  settingRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[3],
  },
  settingLabelWrap: { flex: 1, alignItems: 'center', gap: SPACE[3] },
  settingTextCol: { flex: 1, gap: 2 },
  settingTitle: { fontSize: 14, fontWeight: '500' },
  settingSub: { fontSize: 12 },
  chipWrap: { flexWrap: 'wrap', gap: SPACE[2] },
  langChip: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  langChipText: { fontSize: 13, fontWeight: '500' },
  emptyText: { fontSize: 13 },
  historyRow: {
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[2],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[4],
  },
  logoutText: { fontSize: 14, fontWeight: '600' },
});

import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldAlert, Server } from 'lucide-react-native';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';
import { getMobileApiBaseUrl, setRuntimeApiBaseUrl } from '../../src/services/api';
import { MONO_FONT, RADIUS, SPACE } from '../../src/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const { login, palette } = useResqLinkMobile();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [serverUrl, setServerUrl] = useState(getMobileApiBaseUrl());
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setError('Enter your username and password');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      setRuntimeApiBaseUrl(serverUrl);
      await login(username.trim(), password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoPatient = () => {
    setUsername('patient');
    setPassword('patient123');
    setError(null);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.brandBlock}>
            <View style={[styles.markBox, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}>
              <ShieldAlert size={20} strokeWidth={1.75} color={palette.accent} />
            </View>
            <Text style={[styles.wordmark, { color: palette.textPrimary }]}>RESQLINK</Text>
            <Text style={[styles.tagline, { color: palette.textMuted }]}>
              Citizen emergency lifeline · Bengaluru 108 dispatch
            </Text>
          </View>

          <View style={[styles.panel, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.heading, { color: palette.textPrimary }]}>Sign in</Text>

            {error && (
              <View style={[styles.errorBanner, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}>
                <Text style={[styles.errorText, { color: palette.accent }]}>{error}</Text>
              </View>
            )}

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>Username</Text>
              <TextInput
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="patient"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Enter password"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>

            <Pressable
              onPress={handleLogin}
              disabled={submitting}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: palette.accent, opacity: pressed || submitting ? 0.85 : 1 },
              ]}
            >
              {submitting ? (
                <ActivityIndicator color={palette.accentText} />
              ) : (
                <Text style={[styles.primaryBtnText, { color: palette.accentText }]}>Sign in to Citizen Lifeline</Text>
              )}
            </Pressable>

            <Pressable
              onPress={fillDemoPatient}
              style={[styles.secondaryBtn, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
            >
              <Text style={[styles.secondaryBtnText, { color: palette.textSecondary }]}>
                Use demo citizen credentials (patient)
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setShowServerConfig((v) => !v)}
            style={styles.serverToggle}
          >
            <Server size={14} strokeWidth={1.75} color={palette.textMuted} />
            <Text style={[styles.serverToggleText, { color: palette.textMuted }]}>
              {showServerConfig ? 'Hide backend endpoint' : 'Configure backend URL'}
            </Text>
          </Pressable>

          {showServerConfig && (
            <View style={[styles.serverCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>FastAPI base URL</Text>
              <TextInput
                value={serverUrl}
                onChangeText={setServerUrl}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    fontFamily: MONO_FONT,
                    fontSize: 12,
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
              <Text style={[styles.helperText, { color: palette.textMuted }]}>
                Standalone builds default to the hosted RESQLINK backend. Override only for local development (10.0.2.2 on emulator or PC LAN IP).
              </Text>
            </View>
          )}

          <View style={styles.footerLinkRow}>
            <Text style={[styles.footerText, { color: palette.textMuted }]}>New citizen account? </Text>
            <Link href="/(auth)/signup" style={[styles.linkText, { color: palette.accent }]}>
              Create account
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    padding: SPACE[6],
    justifyContent: 'center',
    gap: SPACE[5],
  },
  brandBlock: {
    gap: SPACE[2],
  },
  markBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 13,
  },
  panel: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[5],
    gap: SPACE[4],
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    padding: SPACE[3],
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },
  field: {
    gap: SPACE[2],
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[3],
    fontSize: 15,
  },
  primaryBtn: {
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[3],
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '500',
  },
  serverToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[2],
  },
  serverToggleText: {
    fontSize: 12,
    fontWeight: '500',
  },
  serverCard: {
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[4],
    gap: SPACE[2],
  },
  helperText: {
    fontSize: 12,
    lineHeight: 17,
  },
  footerLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  footerText: {
    fontSize: 13,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

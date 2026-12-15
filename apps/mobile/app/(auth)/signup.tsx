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
import { ShieldAlert } from 'lucide-react-native';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';
import { RADIUS, SPACE } from '../../src/theme/tokens';

export default function SignupScreen() {
  const router = useRouter();
  const { signup, palette } = useResqLinkMobile();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async () => {
    if (!displayName.trim() || !username.trim() || password.length < 6) {
      setError('Enter your name, username (3+ chars), and password (6+ chars)');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signup({
        displayName: displayName.trim(),
        username: username.trim(),
        password,
      });
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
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
            <Text style={[styles.wordmark, { color: palette.textPrimary }]}>Create citizen account</Text>
            <Text style={[styles.tagline, { color: palette.textMuted }]}>
              Protected under DPDP Act 2023 data minimization
            </Text>
          </View>

          <View style={[styles.panel, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {error && (
              <View style={[styles.errorBanner, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}>
                <Text style={[styles.errorText, { color: palette.accent }]}>{error}</Text>
              </View>
            )}

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>Full name</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Ananya Sharma"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  { backgroundColor: palette.surfaceAlt, borderColor: palette.border, color: palette.textPrimary },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>Username</Text>
              <TextInput
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="ananya_blr"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  { backgroundColor: palette.surfaceAlt, borderColor: palette.border, color: palette.textPrimary },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Minimum 6 characters"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  { backgroundColor: palette.surfaceAlt, borderColor: palette.border, color: palette.textPrimary },
                ]}
              />
            </View>

            <Pressable
              onPress={handleSignup}
              disabled={submitting}
              style={[styles.primaryBtn, { backgroundColor: palette.accent }]}
            >
              {submitting ? (
                <ActivityIndicator color={palette.accentText} />
              ) : (
                <Text style={[styles.primaryBtnText, { color: palette.accentText }]}>Create account</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.footerLinkRow}>
            <Text style={[styles.footerText, { color: palette.textMuted }]}>Already registered? </Text>
            <Link href="/(auth)/login" style={[styles.linkText, { color: palette.accent }]}>
              Sign in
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
  brandBlock: { gap: SPACE[2] },
  markBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: { fontSize: 22, fontWeight: '600' },
  tagline: { fontSize: 13 },
  panel: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[5],
    gap: SPACE[4],
  },
  errorBanner: { borderWidth: 1, borderRadius: RADIUS.control, padding: SPACE[3] },
  errorText: { fontSize: 13, fontWeight: '500' },
  field: { gap: SPACE[2] },
  label: { fontSize: 13, fontWeight: '500' },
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
  primaryBtnText: { fontSize: 15, fontWeight: '600' },
  footerLinkRow: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { fontSize: 13 },
  linkText: { fontSize: 13, fontWeight: '600' },
});

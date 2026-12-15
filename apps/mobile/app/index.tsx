import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useResqLinkMobile } from '../src/context/ResqLinkMobileContext';

export default function EntryScreen() {
  const { authLoading, isAuthenticated, palette } = useResqLinkMobile();

  if (authLoading) {
    return (
      <View style={[styles.center, { backgroundColor: palette.bg }]}>
        <ActivityIndicator size="large" color={palette.accent} />
        <Text style={[styles.label, { color: palette.textMuted }]}>Loading RESQLINK</Text>
      </View>
    );
  }

  return <Redirect href={isAuthenticated ? '/(tabs)' : '/(auth)/login'} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
});

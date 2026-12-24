import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { AlertOctagon, Building2, Clock, CreditCard } from 'lucide-react-native';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';

export default function CitizenTabsLayout() {
  const { isAuthenticated, authLoading, isRtl, palette, t } = useResqLinkMobile();

  if (!authLoading && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          writingDirection: isRtl ? 'rtl' : 'ltr',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('patient.tab_sos', 'SOS'),
          tabBarIcon: ({ color }) => <AlertOctagon size={18} strokeWidth={1.75} color={color} />,
        }}
      />
      <Tabs.Screen
        name="health-card"
        options={{
          title: t('patient.tab_health_card', 'Health card'),
          tabBarIcon: ({ color }) => <CreditCard size={18} strokeWidth={1.75} color={color} />,
        }}
      />
      <Tabs.Screen
        name="hospitals"
        options={{
          title: t('patient.tab_hospitals', 'Hospitals'),
          tabBarIcon: ({ color }) => <Building2 size={18} strokeWidth={1.75} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t('patient.tab_history', 'History'),
          tabBarIcon: ({ color }) => <Clock size={18} strokeWidth={1.75} color={color} />,
        }}
      />
    </Tabs>
  );
}

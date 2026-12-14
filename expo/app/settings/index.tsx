import { Text, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Bell, Lock, HelpCircle, LogOut, Shield, CreditCard, Palette, Download, FileText, MessageCircle, User } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import { useProduct } from '@/contexts/ProductContext';
import React from "react";
import { EM } from '@/components/emerald';
import { Chevron, Eyebrow, GlassRows, IconTile, Page, PageHeader, Row } from '@/components/emeraldChrome';

export default function SettingsScreen() {
  const router = useRouter();
  const { reset } = useApp();
  const { resetProduct } = useProduct();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            reset();
            resetProduct();
            router.replace('/' as any);
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your data and applications. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => {
            reset();
            resetProduct();
            router.replace('/' as any);
          },
        },
      ]
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Page>
        <PageHeader title="Settings" onBack={() => router.back()} />
        <Eyebrow>Profile</Eyebrow>
        <GlassRows style={{ marginTop: 8 }}>
          <Row first icon={<IconTile><User color={EM.glow} size={18} /></IconTile>} title="Profile Information" subtitle="Name, contact, address" trailing={<Chevron />} onPress={() => router.push('/settings/profile' as never)} />
        </GlassRows>
        <Eyebrow>Security</Eyebrow>
        <GlassRows style={{ marginTop: 8 }}>
          <Row first icon={<IconTile><Lock color={EM.glow} size={18} /></IconTile>} title="Security & Privacy" subtitle="Password, Face ID, sessions" trailing={<Chevron />} onPress={() => router.push('/settings/security' as never)} />
          <Row icon={<IconTile><Shield color={EM.glow} size={18} /></IconTile>} title="Connected Accounts" subtitle="Bank, bureau, payment methods" trailing={<Chevron />} onPress={() => router.push('/settings/accounts' as never)} />
        </GlassRows>
        <Eyebrow>Preferences</Eyebrow>
        <GlassRows style={{ marginTop: 8 }}>
          <Row first icon={<IconTile><Bell color={EM.glow} size={18} /></IconTile>} title="Notifications" subtitle="Push, email, SMS" trailing={<Chevron />} onPress={() => router.push('/settings/notifications' as never)} />
          <Row icon={<IconTile><Palette color={EM.glow} size={18} /></IconTile>} title="App Preferences" subtitle="Text size and display" trailing={<Chevron />} onPress={() => router.push('/settings/preferences' as never)} />
          <Row icon={<IconTile><Download color={EM.glow} size={18} /></IconTile>} title="Data & Storage" subtitle="Export, backup, cache" trailing={<Chevron />} onPress={() => router.push('/settings/data' as never)} />
        </GlassRows>
        <Eyebrow>Legal & support</Eyebrow>
        <GlassRows style={{ marginTop: 8 }}>
          <Row first icon={<IconTile><FileText color={EM.glow} size={18} /></IconTile>} title="Regulatory Disclosures" trailing={<Chevron />} onPress={() => router.push('/legal-compliance' as never)} />
          <Row icon={<IconTile><Shield color={EM.glow} size={18} /></IconTile>} title="Consumer Rights" trailing={<Chevron />} onPress={() => router.push('/consumer-rights' as never)} />
          <Row icon={<IconTile><HelpCircle color={EM.glow} size={18} /></IconTile>} title="Help & Support" trailing={<Chevron />} onPress={() => router.push('/settings/help' as never)} />
          <Row icon={<IconTile><MessageCircle color={EM.glow} size={18} /></IconTile>} title="Contact Us" trailing={<Chevron />} onPress={() => router.push('/settings/contact' as never)} />
          <Row icon={<IconTile><CreditCard color={EM.glow} size={18} /></IconTile>} title="Plans" trailing={<Chevron />} onPress={() => router.push('/subscription' as never)} />
          <Row icon={<IconTile><FileText color={EM.glow} size={18} /></IconTile>} title="Terms & Policies" trailing={<Chevron />} onPress={() => router.push('/settings/terms' as never)} />
        </GlassRows>
        <GlassRows style={{ marginTop: 12 }}>
          <Row first icon={<IconTile><LogOut color="#FF5C6C" size={18} /></IconTile>} title="Logout" onPress={handleLogout} />
          <Row title="Clear all data" subtitle="Deletes on-device profile and applications" onPress={handleClearData} />
        </GlassRows>
        <Text style={{ color: EM.faint, textAlign: 'center', marginTop: 16, fontSize: 12 }}>Loan Agent</Text>
      </Page>
    </>
  );
}

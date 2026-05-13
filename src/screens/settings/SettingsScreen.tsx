import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert
} from 'react-native';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { clearAllData } from '../../services/storage/asyncStorageHelpers';

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout }
    ]);
  };

  const handleDeleteData = () => {
    Alert.alert(
      'Delete All Data',
      'This will permanently delete all your assessment history, chat logs, and self-exam records from this device. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
            await clearAllData();
            logout();
          } 
        }
      ]
    );
  };

  interface SectionProps { title: string; children: React.ReactNode }
  const Section = ({ title, children }: SectionProps) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );

  interface ItemProps { icon: any; title: string; value?: string; onPress?: () => void; destructive?: boolean }
  const Item = ({ icon, title, value, onPress, destructive }: ItemProps) => (
    <TouchableOpacity 
      style={styles.itemRow} 
      onPress={onPress} 
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.itemIcon, destructive && { backgroundColor: '#FFF0F0' }]}>
        <Feather name={icon} size={18} color={destructive ? Colors.danger : Colors.primaryDark} />
      </View>
      <Text style={[styles.itemTitle, destructive && { color: Colors.danger }]}>{title}</Text>
      {value ? <Text style={styles.itemValue}>{value}</Text> : null}
      {onPress && !value && <Feather name="chevron-right" size={20} color={destructive ? Colors.danger : Colors.textHint} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.[0] || 'U'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'User'}</Text>
            <Text style={styles.profilePhone}>{user?.phone || '+91 XXXX XXXX'}</Text>
          </View>
          <TouchableOpacity style={styles.editBtn}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <Section title="Preferences">
          <Item icon="bell" title="Notifications" onPress={() => {}} />
          <View style={styles.divider} />
          <Item icon="calendar" title="Monthly Reminder" value="1st of month" onPress={() => {}} />
        </Section>

        <Section title="Privacy & Security">
          <Item icon="lock" title="Biometric Lock" value="Off" onPress={() => {}} />
          <View style={styles.divider} />
          <Item icon="file-text" title="Privacy Policy" onPress={() => {}} />
          <View style={styles.divider} />
          <Item icon="trash-2" title="Delete All Data" destructive onPress={handleDeleteData} />
        </Section>

        <Section title="About">
          <Item icon="info" title="About BreastCare AI" onPress={() => {}} />
          <View style={styles.divider} />
          <Item icon="help-circle" title="Help & Support" onPress={() => {}} />
          <View style={styles.divider} />
          <Item icon="shield" title="Medical Disclaimer" onPress={() => {}} />
        </Section>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0 (Build 12)</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 60, paddingHorizontal: Spacing.xl, paddingBottom: 20 },
  headerTitle: { fontFamily: FontFamily.display, fontSize: 32, color: Colors.textPrimary },
  
  content: { paddingHorizontal: Spacing.xl, paddingBottom: 60 },
  
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, padding: 16, borderRadius: BorderRadius.lg, marginBottom: 32, ...Shadow.card, shadowOpacity: 0.05 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  avatarText: { fontFamily: FontFamily.displayMedium, fontSize: 24, color: Colors.primaryDark },
  profileInfo: { flex: 1 },
  profileName: { fontFamily: FontFamily.bodySemiBold, fontSize: 18, color: Colors.textPrimary, marginBottom: 4 },
  profilePhone: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary },
  editBtn: { backgroundColor: Colors.surfaceAlt, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  editBtnText: { fontFamily: FontFamily.bodyMedium, fontSize: 12, color: Colors.primary },
  
  section: { marginBottom: 24 },
  sectionTitle: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginLeft: 8 },
  sectionCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, ...Shadow.card, shadowOpacity: 0.03, paddingVertical: 8 },
  
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  itemIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  itemTitle: { flex: 1, fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.textPrimary },
  itemValue: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textHint, marginRight: 8 },
  divider: { height: 1, backgroundColor: Colors.surfaceAlt, marginLeft: 64 },
  
  logoutBtn: { backgroundColor: '#FFF0F0', paddingVertical: 16, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: 16 },
  logoutText: { fontFamily: FontFamily.bodySemiBold, fontSize: 16, color: Colors.danger },
  version: { textAlign: 'center', fontFamily: FontFamily.body, fontSize: 12, color: Colors.textHint, marginTop: 32 },
});

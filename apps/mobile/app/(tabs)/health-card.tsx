import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreditCard, Edit3, HeartPulse, Phone, Save } from 'lucide-react-native';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';
import { openNativeEmergencyDialer } from '../../src/services/nativeSmsFallback';
import { MONO_FONT, RADIUS, SPACE } from '../../src/theme/tokens';

export default function HealthCardScreen() {
  const { palette, patientProfile, updatePatientProfile } = useResqLinkMobile();

  const [isEditing, setIsEditing] = useState(false);
  const [bloodGroup, setBloodGroup] = useState(patientProfile.bloodGroup);
  const [allergiesText, setAllergiesText] = useState(patientProfile.allergies.join(', '));
  const [conditionsText, setConditionsText] = useState(patientProfile.chronicConditions.join(', '));
  const [medsText, setMedsText] = useState(patientProfile.currentMedications.join(', '));
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setSaveNote(null);
    try {
      const splitList = (raw: string) =>
        raw
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);

      await updatePatientProfile({
        bloodGroup: bloodGroup.trim() || patientProfile.bloodGroup,
        allergies: splitList(allergiesText),
        chronicConditions: splitList(conditionsText),
        currentMedications: splitList(medsText),
      });
      setIsEditing(false);
      setSaveNote('Medical card synced to RESQLINK server');
    } catch (err) {
      setSaveNote(err instanceof Error ? err.message : 'Unable to save medical profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.pageTitle, { color: palette.textPrimary }]}>ABHA health card</Text>
            <Text style={[styles.pageSub, { color: palette.textMuted }]}>
              Your medical details
            </Text>
          </View>

          <Pressable
            onPress={() => {
              if (isEditing) {
                void handleSave();
              } else {
                setBloodGroup(patientProfile.bloodGroup);
                setAllergiesText(patientProfile.allergies.join(', '));
                setConditionsText(patientProfile.chronicConditions.join(', '));
                setMedsText(patientProfile.currentMedications.join(', '));
                setIsEditing(true);
              }
            }}
            style={[styles.editBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}
          >
            {saving ? (
              <ActivityIndicator size="small" color={palette.accent} />
            ) : isEditing ? (
              <>
                <Save size={14} strokeWidth={1.75} color={palette.accent} />
                <Text style={[styles.editBtnText, { color: palette.accent }]}>Save</Text>
              </>
            ) : (
              <>
                <Edit3 size={14} strokeWidth={1.75} color={palette.textSecondary} />
                <Text style={[styles.editBtnText, { color: palette.textSecondary }]}>Edit</Text>
              </>
            )}
          </Pressable>
        </View>

        {saveNote && (
          <View style={[styles.noteBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.noteText, { color: palette.textSecondary }]}>{saveNote}</Text>
          </View>
        )}

        {/* Identity card */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.idRow}>
            <CreditCard size={18} strokeWidth={1.75} color={palette.textSecondary} />
            <View style={styles.idBody}>
              <Text style={[styles.patientName, { color: palette.textPrimary }]}>
                {patientProfile.name}
              </Text>
              <Text style={[styles.abhaText, { color: palette.textMuted }]}>
                ABHA · {patientProfile.abhaId || 'Not linked'}
              </Text>
            </View>
            <View style={[styles.bloodBadge, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}>
              <Text style={[styles.bloodText, { color: palette.accent }]}>
                {patientProfile.bloodGroup || 'Unknown'}
              </Text>
            </View>
          </View>

          <View style={[styles.metaGrid, { borderTopColor: palette.border }]}>
            <Text style={[styles.metaItem, { color: palette.textSecondary }]}>
              Age {patientProfile.age ?? 'unknown'} · {patientProfile.gender ?? 'Gender not recorded'}
            </Text>
            <Text style={[styles.metaItem, { color: palette.textSecondary }]}>
              Organ donor: {patientProfile.organDonor ? 'Yes' : 'No'}
            </Text>
          </View>
        </View>

        {/* Clinical details */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sectionHeader}>
            <HeartPulse size={16} strokeWidth={1.75} color={palette.accent} />
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Clinical triage profile</Text>
          </View>

          {isEditing ? (
            <View style={styles.editFields}>
              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>Blood group</Text>
                <TextInput
                  value={bloodGroup}
                  onChangeText={setBloodGroup}
                  style={[styles.input, { borderColor: palette.border, backgroundColor: palette.surfaceAlt, color: palette.textPrimary }]}
                />
              </View>
              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>Allergies (comma separated)</Text>
                <TextInput
                  value={allergiesText}
                  onChangeText={setAllergiesText}
                  style={[styles.input, { borderColor: palette.border, backgroundColor: palette.surfaceAlt, color: palette.textPrimary }]}
                />
              </View>
              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>Chronic conditions</Text>
                <TextInput
                  value={conditionsText}
                  onChangeText={setConditionsText}
                  style={[styles.input, { borderColor: palette.border, backgroundColor: palette.surfaceAlt, color: palette.textPrimary }]}
                />
              </View>
              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>Current medications</Text>
                <TextInput
                  value={medsText}
                  onChangeText={setMedsText}
                  style={[styles.input, { borderColor: palette.border, backgroundColor: palette.surfaceAlt, color: palette.textPrimary }]}
                />
              </View>
            </View>
          ) : (
            <View style={styles.detailStack}>
              <View style={styles.detailBlock}>
                <Text style={[styles.detailLabel, { color: palette.textMuted }]}>Allergies</Text>
                <Text style={[styles.detailValue, { color: palette.textPrimary }]}>
                  {patientProfile.allergies.length ? patientProfile.allergies.join(', ') : 'None recorded'}
                </Text>
              </View>
              <View style={styles.detailBlock}>
                <Text style={[styles.detailLabel, { color: palette.textMuted }]}>Chronic conditions</Text>
                <Text style={[styles.detailValue, { color: palette.textPrimary }]}>
                  {patientProfile.chronicConditions.length
                    ? patientProfile.chronicConditions.join(', ')
                    : 'None recorded'}
                </Text>
              </View>
              <View style={styles.detailBlock}>
                <Text style={[styles.detailLabel, { color: palette.textMuted }]}>Current medications</Text>
                <Text style={[styles.detailValue, { color: palette.textPrimary }]}>
                  {patientProfile.currentMedications.length
                    ? patientProfile.currentMedications.join(', ')
                    : 'None recorded'}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Emergency Contacts */}
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Emergency contacts</Text>
          {!patientProfile.emergencyContacts.length && (
            <Text style={[styles.contactMeta, { color: palette.textMuted }]}>No contacts added</Text>
          )}
          {patientProfile.emergencyContacts.map((contact) => (
            <View
              key={contact.id}
              style={[styles.contactRow, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
            >
              <View style={styles.contactBody}>
                <Text style={[styles.contactName, { color: palette.textPrimary }]}>{contact.name}</Text>
                <Text style={[styles.contactMeta, { color: palette.textMuted }]}>
                  {contact.relation} · {contact.phone}
                </Text>
              </View>
              <Pressable
                onPress={() => void openNativeEmergencyDialer(contact.phone)}
                style={[styles.callBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}
              >
                <Phone size={14} strokeWidth={1.75} color={palette.textPrimary} />
                <Text style={[styles.callBtnText, { color: palette.textPrimary }]}>Call</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: SPACE[4], gap: SPACE[4], paddingBottom: SPACE[8] },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[3],
  },
  pageTitle: { fontSize: 20, fontWeight: '600' },
  pageSub: { fontSize: 12, marginTop: 2 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  editBtnText: { fontSize: 13, fontWeight: '500' },
  noteBox: { borderWidth: 1, borderRadius: RADIUS.control, padding: SPACE[3] },
  noteText: { fontSize: 13 },
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[4],
    gap: SPACE[3],
  },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE[3] },
  idBody: { flex: 1, gap: 2 },
  patientName: { fontSize: 16, fontWeight: '600' },
  abhaText: { fontFamily: MONO_FONT, fontSize: 12, fontVariant: ['tabular-nums'] },
  bloodBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[1],
  },
  bloodText: { fontSize: 12, fontWeight: '600' },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: SPACE[3],
  },
  metaItem: { fontSize: 13, fontVariant: ['tabular-nums'] },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACE[2] },
  sectionTitle: { fontSize: 15, fontWeight: '600' },
  detailStack: { gap: SPACE[3] },
  detailBlock: { gap: 2 },
  detailLabel: { fontSize: 12, fontWeight: '500' },
  detailValue: { fontSize: 14 },
  editFields: { gap: SPACE[3] },
  field: { gap: SPACE[1] },
  fieldLabel: { fontSize: 12, fontWeight: '500' },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
    fontSize: 14,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
    gap: SPACE[3],
  },
  contactBody: { flex: 1, gap: 2 },
  contactName: { fontSize: 14, fontWeight: '600' },
  contactMeta: { fontSize: 12, fontVariant: ['tabular-nums'] },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  callBtnText: { fontSize: 12, fontWeight: '600' },
});

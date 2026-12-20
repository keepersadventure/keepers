import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Avatar, BackHeader, Button, Screen} from '../../components';
import {useApp} from '../../context/AppContext';
import {RootStackParamList} from '../../navigation/types';
import {spacing, surfaces, typography, useThemeColors} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MembershipDetails'>;

function statusLabel(status?: string): string {
  switch ((status || '').toLowerCase()) {
    case 'approved':
      return 'Active';
    case 'pending':
      return 'Pending approval';
    case 'suspended':
      return 'Deactivated';
    case 'rejected':
      return 'Not approved';
    default:
      return status || 'Member';
  }
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const theme = useThemeColors();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, {color: theme.textMuted}]}>{label}</Text>
      <Text style={[styles.rowValue, {color: theme.text}]}>{value}</Text>
    </View>
  );
}

export function MembershipDetailsScreen({navigation}: Props) {
  const theme = useThemeColors();
  const {user} = useApp();
  const rankLabel =
    user.membershipRank != null ? `${user.membershipRank} of 21` : '—';

  return (
    <Screen scroll>
      <BackHeader title="Profile" />
      <Text style={[styles.kicker, {color: theme.textMuted}]}>Membership</Text>
      <Text style={[styles.title, {color: theme.text}]}>Membership details</Text>

      <View style={[surfaces.glassPanel, styles.hero]}>
        <Avatar uri={user.avatar} size={72} />
        <View style={styles.heroCopy}>
          <Text style={[styles.name, {color: theme.text}]}>
            {user.firstName} {user.lastName}
          </Text>
          <Text style={[styles.meta, {color: theme.textMuted}]}>
            @{user.username}
          </Text>
          <Text style={[styles.level, {color: theme.text}]}>
            {user.membership || 'Member'}
          </Text>
        </View>
      </View>

      <View style={[surfaces.glassPanel, styles.panel]}>
        <DetailRow
          label="Membership number"
          value={user.membershipNumber || 'Not assigned yet'}
        />
        <DetailRow label="Driving level" value={user.membership || 'Member'} />
        <DetailRow label="Level rank" value={rankLabel} />
        <DetailRow
          label="Completed trips"
          value={String(user.completedTrips ?? 0)}
        />
        <DetailRow label="Account status" value={statusLabel(user.status)} />
      </View>

      <Text style={[styles.hint, {color: theme.textMuted}]}>
        Membership level is managed by Keepers progression. Personal details can
        be updated from Edit Profile.
      </Text>

      <Button
        label="View my progress"
        onPress={() => navigation.navigate('MyProgress')}
      />
      <Button
        label="Edit profile"
        variant="secondary"
        onPress={() => navigation.navigate('EditProfile')}
        style={styles.secondary}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: {...typography.label},
  title: {
    ...typography.hero,
    fontSize: 28,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...typography.title,
    fontSize: 18,
    lineHeight: 24,
  },
  meta: {
    ...typography.caption,
    marginTop: 2,
  },
  level: {
    ...typography.label,
    marginTop: spacing.xs,
  },
  panel: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  row: {
    paddingVertical: spacing.sm,
  },
  rowLabel: {
    ...typography.label,
  },
  rowValue: {
    ...typography.body,
    marginTop: 2,
  },
  hint: {
    ...typography.caption,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  secondary: {
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});

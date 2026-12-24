import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { memo, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { JobSummary } from '@/api/types';
import { colors } from '@/theme/colors';
import { fonts, fontSize, radius, spacing } from '@/theme/layout';
import { formatSalary } from '@/utils/format';

import { CompanyLogo } from './CompanyLogo';
import { FavoriteButton } from './FavoriteButton';

type Props = { job: JobSummary; isClosed?: boolean };

export const JobCard = memo(function JobCard({ job, isClosed = false }: Props) {
  const router = useRouter();

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/job/${job.id}`)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        <CompanyLogo company={job.company} />
        <View style={styles.info}>
          {isClosed && <Text style={styles.closed}>Yayından kaldırıldı</Text>}
          <Text numberOfLines={2} style={styles.title}>
            {job.title}
          </Text>
          <Text style={styles.company}>{job.company}</Text>
          <View style={styles.metaRow}>
            <Meta icon="place" text={job.city} />
            <Meta icon="schedule" text={job.workType} />
          </View>
          {job.salaryRange && <Text style={styles.salary}>{formatSalary(job.salaryRange)}</Text>}
        </View>
      </Pressable>
      <View style={styles.favorite}>
        <FavoriteButton job={job} />
      </View>
    </View>
  );
});

type MetaProps = { icon: ComponentProps<typeof MaterialIcons>['name']; text: string };

function Meta({ icon, text }: MetaProps) {
  return (
    <View style={styles.meta}>
      <MaterialIcons name={icon} size={16} color={colors.textMuted} />
      <Text style={styles.metaText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  content: { flex: 1, flexDirection: 'row', gap: spacing.md, padding: spacing.lg, paddingRight: 0 },
  favorite: { padding: spacing.xs },
  pressed: { opacity: 0.7 },
  info: { flex: 1 },
  closed: { fontFamily: fonts.bold, fontSize: fontSize.small, color: colors.favorite },
  title: { fontFamily: fonts.bold, fontSize: fontSize.title, color: colors.text },
  company: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.textMuted },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, marginTop: spacing.sm },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.textMuted },
  salary: {
    marginTop: spacing.sm,
    fontFamily: fonts.bold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
});

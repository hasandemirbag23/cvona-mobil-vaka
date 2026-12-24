import { useRouter } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { JobSummary } from '@/api/types';
import { colors } from '@/theme/colors';
import { fonts, fontSize, MIN_TOUCH_SIZE, spacing } from '@/theme/layout';
import { formatSalary } from '@/utils/format';

import { FavoriteButton } from './FavoriteButton';

type Props = { job: JobSummary; isClosed?: boolean };

export const JobCard = memo(function JobCard({ job, isClosed = false }: Props) {
  const router = useRouter();

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/job/${job.id}`)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        <View style={styles.heading}>
          {isClosed && <Text style={styles.closed}>Yayından kaldırıldı</Text>}
          <Text numberOfLines={2} style={[styles.title, isClosed && styles.closedTitle]}>
            {job.title}
          </Text>
          <Text style={styles.detail}>{job.company}</Text>
        </View>
        <View style={styles.details}>
          <Text style={[styles.detail, styles.city]}>{job.city}</Text>
          <Text style={styles.detail}>{job.workType}</Text>
          {job.salaryRange && <Text style={styles.salary}>{formatSalary(job.salaryRange)}</Text>}
        </View>
      </Pressable>
      <View style={styles.favorite}>
        <FavoriteButton job={job} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  pressed: { opacity: 0.6 },
  /** Uzun başlık kalbin altına girmez. */
  heading: { paddingRight: MIN_TOUCH_SIZE },
  closed: { fontFamily: fonts.medium, fontSize: fontSize.small, color: colors.closed },
  title: { fontFamily: fonts.bold, fontSize: fontSize.title, lineHeight: 23, color: colors.text },
  closedTitle: { color: colors.textMuted },
  details: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm },
  detail: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.textMuted },
  /** En uzun şehir adı sığar; çalışma şekilleri her satırda aynı hizadan başlar. */
  city: { minWidth: 72 },
  salary: {
    marginLeft: 'auto',
    fontFamily: fonts.medium,
    fontSize: fontSize.body,
    fontVariant: ['tabular-nums'],
    color: colors.text,
  },
  favorite: { position: 'absolute', top: spacing.xs, right: spacing.xs },
});

import { useRouter } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { JobSummary } from '@/api/types';
import { fontSize, radius, spacing } from '@/theme/layout';
import { useColors } from '@/theme/useColors';
import { formatSalary } from '@/utils/format';

type Props = { job: JobSummary };

export const JobCard = memo(function JobCard({ job }: Props) {
  const colors = useColors();
  const router = useRouter();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        accessibilityRole="button"
        android_ripple={{ color: colors.primarySoft }}
        onPress={() => router.push(`/job/${job.id}`)}
        style={styles.content}
      >
        <Text style={[styles.title, { color: colors.text }]}>{job.title}</Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>{job.company}</Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>
          {job.city}, {job.workType.toLocaleLowerCase('tr-TR')}
        </Text>
        {job.salaryRange && (
          <Text style={[styles.salary, { color: colors.primary }]}>
            {formatSalary(job.salaryRange)}
          </Text>
        )}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  content: { flex: 1, padding: spacing.lg, gap: spacing.xs },
  title: { fontSize: fontSize.title, fontWeight: '600' },
  body: { fontSize: fontSize.body },
  salary: { fontSize: fontSize.body, fontWeight: '600', marginTop: spacing.xs },
});

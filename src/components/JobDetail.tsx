import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Job } from '@/api/types';
import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';
import { formatDate, formatSalary } from '@/utils/format';

import { CityScene } from './CityScene';

type Props = { job: Job };

export function JobDetail({ job }: Props) {
  const { bottom } = useSafeAreaInsets();

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: bottom + spacing.xl }}>
      <View style={styles.scene}>
        <CityScene city={job.city} />
      </View>

      <View style={styles.content}>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>
            {job.title}
          </Text>
          <Text style={styles.company}>{job.company}</Text>
        </View>

        <View style={styles.facts}>
          <Fact label="Şehir" value={job.city} />
          <Fact label="Çalışma şekli" value={job.workType} />
          <Fact
            label="Maaş"
            value={job.salaryRange ? formatSalary(job.salaryRange) : 'Belirtilmemiş'}
          />
          <Fact label="Yayın tarihi" value={formatDate(job.postedAt)} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>İlan açıklaması</Text>
          <Text style={styles.text}>{job.description}</Text>
        </View>

        {job.requirements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Aranan nitelikler</Text>
            {job.requirements.map((requirement) => (
              <View key={requirement} style={styles.requirement}>
                <View style={styles.bullet} />
                <Text style={[styles.text, styles.requirementText]}>{requirement}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { height: 190, overflow: 'hidden' },
  content: { paddingHorizontal: spacing.lg, gap: spacing.xl },
  heading: { marginTop: spacing.xl, gap: spacing.xs },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.text },
  company: { fontFamily: fonts.regular, fontSize: fontSize.title, color: colors.textMuted },
  facts: { borderTopWidth: 1, borderTopColor: colors.line },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  factLabel: { fontFamily: fonts.regular, fontSize: fontSize.body, color: colors.textMuted },
  factValue: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.body,
    color: colors.text,
    textAlign: 'right',
  },
  section: { gap: spacing.sm },
  sectionTitle: { fontFamily: fonts.bold, fontSize: fontSize.title, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: fontSize.body, lineHeight: 23, color: colors.text },
  requirement: { flexDirection: 'row', gap: spacing.md },
  requirementText: { flex: 1 },
  bullet: { width: 6, height: 6, marginTop: 9, backgroundColor: colors.textMuted },
});

import { StyleSheet, Text, View } from 'react-native';

import { colors, companyColors } from '@/theme/colors';
import { fonts, fontSize, radius } from '@/theme/layout';

type Props = { company: string };

function getInitials(company: string): string {
  const words = company.split(' ').slice(0, 2);
  return words.map((word) => word.charAt(0)).join('');
}

/** API logo göndermez. Renk addan üretilir; böylece aynı şirket hep aynı renkte görünür. */
function getColor(company: string): string {
  const sum = [...company].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return companyColors[sum % companyColors.length];
}

export function CompanyLogo({ company }: Props) {
  return (
    <View style={[styles.logo, { backgroundColor: getColor(company) }]}>
      <Text allowFontScaling={false} style={styles.initials}>
        {getInitials(company)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  initials: { fontFamily: fonts.bold, fontSize: fontSize.title, color: colors.background },
});

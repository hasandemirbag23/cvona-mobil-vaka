import { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { JobCard } from '@/components/JobCard';
import { StatusView } from '@/components/StatusView';
import { useFavoritesCheck } from '@/hooks/useFavoritesCheck';
import { useFavorites, type Favorite } from '@/store/favorites';
import { colors } from '@/theme/colors';
import { fonts, fontSize, spacing } from '@/theme/layout';

const renderFavorite: ListRenderItem<Favorite> = ({ item }) => (
  <JobCard job={item.job} isClosed={item.isClosed} />
);
const getFavoriteKey = (favorite: Favorite) => String(favorite.job.id);

export default function FavoritesScreen() {
  const { top } = useSafeAreaInsets();
  const favoritesById = useFavorites((state) => state.favorites);
  const favorites = useMemo(
    () => Object.values(favoritesById).sort((a, b) => b.addedAt - a.addedAt),
    [favoritesById],
  );
  const { isOffline, recheck } = useFavoritesCheck(favorites.map(({ job }) => job.id));
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleRefresh() {
    setIsRefreshing(true);
    await recheck();
    setIsRefreshing(false);
  }

  return (
    <View style={[styles.screen, { paddingTop: top + spacing.sm }]}>
      <Text accessibilityRole="header" style={styles.title}>
        Favoriler
      </Text>
      {isOffline && (
        <Text accessibilityLiveRegion="polite" style={styles.offline}>
          Bağlantı yok, kayıtlı bilgiler gösteriliyor
        </Text>
      )}
      <FlatList
        data={favorites}
        renderItem={renderFavorite}
        keyExtractor={getFavoriteKey}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.accent]}
            progressBackgroundColor={colors.surface}
            tintColor={colors.accent}
          />
        }
        ListEmptyComponent={
          <StatusView
            icon="favorite-border"
            title="Henüz favorin yok"
            message="Beğendiğin ilanlardaki kalbe dokun, burada görünsün."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    fontFamily: fonts.bold,
    fontSize: fontSize.heading,
    color: colors.text,
  },
  offline: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    fontFamily: fonts.medium,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  list: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
});

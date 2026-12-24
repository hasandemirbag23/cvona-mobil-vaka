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
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: top + spacing.sm }]}>
        <Text accessibilityRole="header" style={styles.title}>
          Favoriler
        </Text>
      </View>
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
            colors={[colors.text]}
            progressBackgroundColor={colors.background}
            tintColor={colors.textMuted}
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.night,
  },
  title: { fontFamily: fonts.bold, fontSize: fontSize.heading, color: colors.onNight },
  offline: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.medium,
    fontSize: fontSize.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  list: { flexGrow: 1, paddingBottom: spacing.xl },
});

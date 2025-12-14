import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    StatusBar,
    Dimensions,
    TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { useFavoritesContext } from '../store/FavoritesContext';
import { spacing, typography, colors, borderRadius } from '../styles/theme';
import type { RootStackScreenProps } from '../types/navigation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Achievement definitions
const ACHIEVEMENTS = [
    { id: 'first_watch', name: 'First Watch', description: 'Watch your first movie', icon: '🎬', threshold: 1, type: 'watched' },
    { id: 'movie_buff', name: 'Movie Buff', description: 'Watch 10 movies', icon: '🍿', threshold: 10, type: 'watched' },
    { id: 'cinephile', name: 'Cinephile', description: 'Watch 25 movies', icon: '🎥', threshold: 25, type: 'watched' },
    { id: 'film_expert', name: 'Film Expert', description: 'Watch 50 movies', icon: '🏆', threshold: 50, type: 'watched' },
    { id: 'movie_master', name: 'Movie Master', description: 'Watch 100 movies', icon: '👑', threshold: 100, type: 'watched' },
    { id: 'first_rating', name: 'First Critic', description: 'Rate your first movie', icon: '⭐', threshold: 1, type: 'ratings' },
    { id: 'active_critic', name: 'Active Critic', description: 'Rate 10 movies', icon: '📝', threshold: 10, type: 'ratings' },
    { id: 'super_critic', name: 'Super Critic', description: 'Rate 25 movies', icon: '🎯', threshold: 25, type: 'ratings' },
    { id: 'first_favorite', name: 'First Love', description: 'Add first favorite', icon: '❤️', threshold: 1, type: 'favorites' },
    { id: 'collector', name: 'Collector', description: 'Add 10 favorites', icon: '💎', threshold: 10, type: 'favorites' },
    { id: 'super_fan', name: 'Super Fan', description: 'Add 25 favorites', icon: '🌟', threshold: 25, type: 'favorites' },
    { id: 'watchlist_starter', name: 'Planner', description: 'Add 5 to watchlist', icon: '📋', threshold: 5, type: 'watchlist' },
    { id: 'watchlist_pro', name: 'Watchlist Pro', description: 'Add 20 to watchlist', icon: '📚', threshold: 20, type: 'watchlist' },
];

type Props = RootStackScreenProps<'Stats'>;

export function StatsScreen({ navigation }: Props) {
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const { watched, favorites, watchlist, ratings, getMovieRating } = useFavoritesContext();

    // Calculate stats
    const totalWatched = watched.length;
    const totalRated = ratings.length;
    const totalFavorites = favorites.length;
    const totalWatchlist = watchlist.length;

    // Calculate time watched based on actual runtime
    const totalMinutes = watched.reduce((acc, movie) => {
        if (!movie.Runtime || movie.Runtime === 'N/A') return acc + 120; // Default 2h if unknown
        const minutes = parseInt(movie.Runtime.split(' ')[0]) || 120;
        return acc + minutes;
    }, 0);

    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);

    // Calculate average rating
    const totalRatingSum = ratings.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRated > 0 ? (totalRatingSum / totalRated).toFixed(1) : '0';

    // Rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map(star =>
        ratings.filter(r => r.rating === star).length
    );
    const maxRatingCount = Math.max(...ratingDistribution, 1);

    // Calculate achievements
    const getProgress = (type: string) => {
        switch (type) {
            case 'watched': return totalWatched;
            case 'ratings': return totalRated;
            case 'favorites': return totalFavorites;
            case 'watchlist': return totalWatchlist;
            default: return 0;
        }
    };

    const unlockedAchievements = ACHIEVEMENTS.filter(a => getProgress(a.type) >= a.threshold);
    const lockedAchievements = ACHIEVEMENTS.filter(a => getProgress(a.type) < a.threshold);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.lg }]}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.title, { color: theme.colors.text }]}>Your Stats</Text>
                </View>

                {/* Main Stats Cards */}
                <View style={styles.statsGrid}>
                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.statIconBg}>
                            <Ionicons name="eye" size={24} color={colors.white} />
                        </LinearGradient>
                        <Text style={[styles.statNumber, { color: theme.colors.text }]}>{totalWatched}</Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Movies Watched</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <LinearGradient colors={[colors.accent, colors.accentDark]} style={styles.statIconBg}>
                            <Ionicons name="time" size={24} color={colors.white} />
                        </LinearGradient>
                        <Text style={[styles.statNumber, { color: theme.colors.text }]}>
                            {days > 0 ? `${days}d ${hours}h` : `${hours}h ${Math.floor((totalMinutes % (24 * 60)) % 60)}m`}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Time Watched</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.statIconBg}>
                            <Ionicons name="star" size={24} color={colors.white} />
                        </LinearGradient>
                        <Text style={[styles.statNumber, { color: theme.colors.text }]}>{averageRating}</Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Avg Rating</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <LinearGradient colors={[colors.error, '#B91C1C']} style={styles.statIconBg}>
                            <Ionicons name="heart" size={24} color={colors.white} />
                        </LinearGradient>
                        <Text style={[styles.statNumber, { color: theme.colors.text }]}>{totalFavorites}</Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Favorites</Text>
                    </View>
                </View>

                {/* Rating Distribution */}
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Rating Distribution</Text>
                <View style={[styles.ratingChart, { backgroundColor: theme.colors.surface }]}>
                    {[5, 4, 3, 2, 1].map((star) => {
                        const count = ratingDistribution[star - 1];
                        const percentage = (count / maxRatingCount) * 100;
                        return (
                            <View key={star} style={styles.ratingRow}>
                                <View style={styles.ratingLabel}>
                                    <Text style={[styles.ratingStarText, { color: theme.colors.text }]}>{star}</Text>
                                    <Ionicons name="star" size={14} color={colors.warning} />
                                </View>
                                <View style={[styles.ratingBarBg, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                    <View
                                        style={[
                                            styles.ratingBarFill,
                                            { width: `${percentage}%`, backgroundColor: colors.warning }
                                        ]}
                                    />
                                </View>
                                <Text style={[styles.ratingCount, { color: theme.colors.textSecondary }]}>{count}</Text>
                            </View>
                        );
                    })}
                </View>

                {/* Achievements */}
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                    Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
                </Text>

                {/* Unlocked Achievements */}
                {
                    unlockedAchievements.length > 0 && (
                        <View style={[styles.achievementsSection, { backgroundColor: theme.colors.surface }]}>
                            <Text style={[styles.achievementsSectionTitle, { color: colors.success }]}>
                                🏆 Unlocked
                            </Text>
                            {unlockedAchievements.map((achievement) => (
                                <View key={achievement.id} style={styles.achievementItem}>
                                    <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                                    <View style={styles.achievementInfo}>
                                        <Text style={[styles.achievementName, { color: theme.colors.text }]}>
                                            {achievement.name}
                                        </Text>
                                        <Text style={[styles.achievementDesc, { color: theme.colors.textSecondary }]}>
                                            {achievement.description}
                                        </Text>
                                    </View>
                                    <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                                </View>
                            ))}
                        </View>
                    )
                }

                {/* Locked Achievements */}
                {
                    lockedAchievements.length > 0 && (
                        <View style={[styles.achievementsSection, { backgroundColor: theme.colors.surface }]}>
                            <Text style={[styles.achievementsSectionTitle, { color: theme.colors.textSecondary }]}>
                                🔒 In Progress
                            </Text>
                            {lockedAchievements.map((achievement) => {
                                const progress = getProgress(achievement.type);
                                const percentage = Math.min((progress / achievement.threshold) * 100, 100);
                                return (
                                    <View key={achievement.id} style={[styles.achievementItem, styles.achievementLocked]}>
                                        <Text style={[styles.achievementIcon, { opacity: 0.5 }]}>{achievement.icon}</Text>
                                        <View style={styles.achievementInfo}>
                                            <Text style={[styles.achievementName, { color: theme.colors.textSecondary }]}>
                                                {achievement.name}
                                            </Text>
                                            <Text style={[styles.achievementDesc, { color: theme.colors.textTertiary }]}>
                                                {achievement.description}
                                            </Text>
                                            <View style={styles.progressContainer}>
                                                <View style={[styles.progressBar, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                                    <View
                                                        style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: colors.primary }]}
                                                    />
                                                </View>
                                                <Text style={[styles.progressText, { color: theme.colors.textTertiary }]}>
                                                    {progress}/{achievement.threshold}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    )
                }

                <View style={{ height: 100 }} />
            </ScrollView >
        </View >
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingHorizontal: spacing.lg },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
    backButton: { marginRight: spacing.sm },
    title: { fontSize: typography.sizes['3xl'], fontWeight: '800' },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
    statCard: {
        width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm) / 2,
        padding: spacing.lg,
        borderRadius: borderRadius.xl,
        alignItems: 'center'
    },
    statIconBg: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm },
    statNumber: { fontSize: typography.sizes['2xl'], fontWeight: '800', marginBottom: spacing.xs },
    statLabel: { fontSize: typography.sizes.xs, textAlign: 'center' },
    sectionTitle: { fontSize: typography.sizes.lg, fontWeight: '700', marginBottom: spacing.md },
    ratingChart: { padding: spacing.lg, borderRadius: borderRadius.xl, marginBottom: spacing.xl },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
    ratingLabel: { flexDirection: 'row', alignItems: 'center', width: 36, gap: 2 },
    ratingStarText: { fontSize: typography.sizes.sm, fontWeight: '600' },
    ratingBarBg: { flex: 1, height: 12, borderRadius: 6, marginHorizontal: spacing.sm },
    ratingBarFill: { height: '100%', borderRadius: 6 },
    ratingCount: { width: 24, textAlign: 'right', fontSize: typography.sizes.sm },
    achievementsSection: { borderRadius: borderRadius.xl, padding: spacing.lg, marginBottom: spacing.lg },
    achievementsSectionTitle: { fontSize: typography.sizes.md, fontWeight: '700', marginBottom: spacing.md },
    achievementItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
    achievementLocked: { opacity: 0.8 },
    achievementIcon: { fontSize: 32, marginRight: spacing.md },
    achievementInfo: { flex: 1 },
    achievementName: { fontSize: typography.sizes.md, fontWeight: '600', marginBottom: 2 },
    achievementDesc: { fontSize: typography.sizes.sm },
    progressContainer: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
    progressBar: { flex: 1, height: 6, borderRadius: 3, marginRight: spacing.sm },
    progressFill: { height: '100%', borderRadius: 3 },
    progressText: { fontSize: typography.sizes.xs, width: 40 },
});

export default StatsScreen;

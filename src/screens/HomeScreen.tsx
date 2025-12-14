import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    StatusBar,
    Image,
    TouchableOpacity,
    FlatList,
    Dimensions,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '@clerk/clerk-expo';
import { useHomeScreenMovies } from '../hooks/useMovies';
import { useFavoritesContext } from '../store/FavoritesContext';
import { spacing, typography, colors, borderRadius } from '../styles/theme';
import type { MainTabScreenProps } from '../types/navigation';
import type { Movie } from '../types/movie';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.4;

type Props = MainTabScreenProps<'Home'>;

// Movie Card Component
function MovieCard({
    movie,
    onPress,
    isFavorite,
    onToggleFavorite
}: {
    movie: Movie;
    onPress: () => void;
    isFavorite: boolean;
    onToggleFavorite: () => void;
}) {
    const { theme } = useTheme();


    return (
        <TouchableOpacity
            style={[styles.movieCard, { backgroundColor: theme.colors.surface }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View style={styles.posterContainer}>
                <Image
                    source={{ uri: movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster' }}
                    style={styles.poster}
                    resizeMode="cover"
                />
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.posterGradient}
                />
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={onToggleFavorite}
                >
                    <Ionicons
                        name={isFavorite ? 'heart' : 'heart-outline'}
                        size={22}
                        color={isFavorite ? colors.error : colors.white}
                    />
                </TouchableOpacity>
                <View style={styles.yearBadge}>
                    <Text style={styles.yearText}>{movie.Year}</Text>
                </View>
            </View>
            <View style={styles.cardContent}>
                <Text style={[styles.movieTitle, { color: theme.colors.text }]} numberOfLines={2}>
                    {movie.Title}
                </Text>
                <Text style={[styles.movieType, { color: theme.colors.textSecondary }]}>
                    {movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1)}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

// Movie Section Component
function MovieSection({
    title,
    movies,
    onMoviePress,
    favorites,
    onToggleFavorite,
    isLoading
}: {
    title: string;
    movies: Movie[];
    onMoviePress: (movie: Movie) => void;
    favorites: string[];
    onToggleFavorite: (movie: Movie) => void;
    isLoading?: boolean;
}) {
    const { theme } = useTheme();

    if (isLoading) {
        return (
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
                <View style={styles.loadingContainer}>
                    {[1, 2, 3].map((i) => (
                        <View
                            key={i}
                            style={[styles.skeletonCard, { backgroundColor: theme.colors.surfaceSecondary }]}
                        />
                    ))}
                </View>
            </View>
        );
    }

    if (!movies || movies.length === 0) return null;

    return (
        <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
            <FlatList
                horizontal
                data={movies}
                keyExtractor={(item) => item.imdbID}
                renderItem={({ item }) => (
                    <MovieCard
                        movie={item}
                        onPress={() => onMoviePress(item)}
                        isFavorite={favorites.includes(item.imdbID)}
                        onToggleFavorite={() => onToggleFavorite(item)}
                    />
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
            />
        </View>
    );
}

export function HomeScreen({ navigation }: Props) {
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const { favorites, toggleFavorite } = useFavoritesContext();

    const {
        trending,
        popular,
        topRated,
        isLoading,
        refetch,
        isError
    } = useHomeScreenMovies();

    const [isRefreshing, setIsRefreshing] = useState(false);
    const favoriteIds = favorites.map(f => f.imdbID);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refetch();
        setIsRefreshing(false);
    };

    const handleMoviePress = (movie: Movie) => {
        navigation.navigate('MovieDetail', { movieId: movie.imdbID, title: movie.Title });
    };

    const { isSignedIn } = useAuth();

    const handleToggleFavorite = (movie: Movie) => {
        if (!isSignedIn) {
            Alert.alert(
                'Sign In Required',
                'Please sign in to save favorites and build your collection!',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
                ]
            );
            return;
        }

        toggleFavorite({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year,
            savedAt: new Date().toISOString(),
        });
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor="transparent"
                translucent
            />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.md }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
                            Welcome to
                        </Text>
                        <Text style={[styles.appTitle, { color: theme.colors.text }]}>
                            🎬 TheMovie
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={[styles.searchButton, { backgroundColor: theme.colors.surfaceSecondary }]}
                        onPress={() => navigation.navigate('Search')}
                    >
                        <Ionicons name="search" size={22} color={theme.colors.text} />
                    </TouchableOpacity>
                </View>

                {/* Movie Sections */}
                <MovieSection
                    title="🔥 Trending Now"
                    movies={trending}
                    onMoviePress={handleMoviePress}
                    favorites={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                    isLoading={isLoading}
                />

                <MovieSection
                    title="⭐ Top Rated"
                    movies={topRated}
                    onMoviePress={handleMoviePress}
                    favorites={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                    isLoading={isLoading}
                />

                <MovieSection
                    title="🎭 Popular Movies"
                    movies={popular}
                    onMoviePress={handleMoviePress}
                    favorites={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                    isLoading={isLoading}
                />

                {/* Bottom spacing for tab bar */}
                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: spacing.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    greeting: {
        fontSize: typography.sizes.md,
        marginBottom: spacing.xs,
    },
    appTitle: {
        fontSize: typography.sizes['2xl'],
        fontWeight: '800',
    },
    searchButton: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: '700',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    horizontalList: {
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
    },
    movieCard: {
        width: CARD_WIDTH,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginRight: spacing.md,
    },
    posterContainer: {
        width: '100%',
        height: CARD_WIDTH * 1.5,
        position: 'relative',
    },
    poster: {
        width: '100%',
        height: '100%',
    },
    posterGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
    },
    favoriteButton: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        width: 36,
        height: 36,
        borderRadius: borderRadius.full,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    yearBadge: {
        position: 'absolute',
        bottom: spacing.sm,
        left: spacing.sm,
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
    },
    yearText: {
        color: colors.white,
        fontSize: typography.sizes.xs,
        fontWeight: '600',
    },
    cardContent: {
        padding: spacing.sm,
    },
    movieTitle: {
        fontSize: typography.sizes.sm,
        fontWeight: '600',
        marginBottom: 2,
    },
    movieType: {
        fontSize: typography.sizes.xs,
        textTransform: 'capitalize',
    },
    loadingContainer: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
    },
    skeletonCard: {
        width: CARD_WIDTH,
        height: CARD_WIDTH * 1.5 + 60,
        borderRadius: borderRadius.lg,
    },
});

export default HomeScreen;

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    Image,
    StatusBar,
    Dimensions,
    ActivityIndicator,
    Platform,
    Alert,
    ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { useSearchMovies } from '../hooks/useMovies';
import { useDebounce } from '../hooks/useDebounce';
import { useFavoritesContext } from '../store/FavoritesContext';
import { spacing, typography, colors, borderRadius } from '../styles/theme';
import type { MainTabScreenProps } from '../types/navigation';
import type { Movie } from '../types/movie';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GENRES = [
    'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance',
    'Thriller', 'Animation', 'Fantasy', 'Mystery', 'Adventure', 'Crime',
];


type Props = MainTabScreenProps<'Search'>;

export function SearchScreen({ navigation }: Props) {
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const [query, setQuery] = useState('');
    const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
    const debouncedQuery = useDebounce(query, 400);
    const { favorites, toggleFavorite } = useFavoritesContext();


    const { data, isLoading, isError } = useSearchMovies(debouncedQuery);
    const movies = data?.pages?.flatMap(page => page.Search || []) || [];
    const favoriteIds = favorites.map(f => f.imdbID);

    const handleMoviePress = (movie: Movie) => {
        navigation.navigate('MovieDetail', { movieId: movie.imdbID, title: movie.Title });
    };

    const handleToggleFavorite = (movie: Movie) => {
        toggleFavorite({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year,
            savedAt: new Date().toISOString(),
        });
    };

    const renderMovie = ({ item }: { item: Movie }) => (
        <TouchableOpacity
            style={[styles.movieCard, { backgroundColor: theme.colors.surface }]}
            onPress={() => handleMoviePress(item)}
            activeOpacity={0.8}
        >
            <Image
                source={{ uri: item.Poster !== 'N/A' ? item.Poster : 'https://via.placeholder.com/300x450?text=No+Poster' }}
                style={styles.moviePoster}
                resizeMode="cover"
            />
            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.9)']}
                style={styles.posterGradient}
            />
            <TouchableOpacity
                style={styles.favoriteButton}
                onPress={() => handleToggleFavorite(item)}
            >
                <Ionicons
                    name={favoriteIds.includes(item.imdbID) ? 'heart' : 'heart-outline'}
                    size={20}
                    color={favoriteIds.includes(item.imdbID) ? colors.error : colors.white}
                />
            </TouchableOpacity>
            <View style={styles.movieInfo}>
                <Text style={styles.movieTitle} numberOfLines={2}>{item.Title}</Text>
                <View style={styles.movieMeta}>
                    <Text style={styles.movieYear}>{item.Year}</Text>
                    <View style={styles.typeBadge}>
                        <Text style={styles.typeText}>{item.Type}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderEmpty = () => {
        if (isLoading) return null;

        if (!debouncedQuery) {
            return (
                <View style={styles.emptyContainer}>
                    <Ionicons name="search" size={64} color={theme.colors.textTertiary} />
                    <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                        Search Movies
                    </Text>
                    <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
                        Type or use voice to search movies
                    </Text>
                </View>
            );
        }

        if (isError || movies.length === 0) {
            return (
                <View style={styles.emptyContainer}>
                    <Ionicons name="film-outline" size={64} color={theme.colors.textTertiary} />
                    <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                        No Results Found
                    </Text>
                    <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
                        Try a different search term
                    </Text>
                </View>
            );
        }

        return null;
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor="transparent"
                translucent
            />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
                <Text style={[styles.title, { color: theme.colors.text }]}>
                    Search
                </Text>

                {/* Search Input */}
                <View style={[styles.searchContainer, { backgroundColor: theme.colors.surfaceSecondary }]}>
                    <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.colors.text }]}
                        placeholder="Search movies, series..."
                        placeholderTextColor={theme.colors.textTertiary}
                        value={query}
                        onChangeText={setQuery}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery('')}>
                            <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Genre Chips */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.genreContainer}
                style={styles.genreScroll}
            >
                {GENRES.map((genre) => (
                    <TouchableOpacity
                        key={genre}
                        style={[
                            styles.genreChip,
                            { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.border },
                            selectedGenre === genre && styles.genreChipActive,
                        ]}
                        onPress={() => {
                            if (selectedGenre === genre) {
                                setSelectedGenre(null);
                                setQuery('');
                            } else {
                                setSelectedGenre(genre);
                                setQuery(genre);
                            }
                        }}
                    >
                        <Text style={[
                            styles.genreText,
                            { color: selectedGenre === genre ? colors.white : theme.colors.text },
                        ]}>
                            {genre}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Loading Indicator */}
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            )}

            {/* Results */}
            <FlatList
                data={movies}
                keyExtractor={(item) => item.imdbID}
                renderItem={renderMovie}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={styles.columnWrapper}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmpty}
            />
        </View>
    );
}

const CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 3) / 2;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
    },
    title: {
        fontSize: typography.sizes['3xl'],
        fontWeight: '800',
        marginBottom: spacing.lg,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        height: 50,
        borderRadius: borderRadius.xl,
        gap: spacing.sm,
    },
    searchInput: {
        flex: 1,
        fontSize: typography.sizes.md,
    },
    voiceButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: `${colors.primary}20`,
        justifyContent: 'center',
        alignItems: 'center',
    },
    voiceButtonActive: {
        backgroundColor: colors.primary,
    },
    listeningIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.sm,
        gap: spacing.sm,
    },
    pulseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
    listeningText: {
        fontSize: typography.sizes.sm,
        fontWeight: '600',
    },
    loadingContainer: {
        padding: spacing.xl,
        alignItems: 'center',
    },
    listContent: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    movieCard: {
        width: CARD_WIDTH,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    moviePoster: {
        width: '100%',
        height: CARD_WIDTH * 1.4,
    },
    posterGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
    },
    favoriteButton: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        width: 32,
        height: 32,
        borderRadius: borderRadius.full,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    movieInfo: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.sm,
    },
    movieTitle: {
        color: colors.white,
        fontSize: typography.sizes.sm,
        fontWeight: '600',
        marginBottom: spacing.xs,
    },
    movieMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    movieYear: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: typography.sizes.xs,
    },
    typeBadge: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
    },
    typeText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
        paddingHorizontal: spacing.xl,
    },
    emptyTitle: {
        fontSize: typography.sizes.xl,
        fontWeight: '700',
        marginTop: spacing.lg,
        marginBottom: spacing.sm,
    },
    emptySubtitle: {
        fontSize: typography.sizes.md,
        textAlign: 'center',
    },
    genreScroll: {
        maxHeight: 56,
        marginTop: spacing.md,
        marginBottom: spacing.lg,
    },
    genreContainer: {
        paddingHorizontal: spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
    },
    genreChip: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 22,
        marginRight: spacing.sm,
        borderWidth: 1,
    },
    genreChipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    genreText: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default SearchScreen;

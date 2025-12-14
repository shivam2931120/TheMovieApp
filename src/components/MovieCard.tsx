import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    AccessibilityProps,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useFavoritesContext } from '../store/FavoritesContext';
import { Movie } from '../types/movie';
import { colors, borderRadius, spacing, typography, shadows } from '../styles/theme';

interface MovieCardProps {
    movie: Movie;
    onPress: () => void;
    variant?: 'default' | 'compact' | 'horizontal';
}

export function MovieCard({ movie, onPress, variant = 'default' }: MovieCardProps) {
    const { theme, isDark } = useTheme();
    const { isFavorite, toggleFavorite } = useFavoritesContext();
    const isMovieFavorite = isFavorite(movie.imdbID);

    const handleFavoritePress = async () => {
        await toggleFavorite({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Year: movie.Year,
            Poster: movie.Poster,
            savedAt: new Date().toISOString(),
        });
    };

    const posterUri = movie.Poster !== 'N/A'
        ? movie.Poster
        : 'https://via.placeholder.com/300x450?text=No+Poster';

    const accessibilityProps: AccessibilityProps = {
        accessible: true,
        accessibilityRole: 'button',
        accessibilityLabel: `${movie.Title}, ${movie.Year}. ${isMovieFavorite ? 'In favorites' : 'Not in favorites'}`,
        accessibilityHint: 'Double tap to view movie details',
    };

    if (variant === 'horizontal') {
        return (
            <TouchableOpacity
                style={[styles.horizontalCard, { backgroundColor: theme.colors.surface }]}
                onPress={onPress}
                activeOpacity={0.8}
                {...accessibilityProps}
            >
                <Image source={{ uri: posterUri }} style={styles.horizontalPoster} />
                <View style={styles.horizontalContent}>
                    <Text
                        style={[styles.horizontalTitle, { color: theme.colors.text }]}
                        numberOfLines={2}
                    >
                        {movie.Title}
                    </Text>
                    <Text style={[styles.year, { color: theme.colors.textSecondary }]}>
                        {movie.Year}
                    </Text>
                    {movie.imdbRating && (
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={12} color={colors.warning} />
                            <Text style={styles.ratingText}>{movie.imdbRating}</Text>
                        </View>
                    )}
                </View>
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={handleFavoritePress}
                    accessibilityRole="button"
                    accessibilityLabel={isMovieFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                    <Ionicons
                        name={isMovieFavorite ? 'heart' : 'heart-outline'}
                        size={24}
                        color={isMovieFavorite ? colors.error : theme.colors.textSecondary}
                    />
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }

    if (variant === 'compact') {
        return (
            <TouchableOpacity
                style={styles.compactCard}
                onPress={onPress}
                activeOpacity={0.8}
                {...accessibilityProps}
            >
                <Image source={{ uri: posterUri }} style={styles.compactPoster} />
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.compactGradient}
                >
                    <Text style={styles.compactTitle} numberOfLines={1}>
                        {movie.Title}
                    </Text>
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    // Default card with glassmorphism
    return (
        <TouchableOpacity
            style={[styles.card, shadows.lg]}
            onPress={onPress}
            activeOpacity={0.9}
            {...accessibilityProps}
        >
            <Image source={{ uri: posterUri }} style={styles.poster} />

            {/* Glassmorphism overlay */}
            <BlurView
                intensity={isDark ? 40 : 60}
                tint={isDark ? 'dark' : 'light'}
                style={styles.glassOverlay}
            >
                <View style={[
                    styles.glassContent,
                    {
                        backgroundColor: theme.glass.background,
                        borderColor: theme.glass.borderColor,
                    }
                ]}>
                    <View style={styles.cardInfo}>
                        <Text
                            style={[styles.title, { color: isDark ? colors.white : colors.black }]}
                            numberOfLines={1}
                        >
                            {movie.Title}
                        </Text>
                        <Text style={[styles.year, { color: theme.colors.textSecondary }]}>
                            {movie.Year}
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={handleFavoritePress}
                        accessibilityRole="button"
                        accessibilityLabel={isMovieFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        <Ionicons
                            name={isMovieFavorite ? 'heart' : 'heart-outline'}
                            size={22}
                            color={isMovieFavorite ? colors.error : theme.colors.textSecondary}
                        />
                    </TouchableOpacity>
                </View>
            </BlurView>

            {/* Rating badge */}
            {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                <View style={styles.ratingBadgeAbsolute}>
                    <Ionicons name="star" size={12} color={colors.warning} />
                    <Text style={styles.ratingText}>{movie.imdbRating}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    // Default card styles
    card: {
        width: 160,
        height: 260,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginRight: spacing.md,
    },
    poster: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    glassOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    glassContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.sm,
        borderTopWidth: 1,
    },
    cardInfo: {
        flex: 1,
        marginRight: spacing.sm,
    },
    title: {
        fontSize: typography.sizes.md,
        fontWeight: '600',
        marginBottom: 2,
    },
    year: {
        fontSize: typography.sizes.sm,
    },
    favoriteButton: {
        padding: spacing.xs,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        gap: 4,
    },
    ratingBadgeAbsolute: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        gap: 4,
    },
    ratingText: {
        color: colors.white,
        fontSize: typography.sizes.sm,
        fontWeight: '600',
    },

    // Compact card styles
    compactCard: {
        width: 120,
        height: 180,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginRight: spacing.sm,
    },
    compactPoster: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    compactGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.sm,
    },
    compactTitle: {
        color: colors.white,
        fontSize: typography.sizes.sm,
        fontWeight: '600',
    },

    // Horizontal card styles
    horizontalCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
    },
    horizontalPoster: {
        width: 70,
        height: 100,
        borderRadius: borderRadius.md,
        resizeMode: 'cover',
    },
    horizontalContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    horizontalTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: '600',
        marginBottom: spacing.xs,
    },
});

export default MovieCard;

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { MovieCard } from './MovieCard';
import { SkeletonList } from './SkeletonCard';
import { Movie } from '../types/movie';
import { spacing, typography, colors } from '../styles/theme';

interface MovieSectionProps {
    title: string;
    movies: Movie[];
    isLoading?: boolean;
    onSeeAll?: () => void;
    variant?: 'default' | 'compact';
}

export function MovieSection({
    title,
    movies,
    isLoading = false,
    onSeeAll,
    variant = 'default',
}: MovieSectionProps) {
    const { theme } = useTheme();
    const navigation = useNavigation();

    const handleMoviePress = (movie: Movie) => {
        navigation.navigate('MovieDetail', {
            movieId: movie.imdbID,
            title: movie.Title,
        });
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.colors.text }]}>
                        {title}
                    </Text>
                </View>
                <SkeletonList count={4} variant={variant} />
            </View>
        );
    }

    if (movies.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            {/* Section Header */}
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.colors.text }]}>
                    {title}
                </Text>
                {onSeeAll && (
                    <TouchableOpacity
                        style={styles.seeAllButton}
                        onPress={onSeeAll}
                        accessibilityRole="button"
                        accessibilityLabel={`See all ${title}`}
                    >
                        <Text style={[styles.seeAllText, { color: colors.primary }]}>
                            See All
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Movie List */}
            <FlatList
                data={movies}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.imdbID}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <MovieCard
                        movie={item}
                        onPress={() => handleMoviePress(item)}
                        variant={variant}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing['2xl'],
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    title: {
        fontSize: typography.sizes.xl,
        fontWeight: '700',
    },
    seeAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    seeAllText: {
        fontSize: typography.sizes.md,
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: spacing.lg,
    },
});

export default MovieSection;

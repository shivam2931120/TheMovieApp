import React from 'react';
import { View, StyleSheet, TouchableOpacity, AccessibilityProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../styles/theme';

interface RatingStarsProps {
    rating: number;
    maxRating?: number;
    size?: number;
    color?: string;
    emptyColor?: string;
    editable?: boolean;
    onRatingChange?: (rating: number) => void;
}

export function RatingStars({
    rating,
    maxRating = 5,
    size = 20,
    color = colors.warning,
    emptyColor = '#D1D5DB',
    editable = false,
    onRatingChange,
}: RatingStarsProps) {
    const handlePress = (index: number) => {
        if (editable && onRatingChange) {
            // If tapping the same star, toggle between that rating and one less
            const newRating = rating === index + 1 ? index : index + 1;
            onRatingChange(newRating);
        }
    };

    const accessibilityProps: AccessibilityProps = {
        accessible: true,
        accessibilityRole: editable ? 'adjustable' : 'text',
        accessibilityLabel: `Rating: ${rating} out of ${maxRating} stars`,
        accessibilityHint: editable ? 'Tap a star to set rating' : undefined,
    };

    return (
        <View style={styles.container} {...accessibilityProps}>
            {Array.from({ length: maxRating }).map((_, index) => {
                const filled = index < Math.floor(rating);
                const halfFilled = !filled && index < rating && index + 1 > rating;

                const StarIcon = (
                    <Ionicons
                        name={filled ? 'star' : halfFilled ? 'star-half' : 'star-outline'}
                        size={size}
                        color={filled || halfFilled ? color : emptyColor}
                    />
                );

                if (editable) {
                    return (
                        <TouchableOpacity
                            key={index}
                            onPress={() => handlePress(index)}
                            style={styles.starButton}
                            accessibilityRole="button"
                            accessibilityLabel={`${index + 1} star${index === 0 ? '' : 's'}`}
                        >
                            {StarIcon}
                        </TouchableOpacity>
                    );
                }

                return (
                    <View key={index} style={styles.star}>
                        {StarIcon}
                    </View>
                );
            })}
        </View>
    );
}

// Helper to convert IMDB rating (0-10) to stars (0-5)
export function imdbToStars(imdbRating: string | undefined): number {
    if (!imdbRating || imdbRating === 'N/A') return 0;
    const rating = parseFloat(imdbRating);
    if (isNaN(rating)) return 0;
    return Math.round((rating / 2) * 10) / 10; // Convert 0-10 to 0-5, round to 1 decimal
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    star: {
        marginRight: spacing.xs / 2,
    },
    starButton: {
        marginRight: spacing.xs / 2,
        padding: 2,
    },
});

export default RatingStars;

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { borderRadius, spacing } from '../styles/theme';

interface SkeletonCardProps {
    variant?: 'default' | 'compact' | 'horizontal';
}

export function SkeletonCard({ variant = 'default' }: SkeletonCardProps) {
    const { theme } = useTheme();
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnim, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [shimmerAnim]);

    const opacity = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    const skeletonStyle = {
        backgroundColor: theme.colors.surfaceSecondary,
    };

    if (variant === 'horizontal') {
        return (
            <View style={[styles.horizontalCard, { backgroundColor: theme.colors.surface }]}>
                <Animated.View style={[styles.horizontalPoster, skeletonStyle, { opacity }]} />
                <View style={styles.horizontalContent}>
                    <Animated.View style={[styles.textLine, styles.titleLine, skeletonStyle, { opacity }]} />
                    <Animated.View style={[styles.textLine, styles.subtitleLine, skeletonStyle, { opacity }]} />
                    <Animated.View style={[styles.badge, skeletonStyle, { opacity }]} />
                </View>
            </View>
        );
    }

    if (variant === 'compact') {
        return (
            <Animated.View style={[styles.compactCard, skeletonStyle, { opacity }]} />
        );
    }

    // Default skeleton
    return (
        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Animated.View style={[styles.poster, skeletonStyle, { opacity }]} />
            <View style={styles.cardInfo}>
                <Animated.View style={[styles.textLine, styles.titleLine, skeletonStyle, { opacity }]} />
                <Animated.View style={[styles.textLine, styles.subtitleLine, skeletonStyle, { opacity }]} />
            </View>
        </View>
    );
}

// Helper to render multiple skeleton cards
export function SkeletonList({
    count = 4,
    variant = 'default'
}: {
    count?: number;
    variant?: 'default' | 'compact' | 'horizontal';
}) {
    return (
        <View style={variant === 'horizontal' ? styles.verticalList : styles.horizontalList}>
            {Array.from({ length: count }).map((_, index) => (
                <SkeletonCard key={index} variant={variant} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    // Default card
    card: {
        width: 160,
        height: 260,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginRight: spacing.md,
    },
    poster: {
        width: '100%',
        height: 200,
    },
    cardInfo: {
        padding: spacing.sm,
    },
    textLine: {
        height: 14,
        borderRadius: borderRadius.sm,
        marginBottom: spacing.xs,
    },
    titleLine: {
        width: '80%',
    },
    subtitleLine: {
        width: '50%',
    },
    badge: {
        width: 50,
        height: 20,
        borderRadius: borderRadius.sm,
        marginTop: spacing.xs,
    },

    // Compact
    compactCard: {
        width: 120,
        height: 180,
        borderRadius: borderRadius.md,
        marginRight: spacing.sm,
    },

    // Horizontal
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
    },
    horizontalContent: {
        flex: 1,
        marginLeft: spacing.md,
    },

    // Lists
    horizontalList: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
    },
    verticalList: {
        paddingHorizontal: spacing.lg,
    },
});

export default SkeletonCard;

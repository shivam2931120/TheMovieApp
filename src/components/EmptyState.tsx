import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, typography, borderRadius, colors } from '../styles/theme';

interface EmptyStateProps {
    icon?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({
    icon = 'film-outline',
    title,
    description,
    actionLabel,
    onAction,
}: EmptyStateProps) {
    const { theme } = useTheme();

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.iconContainer,
                    { backgroundColor: theme.colors.surfaceSecondary },
                ]}
            >
                <Ionicons
                    name={icon}
                    size={48}
                    color={theme.colors.textSecondary}
                />
            </View>

            <Text style={[styles.title, { color: theme.colors.text }]}>
                {title}
            </Text>

            {description && (
                <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
                    {description}
                </Text>
            )}

            {actionLabel && onAction && (
                <TouchableOpacity
                    style={[styles.button, { backgroundColor: colors.primary }]}
                    onPress={onAction}
                    accessibilityRole="button"
                    accessibilityLabel={actionLabel}
                >
                    <Text style={styles.buttonText}>{actionLabel}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing['3xl'],
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: borderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: typography.sizes['2xl'],
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    description: {
        fontSize: typography.sizes.md,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 22,
        maxWidth: 280,
    },
    button: {
        paddingHorizontal: spacing['2xl'],
        paddingVertical: spacing.md,
        borderRadius: borderRadius.xl,
    },
    buttonText: {
        color: colors.white,
        fontSize: typography.sizes.lg,
        fontWeight: '600',
    },
});

export default EmptyState;

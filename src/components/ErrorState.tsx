import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, typography, borderRadius, colors } from '../styles/theme';

interface ErrorStateProps {
    title?: string;
    message?: string;
    onRetry?: () => void;
    retryLabel?: string;
}

export function ErrorState({
    title = 'Something went wrong',
    message = 'We couldn\'t load the content. Please try again.',
    onRetry,
    retryLabel = 'Try Again',
}: ErrorStateProps) {
    const { theme } = useTheme();

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.iconContainer,
                    { backgroundColor: `${colors.error}20` },
                ]}
            >
                <Ionicons
                    name="alert-circle-outline"
                    size={48}
                    color={colors.error}
                />
            </View>

            <Text style={[styles.title, { color: theme.colors.text }]}>
                {title}
            </Text>

            <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
                {message}
            </Text>

            {onRetry && (
                <TouchableOpacity
                    style={[styles.button, { backgroundColor: colors.primary }]}
                    onPress={onRetry}
                    accessibilityRole="button"
                    accessibilityLabel={retryLabel}
                >
                    <Ionicons name="refresh" size={20} color={colors.white} />
                    <Text style={styles.buttonText}>{retryLabel}</Text>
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
    message: {
        fontSize: typography.sizes.md,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 22,
        maxWidth: 280,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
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

export default ErrorState;

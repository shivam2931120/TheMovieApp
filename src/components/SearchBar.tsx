import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Text,
    Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { getRecentSearches, addRecentSearch, clearRecentSearches } from '../services/storage';
import { spacing, borderRadius, typography, colors } from '../styles/theme';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    onSubmit?: (query: string) => void;
    placeholder?: string;
    autoFocus?: boolean;
    showSuggestions?: boolean;
}

export function SearchBar({
    value,
    onChangeText,
    onSubmit,
    placeholder = 'Search movies...',
    autoFocus = false,
    showSuggestions = true,
}: SearchBarProps) {
    const { theme, isDark } = useTheme();
    const [isFocused, setIsFocused] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [showRecent, setShowRecent] = useState(false);

    useEffect(() => {
        loadRecentSearches();
    }, []);

    const loadRecentSearches = async () => {
        const searches = await getRecentSearches();
        setRecentSearches(searches);
    };

    const handleFocus = () => {
        setIsFocused(true);
        if (showSuggestions && value.length === 0) {
            setShowRecent(true);
        }
    };

    const handleBlur = () => {
        setIsFocused(false);
        // Delay hiding to allow tap on suggestions
        setTimeout(() => setShowRecent(false), 200);
    };

    const handleSubmit = useCallback(async () => {
        if (value.trim()) {
            await addRecentSearch(value.trim());
            await loadRecentSearches();
            onSubmit?.(value.trim());
            Keyboard.dismiss();
        }
    }, [value, onSubmit]);

    const handleSuggestionPress = async (suggestion: string) => {
        onChangeText(suggestion);
        await addRecentSearch(suggestion);
        await loadRecentSearches();
        onSubmit?.(suggestion);
        setShowRecent(false);
        Keyboard.dismiss();
    };

    const handleClear = () => {
        onChangeText('');
        setShowRecent(true);
    };

    const handleClearHistory = async () => {
        await clearRecentSearches();
        setRecentSearches([]);
    };

    const filteredSuggestions = value.length > 0
        ? recentSearches.filter((s) =>
            s.toLowerCase().includes(value.toLowerCase()) &&
            s.toLowerCase() !== value.toLowerCase()
        )
        : recentSearches;

    return (
        <View style={styles.container}>
            {/* Search Input */}
            <View
                style={[
                    styles.inputContainer,
                    {
                        backgroundColor: theme.colors.surfaceSecondary,
                        borderColor: isFocused ? colors.primary : theme.colors.border,
                    },
                ]}
            >
                <Ionicons
                    name="search"
                    size={20}
                    color={isFocused ? colors.primary : theme.colors.textSecondary}
                    style={styles.searchIcon}
                />

                <TextInput
                    style={[styles.input, { color: theme.colors.text }]}
                    value={value}
                    onChangeText={(text) => {
                        onChangeText(text);
                        setShowRecent(text.length === 0 && showSuggestions);
                    }}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onSubmitEditing={handleSubmit}
                    placeholder={placeholder}
                    placeholderTextColor={theme.colors.textTertiary}
                    autoFocus={autoFocus}
                    returnKeyType="search"
                    autoCapitalize="none"
                    autoCorrect={false}
                    accessibilityLabel={placeholder}
                    accessibilityRole="search"
                />

                {value.length > 0 && (
                    <TouchableOpacity
                        onPress={handleClear}
                        style={styles.clearButton}
                        accessibilityRole="button"
                        accessibilityLabel="Clear search"
                    >
                        <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Recent Searches / Suggestions */}
            {showSuggestions && showRecent && filteredSuggestions.length > 0 && (
                <View
                    style={[
                        styles.suggestionsContainer,
                        {
                            backgroundColor: theme.colors.surface,
                            borderColor: theme.colors.border,
                        },
                    ]}
                >
                    <View style={styles.suggestionsHeader}>
                        <Text style={[styles.suggestionsTitle, { color: theme.colors.textSecondary }]}>
                            Recent Searches
                        </Text>
                        <TouchableOpacity onPress={handleClearHistory}>
                            <Text style={[styles.clearText, { color: colors.primary }]}>
                                Clear
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={filteredSuggestions.slice(0, 5)}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        keyboardShouldPersistTaps="handled"
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.suggestionItem}
                                onPress={() => handleSuggestionPress(item)}
                            >
                                <Ionicons
                                    name="time-outline"
                                    size={18}
                                    color={theme.colors.textSecondary}
                                />
                                <Text
                                    style={[styles.suggestionText, { color: theme.colors.text }]}
                                    numberOfLines={1}
                                >
                                    {item}
                                </Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        zIndex: 10,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 48,
        borderRadius: borderRadius.xl,
        borderWidth: 1.5,
        paddingHorizontal: spacing.md,
    },
    searchIcon: {
        marginRight: spacing.sm,
    },
    input: {
        flex: 1,
        fontSize: typography.sizes.lg,
        paddingVertical: 0,
    },
    clearButton: {
        padding: spacing.xs,
        marginLeft: spacing.xs,
    },
    suggestionsContainer: {
        position: 'absolute',
        top: 56,
        left: 0,
        right: 0,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        paddingVertical: spacing.sm,
        maxHeight: 250,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 8,
    },
    suggestionsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.sm,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    suggestionsTitle: {
        fontSize: typography.sizes.sm,
        fontWeight: '600',
    },
    clearText: {
        fontSize: typography.sizes.sm,
        fontWeight: '500',
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
    },
    suggestionText: {
        flex: 1,
        fontSize: typography.sizes.md,
    },
});

export default SearchBar;

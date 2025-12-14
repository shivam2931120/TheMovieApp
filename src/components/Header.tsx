import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, typography, borderRadius } from '../styles/theme';

interface HeaderProps {
    title?: string;
    showBackButton?: boolean;
    transparent?: boolean;
    rightComponent?: React.ReactNode;
    onBackPress?: () => void;
}

export function Header({
    title,
    showBackButton = false,
    transparent = false,
    rightComponent,
    onBackPress,
}: HeaderProps) {
    const { theme, isDark } = useTheme();
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    const handleBackPress = () => {
        if (onBackPress) {
            onBackPress();
        } else if (navigation.canGoBack()) {
            navigation.goBack();
        }
    };

    const containerStyle = [
        styles.container,
        { paddingTop: insets.top },
        !transparent && { backgroundColor: theme.colors.background },
    ];

    const HeaderContent = (
        <View style={styles.content}>
            <View style={styles.leftSection}>
                {showBackButton && (
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBackPress}
                        accessibilityRole="button"
                        accessibilityLabel="Go back"
                    >
                        <Ionicons
                            name="chevron-back"
                            size={28}
                            color={transparent ? '#FFFFFF' : theme.colors.text}
                        />
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.titleSection}>
                {title && (
                    <Text
                        style={[
                            styles.title,
                            { color: transparent ? '#FFFFFF' : theme.colors.text },
                        ]}
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                )}
            </View>

            <View style={styles.rightSection}>
                {rightComponent}
            </View>
        </View>
    );

    if (transparent) {
        return (
            <View style={containerStyle}>
                <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
                {HeaderContent}
            </View>
        );
    }

    return (
        <BlurView
            intensity={isDark ? 40 : 60}
            tint={isDark ? 'dark' : 'light'}
            style={containerStyle}
        >
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor="transparent"
                translucent
            />
            {HeaderContent}
        </BlurView>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 56,
        paddingHorizontal: spacing.md,
    },
    leftSection: {
        width: 60,
        alignItems: 'flex-start',
    },
    titleSection: {
        flex: 1,
        alignItems: 'center',
    },
    rightSection: {
        width: 60,
        alignItems: 'flex-end',
    },
    backButton: {
        padding: spacing.xs,
        marginLeft: -spacing.xs,
        borderRadius: borderRadius.full,
    },
    title: {
        fontSize: typography.sizes.xl,
        fontWeight: '600',
    },
});

export default Header;

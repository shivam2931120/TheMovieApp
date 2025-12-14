import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Color Palette - Dark Crimson Theme
export const colors = {
    // Primary colors - Deep Crimson/Maroon
    primary: '#DC143C',      // Crimson red
    primaryLight: '#FF4D6D',  // Lighter crimson
    primaryDark: '#B01030',   // Darker crimson

    // Accent colors - Gold/Amber
    accent: '#FFB347',        // Warm gold
    accentLight: '#FFD280',   // Light gold
    accentDark: '#E09C30',    // Dark gold

    // Status colors
    success: '#2DD4BF',       // Teal
    warning: '#FBBF24',       // Amber
    error: '#EF4444',         // Red
    info: '#60A5FA',          // Blue

    // Neutral colors
    white: '#FFFFFF',
    black: '#000000',

    // Light theme
    light: {
        background: '#FDF2F4',    // Light pink tint
        surface: '#FFFFFF',
        surfaceSecondary: '#FCE4EC',
        text: '#1A1A2E',
        textSecondary: '#6B7280',
        textTertiary: '#9CA3AF',
        border: '#F3D5DC',
        glass: 'rgba(255, 255, 255, 0.8)',
        glassBorder: 'rgba(220, 20, 60, 0.2)',
    },

    // Dark theme - Premium Cinema Dark
    dark: {
        background: '#0D0D0D',    // Pure dark
        surface: '#1A1A1A',       // Slightly lighter
        surfaceSecondary: '#262626', // Surface cards
        text: '#FAFAFA',          // Almost white
        textSecondary: '#A1A1AA',  // Muted text
        textTertiary: '#71717A',   // Tertiary text
        border: '#3F3F46',         // Dark border
        glass: 'rgba(26, 26, 26, 0.8)',
        glassBorder: 'rgba(220, 20, 60, 0.3)',
    },
};

// Typography
export const typography = {
    fontFamily: {
        regular: 'System',
        medium: 'System',
        semiBold: 'System',
        bold: 'System',
    },
    sizes: {
        xs: 10,
        sm: 12,
        md: 14,
        lg: 16,
        xl: 18,
        '2xl': 20,
        '3xl': 24,
        '4xl': 28,
        '5xl': 32,
    },
    lineHeights: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },
};

// Spacing
export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    '4xl': 40,
    '5xl': 48,
};

// Border Radius
export const borderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
};

// Shadows
export const shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    xl: {
        shadowColor: '#DC143C',  // Crimson glow
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 8,
    },
};

// Screen dimensions
export const screen = {
    width,
    height,
    isSmall: width < 375,
    isMedium: width >= 375 && width < 414,
    isLarge: width >= 414,
};

// Glassmorphism styles
export const glass = {
    light: {
        background: 'rgba(255, 255, 255, 0.8)',
        borderColor: 'rgba(220, 20, 60, 0.2)',
        blur: 12,
    },
    dark: {
        background: 'rgba(26, 26, 26, 0.8)',
        borderColor: 'rgba(220, 20, 60, 0.3)',
        blur: 12,
    },
};

// Animation durations
export const animation = {
    fast: 150,
    normal: 300,
    slow: 500,
};

// Theme type
export interface Theme {
    dark: boolean;
    colors: typeof colors.light | typeof colors.dark;
    glass: typeof glass.light | typeof glass.dark;
}

// Light theme
export const lightTheme: Theme = {
    dark: false,
    colors: colors.light,
    glass: glass.light,
};

// Dark theme
export const darkTheme: Theme = {
    dark: true,
    colors: colors.dark,
    glass: glass.dark,
};

export default {
    colors,
    typography,
    spacing,
    borderRadius,
    shadows,
    screen,
    glass,
    animation,
    lightTheme,
    darkTheme,
};

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ClerkProvider, ClerkLoaded, useAuth } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';

import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { FavoritesProvider } from './store/FavoritesContext';
import { colors, spacing } from './styles/theme';

// Screens
import { HomeScreen } from './screens/HomeScreen';
import { SearchScreen } from './screens/SearchScreen';
import { WatchlistScreen } from './screens/WatchlistScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { MovieDetailScreen } from './screens/MovieDetailScreen';
import { SignInScreen } from './screens/SignInScreen';
import { SignUpScreen } from './screens/SignUpScreen';
import { StatsScreen } from './screens/StatsScreen';

// Types
import type { RootStackParamList, MainTabParamList, AuthStackParamList } from './types/navigation';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

// Clerk configuration
const CLERK_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

// Token cache for Clerk using SecureStore
const tokenCache = {
    async getToken(key: string) {
        try {
            return await SecureStore.getItemAsync(key);
        } catch (err) {
            return null;
        }
    },
    async saveToken(key: string, value: string) {
        try {
            await SecureStore.setItemAsync(key, value);
        } catch (err) {
            return;
        }
    },
};

// React Query client
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 5 * 60 * 1000,
            gcTime: 30 * 60 * 1000,
        },
    },
});

// Error Boundary
class ErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean; error: Error | null }
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    render() {
        if (this.state.hasError) {
            return (
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={64} color={colors.error} />
                    <Text style={styles.errorTitle}>Something went wrong</Text>
                    <Text style={styles.errorMessage}>
                        {this.state.error?.message || 'Unknown error'}
                    </Text>
                </View>
            );
        }
        return this.props.children;
    }
}

// Auth Navigator
function AuthNavigator() {
    return (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
            <AuthStack.Screen name="SignIn" component={SignInScreen} />
            <AuthStack.Screen name="SignUp" component={SignUpScreen} />
        </AuthStack.Navigator>
    );
}

// Tab Navigator
function MainTabs() {
    const { theme, isDark } = useTheme();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap;

                    switch (route.name) {
                        case 'Home':
                            iconName = focused ? 'home' : 'home-outline';
                            break;
                        case 'Search':
                            iconName = focused ? 'search' : 'search-outline';
                            break;
                        case 'Watchlist':
                            iconName = focused ? 'bookmark' : 'bookmark-outline';
                            break;
                        case 'Profile':
                            iconName = focused ? 'person' : 'person-outline';
                            break;
                        default:
                            iconName = 'ellipse';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: theme.colors.textSecondary,
                tabBarStyle: {
                    backgroundColor: isDark
                        ? 'rgba(13, 13, 13, 0.98)'
                        : 'rgba(255, 255, 255, 0.98)',
                    borderTopColor: theme.colors.border,
                    borderTopWidth: 0.5,
                    paddingTop: spacing.xs,
                    height: 65,
                    paddingBottom: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                },
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
            <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarLabel: 'Search' }} />
            <Tab.Screen name="Watchlist" component={WatchlistScreen} options={{ tabBarLabel: 'Saved' }} />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
        </Tab.Navigator>
    );
}

// Root Navigator
function RootNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
                name="MovieDetail"
                component={MovieDetailScreen}
                options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
                name="Auth"
                component={AuthNavigator}
                options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
                name="Stats"
                component={StatsScreen}
                options={{ animation: 'slide_from_right' }}
            />
        </Stack.Navigator>
    );
}

// App Content with Theme
function AppContent() {
    const { isDark } = useTheme();

    return (
        <>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <NavigationContainer>
                <FavoritesProvider>
                    <RootNavigator />
                </FavoritesProvider>
            </NavigationContainer>
        </>
    );
}

// Main App with Clerk
function AppWithClerk() {
    return (
        <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
            <ClerkLoaded>
                <ThemeProvider>
                    <AppContent />
                </ThemeProvider>
            </ClerkLoaded>
        </ClerkProvider>
    );
}

// Main App without Clerk (fallback for development)
function AppWithoutClerk() {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

// Main App
export default function App() {
    const isClerkConfigured = CLERK_PUBLISHABLE_KEY &&
        CLERK_PUBLISHABLE_KEY.startsWith('pk_');

    return (
        <ErrorBoundary>
            <GestureHandlerRootView style={styles.container}>
                <SafeAreaProvider>
                    <QueryClientProvider client={queryClient}>
                        {isClerkConfigured ? <AppWithClerk /> : <AppWithoutClerk />}
                    </QueryClientProvider>
                </SafeAreaProvider>
            </GestureHandlerRootView>
        </ErrorBoundary>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.dark.background,
        padding: 20,
    },
    errorTitle: {
        color: colors.white,
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
    },
    errorMessage: {
        color: colors.dark.textSecondary,
        fontSize: 14,
        textAlign: 'center',
    },
});

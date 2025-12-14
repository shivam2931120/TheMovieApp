import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSignIn, useSSO } from '@clerk/clerk-expo';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as WebBrowser from 'expo-web-browser';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, typography, colors, borderRadius } from '../styles/theme';
import type { AuthStackScreenProps } from '../types/navigation';

// Required for OAuth flow
WebBrowser.maybeCompleteAuthSession();

type Props = AuthStackScreenProps<'SignIn'>;

export function SignInScreen({ navigation }: Props) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const rootNavigation = useNavigation();

    // Clerk hooks
    const { signIn, setActive, isLoaded } = useSignIn();
    const { startSSOFlow } = useSSO();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string; code?: string }>({});

    // Second factor state
    const [needsSecondFactor, setNeedsSecondFactor] = useState(false);
    const [secondFactorCode, setSecondFactorCode] = useState('');

    const validateForm = () => {
        const newErrors: { email?: string; password?: string } = {};

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleGoogleSignIn = useCallback(async () => {
        if (!startSSOFlow) return;

        setIsGoogleLoading(true);
        try {
            const { createdSessionId, setActive: setActiveSession } = await startSSOFlow({
                strategy: 'oauth_google',
            });

            if (createdSessionId && setActiveSession) {
                await setActiveSession({ session: createdSessionId });
                rootNavigation.reset({
                    index: 0,
                    routes: [{ name: 'Main' as never }],
                });
            }
        } catch (error: any) {
            console.error('Google sign in error:', error);
            Alert.alert(
                'Sign In Failed',
                error.errors?.[0]?.message || 'Google sign in failed. Please try again.'
            );
        } finally {
            setIsGoogleLoading(false);
        }
    }, [startSSOFlow, rootNavigation]);

    const handleSignIn = async () => {
        if (!isLoaded || !signIn || !validateForm()) return;

        setIsLoading(true);
        try {
            const result = await signIn.create({
                identifier: email.trim(),
                password,
            });

            if (result.status === 'complete') {
                await setActive({ session: result.createdSessionId });
                rootNavigation.reset({
                    index: 0,
                    routes: [{ name: 'Main' as never }],
                });
            } else if (result.status === 'needs_second_factor') {
                setNeedsSecondFactor(true);

                const emailFactor = result.supportedSecondFactors?.find(
                    (factor: any) => factor.strategy === 'email_code'
                );

                if (emailFactor) {
                    await signIn.prepareSecondFactor({ strategy: 'email_code' });
                    Alert.alert('Verification Required', 'A verification code has been sent to your email.');
                } else {
                    Alert.alert('Verification Required', 'Please enter your authenticator code.');
                }
            } else if (result.status === 'needs_first_factor') {
                Alert.alert('Error', 'Please check your credentials and try again.');
            }
        } catch (error: any) {
            console.error('Sign in error:', error);
            Alert.alert('Sign In Failed', error.errors?.[0]?.message || 'Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSecondFactor = async () => {
        if (!isLoaded || !signIn) return;

        if (!secondFactorCode.trim()) {
            setErrors({ code: 'Verification code is required' });
            return;
        }

        setIsLoading(true);
        try {
            const strategies = ['email_code', 'totp'] as const;

            for (const strategy of strategies) {
                try {
                    const result = await signIn.attemptSecondFactor({
                        strategy,
                        code: secondFactorCode,
                    });

                    if (result.status === 'complete') {
                        await setActive({ session: result.createdSessionId });
                        rootNavigation.reset({
                            index: 0,
                            routes: [{ name: 'Main' as never }],
                        });
                        return;
                    }
                } catch (e) {
                    continue;
                }
            }

            Alert.alert('Verification Failed', 'Invalid verification code.');
        } catch (error: any) {
            Alert.alert('Verification Failed', error.errors?.[0]?.message || 'Invalid code.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        rootNavigation.goBack();
    };

    // Second Factor Screen
    if (needsSecondFactor) {
        return (
            <KeyboardAvoidingView
                style={[styles.container, { backgroundColor: theme.colors.background }]}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.xl }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
                        <Ionicons name="close" size={28} color={theme.colors.text} />
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <LinearGradient colors={[colors.success, '#10b981']} style={styles.iconContainer}>
                            <Ionicons name="shield-checkmark" size={40} color={colors.white} />
                        </LinearGradient>
                        <Text style={[styles.title, { color: theme.colors.text }]}>Two-Factor Verification</Text>
                        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                            Enter the verification code from your email or authenticator app
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: theme.colors.text }]}>Verification Code</Text>
                            <View
                                style={[styles.inputContainer, { backgroundColor: theme.colors.surfaceSecondary }, errors.code && styles.inputError]}
                            >
                                <Ionicons name="key-outline" size={20} color={theme.colors.textSecondary} />
                                <TextInput
                                    style={[styles.input, { color: theme.colors.text, letterSpacing: 4, textAlign: 'center' }]}
                                    value={secondFactorCode}
                                    onChangeText={setSecondFactorCode}
                                    placeholder="Enter 6-digit code"
                                    placeholderTextColor={theme.colors.textTertiary}
                                    keyboardType="number-pad"
                                    maxLength={6}
                                />
                            </View>
                            {errors.code && <Text style={styles.errorText}>{errors.code}</Text>}
                        </View>

                        <TouchableOpacity
                            style={[styles.signInButton, isLoading && styles.signInButtonDisabled]}
                            onPress={handleSecondFactor}
                            disabled={isLoading}
                        >
                            <LinearGradient colors={[colors.success, '#10b981']} style={styles.signInGradient}>
                                {isLoading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.signInButtonText}>Verify & Sign In</Text>}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => setNeedsSecondFactor(false)}>
                            <Text style={[styles.backLink, { color: colors.primary }]}>← Back to sign in</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    }

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.xl }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
                    <Ionicons name="close" size={28} color={theme.colors.text} />
                </TouchableOpacity>

                <View style={styles.header}>
                    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.iconContainer}>
                        <Ionicons name="film" size={40} color={colors.white} />
                    </LinearGradient>
                    <Text style={[styles.title, { color: theme.colors.text }]}>Welcome Back</Text>
                    <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                        Sign in to sync your favorites and watchlist
                    </Text>
                </View>

                {/* Google Sign In */}
                <TouchableOpacity
                    style={[styles.googleButton, { borderColor: theme.colors.border }]}
                    onPress={handleGoogleSignIn}
                    disabled={isGoogleLoading}
                >
                    {isGoogleLoading ? (
                        <ActivityIndicator color={theme.colors.text} />
                    ) : (
                        <>
                            <Ionicons name="logo-google" size={22} color="#EA4335" />
                            <Text style={[styles.googleButtonText, { color: theme.colors.text }]}>
                                Continue with Google
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.divider}>
                    <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
                    <Text style={[styles.dividerText, { color: theme.colors.textSecondary }]}>or</Text>
                    <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.colors.text }]}>Email</Text>
                        <View
                            style={[styles.inputContainer, { backgroundColor: theme.colors.surfaceSecondary }, errors.email && styles.inputError]}
                        >
                            <Ionicons name="mail-outline" size={20} color={theme.colors.textSecondary} />
                            <TextInput
                                style={[styles.input, { color: theme.colors.text }]}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Enter your email"
                                placeholderTextColor={theme.colors.textTertiary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.colors.text }]}>Password</Text>
                        <View
                            style={[styles.inputContainer, { backgroundColor: theme.colors.surfaceSecondary }, errors.password && styles.inputError]}
                        >
                            <Ionicons name="lock-closed-outline" size={20} color={theme.colors.textSecondary} />
                            <TextInput
                                style={[styles.input, { color: theme.colors.text }]}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Enter your password"
                                placeholderTextColor={theme.colors.textTertiary}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                    </View>

                    <TouchableOpacity
                        style={[styles.signInButton, isLoading && styles.signInButtonDisabled]}
                        onPress={handleSignIn}
                        disabled={isLoading || !isLoaded}
                    >
                        <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.signInGradient}>
                            {isLoading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.signInButtonText}>Sign In</Text>}
                        </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.signUpContainer}>
                        <Text style={[styles.signUpText, { color: theme.colors.textSecondary }]}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                            <Text style={[styles.signUpLink, { color: colors.primary }]}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
    closeButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', alignSelf: 'flex-end', marginBottom: spacing.lg },
    header: { alignItems: 'center', marginBottom: spacing.xl },
    iconContainer: { width: 80, height: 80, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg },
    title: { fontSize: typography.sizes['3xl'], fontWeight: '800', marginBottom: spacing.sm },
    subtitle: { fontSize: typography.sizes.md, textAlign: 'center', paddingHorizontal: spacing.lg },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.md,
        borderRadius: borderRadius.xl,
        borderWidth: 1.5,
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    googleButtonText: { fontSize: typography.sizes.md, fontWeight: '600' },
    divider: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
    dividerLine: { flex: 1, height: 1 },
    dividerText: { paddingHorizontal: spacing.md, fontSize: typography.sizes.sm },
    form: {},
    inputGroup: { marginBottom: spacing.md },
    label: { fontSize: typography.sizes.md, fontWeight: '600', marginBottom: spacing.sm },
    inputContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, height: 52, borderRadius: borderRadius.lg, gap: spacing.sm },
    inputError: { borderWidth: 1, borderColor: colors.error },
    input: { flex: 1, fontSize: typography.sizes.md },
    errorText: { color: colors.error, fontSize: typography.sizes.sm, marginTop: spacing.xs, marginLeft: spacing.xs },
    signInButton: { borderRadius: borderRadius.xl, overflow: 'hidden', marginTop: spacing.md, marginBottom: spacing.xl },
    signInButtonDisabled: { opacity: 0.7 },
    signInGradient: { paddingVertical: spacing.lg, alignItems: 'center' },
    signInButtonText: { color: colors.white, fontSize: typography.sizes.lg, fontWeight: '700' },
    signUpContainer: { flexDirection: 'row', justifyContent: 'center' },
    signUpText: { fontSize: typography.sizes.md },
    signUpLink: { fontSize: typography.sizes.md, fontWeight: '700' },
    backLink: { fontSize: typography.sizes.md, fontWeight: '600', textAlign: 'center' },
});

export default SignInScreen;

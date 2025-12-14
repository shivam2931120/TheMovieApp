import React, { useState } from 'react';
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
import { useSignUp } from '@clerk/clerk-expo';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, typography, colors, borderRadius } from '../styles/theme';
import type { AuthStackScreenProps } from '../types/navigation';

type Props = AuthStackScreenProps<'SignUp'>;

export function SignUpScreen({ navigation }: Props) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const rootNavigation = useNavigation();

    // Clerk hooks
    const { signUp, setActive, isLoaded } = useSignUp();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [pendingVerification, setPendingVerification] = useState(false);
    const [verificationCode, setVerificationCode] = useState('');
    const [errors, setErrors] = useState<{
        name?: string;
        email?: string;
        password?: string;
        confirmPassword?: string;
        code?: string;
    }>({});

    const validateForm = () => {
        const newErrors: typeof errors = {};

        if (!name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSignUp = async () => {
        if (!isLoaded || !signUp || !validateForm()) return;

        setIsLoading(true);
        try {
            await signUp.create({
                emailAddress: email.trim(),
                password,
                firstName: name.split(' ')[0],
                lastName: name.split(' ').slice(1).join(' ') || undefined,
            });

            // Send email verification code
            await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });

            setPendingVerification(true);
            Alert.alert(
                'Verification Email Sent',
                'Please check your email for a verification code.'
            );
        } catch (error: any) {
            console.error('Sign up error:', error);
            const errorMessage = error.errors?.[0]?.longMessage ||
                error.errors?.[0]?.message ||
                'Please try again later.';
            Alert.alert('Sign Up Failed', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify = async () => {
        if (!isLoaded || !signUp) return;

        if (!verificationCode.trim()) {
            setErrors({ code: 'Verification code is required' });
            return;
        }

        setIsLoading(true);
        try {
            const result = await signUp.attemptEmailAddressVerification({
                code: verificationCode,
            });

            console.log('Verification result:', result.status);

            if (result.status === 'complete') {
                await setActive({ session: result.createdSessionId });

                // Navigate back to main app
                rootNavigation.reset({
                    index: 0,
                    routes: [{ name: 'Main' as never }],
                });
            }
        } catch (error: any) {
            console.error('Verification error:', error);
            const errorMessage = error.errors?.[0]?.longMessage ||
                error.errors?.[0]?.message ||
                'Invalid verification code.';
            Alert.alert('Verification Failed', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        rootNavigation.goBack();
    };

    // Verification Code Screen
    if (pendingVerification) {
        return (
            <KeyboardAvoidingView
                style={[styles.container, { backgroundColor: theme.colors.background }]}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={[
                        styles.scrollContent,
                        { paddingTop: insets.top + spacing.xl },
                    ]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={handleClose}
                    >
                        <Ionicons name="close" size={28} color={theme.colors.text} />
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <LinearGradient
                            colors={[colors.success, '#10b981']}
                            style={styles.iconContainer}
                        >
                            <Ionicons name="mail-open" size={40} color={colors.white} />
                        </LinearGradient>
                        <Text style={[styles.title, { color: theme.colors.text }]}>
                            Verify Email
                        </Text>
                        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                            Enter the code sent to {email}
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: theme.colors.text }]}>Verification Code</Text>
                            <View
                                style={[
                                    styles.inputContainer,
                                    { backgroundColor: theme.colors.surfaceSecondary },
                                    errors.code && styles.inputError,
                                ]}
                            >
                                <Ionicons
                                    name="key-outline"
                                    size={20}
                                    color={theme.colors.textSecondary}
                                />
                                <TextInput
                                    style={[styles.input, { color: theme.colors.text, letterSpacing: 4 }]}
                                    value={verificationCode}
                                    onChangeText={setVerificationCode}
                                    placeholder="Enter 6-digit code"
                                    placeholderTextColor={theme.colors.textTertiary}
                                    keyboardType="number-pad"
                                    maxLength={6}
                                    textAlign="center"
                                />
                            </View>
                            {errors.code && <Text style={styles.errorText}>{errors.code}</Text>}
                        </View>

                        <TouchableOpacity
                            style={[styles.signUpButton, isLoading && styles.signUpButtonDisabled]}
                            onPress={handleVerify}
                            disabled={isLoading}
                        >
                            <LinearGradient
                                colors={[colors.success, '#10b981']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.signUpGradient}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color={colors.white} />
                                ) : (
                                    <Text style={styles.signUpButtonText}>Verify & Continue</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => setPendingVerification(false)}>
                            <Text style={[styles.backLink, { color: colors.primary }]}>
                                ← Back to sign up
                            </Text>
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
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: insets.top + spacing.xl },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Close Button */}
                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={handleClose}
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                >
                    <Ionicons name="close" size={28} color={theme.colors.text} />
                </TouchableOpacity>

                {/* Header */}
                <View style={styles.header}>
                    <LinearGradient
                        colors={[colors.accent, colors.accentDark]}
                        style={styles.iconContainer}
                    >
                        <Ionicons name="person-add" size={40} color={colors.white} />
                    </LinearGradient>
                    <Text style={[styles.title, { color: theme.colors.text }]}>
                        Create Account
                    </Text>
                    <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                        Join TheMovie to save your favorites
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Name */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.colors.text }]}>Full Name</Text>
                        <View
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.surfaceSecondary },
                                errors.name && styles.inputError,
                            ]}
                        >
                            <Ionicons
                                name="person-outline"
                                size={20}
                                color={theme.colors.textSecondary}
                            />
                            <TextInput
                                style={[styles.input, { color: theme.colors.text }]}
                                value={name}
                                onChangeText={setName}
                                placeholder="Enter your name"
                                placeholderTextColor={theme.colors.textTertiary}
                                autoCapitalize="words"
                                accessibilityLabel="Name input"
                            />
                        </View>
                        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                    </View>

                    {/* Email */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.colors.text }]}>Email</Text>
                        <View
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.surfaceSecondary },
                                errors.email && styles.inputError,
                            ]}
                        >
                            <Ionicons
                                name="mail-outline"
                                size={20}
                                color={theme.colors.textSecondary}
                            />
                            <TextInput
                                style={[styles.input, { color: theme.colors.text }]}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Enter your email"
                                placeholderTextColor={theme.colors.textTertiary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                accessibilityLabel="Email input"
                            />
                        </View>
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>

                    {/* Password */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.colors.text }]}>Password</Text>
                        <View
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.surfaceSecondary },
                                errors.password && styles.inputError,
                            ]}
                        >
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color={theme.colors.textSecondary}
                            />
                            <TextInput
                                style={[styles.input, { color: theme.colors.text }]}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Create a password (8+ chars)"
                                placeholderTextColor={theme.colors.textTertiary}
                                secureTextEntry={!showPassword}
                                accessibilityLabel="Password input"
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color={theme.colors.textSecondary}
                                />
                            </TouchableOpacity>
                        </View>
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.colors.text }]}>Confirm Password</Text>
                        <View
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.surfaceSecondary },
                                errors.confirmPassword && styles.inputError,
                            ]}
                        >
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color={theme.colors.textSecondary}
                            />
                            <TextInput
                                style={[styles.input, { color: theme.colors.text }]}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholder="Confirm your password"
                                placeholderTextColor={theme.colors.textTertiary}
                                secureTextEntry={!showPassword}
                                accessibilityLabel="Confirm password input"
                            />
                        </View>
                        {errors.confirmPassword && (
                            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                        )}
                    </View>

                    {/* Sign Up Button */}
                    <TouchableOpacity
                        style={[styles.signUpButton, isLoading && styles.signUpButtonDisabled]}
                        onPress={handleSignUp}
                        disabled={isLoading || !isLoaded}
                        accessibilityRole="button"
                        accessibilityLabel="Sign up"
                    >
                        <LinearGradient
                            colors={[colors.accent, colors.accentDark]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.signUpGradient}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.signUpButtonText}>Create Account</Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Sign In Link */}
                    <View style={styles.signInContainer}>
                        <Text style={[styles.signInText, { color: theme.colors.textSecondary }]}>
                            Already have an account?{' '}
                        </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
                            <Text style={[styles.signInLink, { color: colors.primary }]}>
                                Sign In
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing['3xl'],
    },
    closeButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'flex-end',
        marginBottom: spacing.lg,
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing['2xl'],
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        fontSize: typography.sizes['3xl'],
        fontWeight: '800',
        marginBottom: spacing.sm,
    },
    subtitle: {
        fontSize: typography.sizes.md,
        textAlign: 'center',
    },
    form: {},
    inputGroup: {
        marginBottom: spacing.md,
    },
    label: {
        fontSize: typography.sizes.md,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        height: 52,
        borderRadius: borderRadius.lg,
        gap: spacing.sm,
    },
    inputError: {
        borderWidth: 1,
        borderColor: colors.error,
    },
    input: {
        flex: 1,
        fontSize: typography.sizes.md,
    },
    errorText: {
        color: colors.error,
        fontSize: typography.sizes.sm,
        marginTop: spacing.xs,
        marginLeft: spacing.xs,
    },
    signUpButton: {
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        marginTop: spacing.lg,
        marginBottom: spacing.xl,
    },
    signUpButtonDisabled: {
        opacity: 0.7,
    },
    signUpGradient: {
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    signUpButtonText: {
        color: colors.white,
        fontSize: typography.sizes.lg,
        fontWeight: '700',
    },
    signInContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    signInText: {
        fontSize: typography.sizes.md,
    },
    signInLink: {
        fontSize: typography.sizes.md,
        fontWeight: '700',
    },
    backLink: {
        fontSize: typography.sizes.md,
        fontWeight: '600',
        textAlign: 'center',
    },
});

export default SignUpScreen;

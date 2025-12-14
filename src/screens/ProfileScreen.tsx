import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    StatusBar,
    Alert,
    Modal,
    TextInput,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useTheme } from '../contexts/ThemeContext';
import { useFavoritesContext } from '../store/FavoritesContext';
import { spacing, typography, colors, borderRadius, shadows } from '../styles/theme';
import type { MainTabScreenProps } from '../types/navigation';

type Props = MainTabScreenProps<'Profile'>;

export function ProfileScreen({ navigation }: Props) {
    const { theme, isDark, themeMode, toggleTheme } = useTheme();
    const insets = useSafeAreaInsets();
    const { favorites, watchlist, watched, ratings, profileImage, setProfileImage } = useFavoritesContext();

    // Edit profile state
    const [showEditModal, setShowEditModal] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);
    const [editName, setEditName] = useState('');
    const [editBio, setEditBio] = useState('');
    const [localProfileName, setLocalProfileName] = useState('');
    const [localBio, setLocalBio] = useState('');

    // File input ref for web
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // Clerk hooks
    let isSignedIn = false;
    let user: any = null;
    let signOut: (() => Promise<void>) | null = null;

    try {
        const auth = useAuth();
        const userHook = useUser();
        isSignedIn = auth.isSignedIn || false;
        user = userHook.user;
        signOut = auth.signOut;
    } catch (e) {
        // Clerk not configured
    }

    const handlePickImage = () => {
        if (Platform.OS === 'web') {
            // For web, use HTML file input
            if (fileInputRef.current) {
                fileInputRef.current.click();
            }
        } else {
            // For native, show action sheet
            Alert.alert(
                'Profile Photo',
                'Choose an option',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Choose from Library', onPress: pickFromLibrary },
                    { text: 'Remove Photo', style: 'destructive', onPress: () => setProfileImage(null) },
                ]
            );
        }
    };

    const handleWebImageChange = (event: any) => {
        const file = event.target?.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                setProfileImage(base64);
            };
            reader.readAsDataURL(file);
        }
    };

    const pickFromLibrary = async () => {
        try {
            const ImagePicker = await import('expo-image-picker');
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Please enable photo library access in settings.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                setProfileImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Image picker error:', error);
        }
    };

    const handleOpenEditProfile = () => {
        setEditName(localProfileName || (isSignedIn && user?.fullName) || 'Guest');
        setEditBio(localBio || '');
        setShowEditModal(true);
    };

    const handleSaveProfile = async () => {
        setLocalProfileName(editName);
        setLocalBio(editBio);
        setShowEditModal(false);

        // If using Clerk and signed in, could update Clerk user here
        // For now, just store locally
    };

    const handleSignOut = async () => {
        if (!signOut) return;

        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                            setLocalProfileName('');
                            setLocalBio('');
                            setProfileImage(null);
                            // Reset navigation to Auth screen to prevent going back
                            // Target the Root navigator (parent of Tab navigator)
                            navigation.getParent()?.reset({
                                index: 0,
                                routes: [{ name: 'Auth', params: { screen: 'SignIn' } }],
                            });
                        } catch (error) {
                            console.error('Sign out failed:', error);
                        }
                    },
                },
            ]
        );
    };

    const handleSignIn = () => {
        navigation.navigate('Auth', { screen: 'SignIn' });
    };

    const getThemeIcon = (): keyof typeof Ionicons.glyphMap => {
        switch (themeMode) {
            case 'light': return 'sunny';
            case 'dark': return 'moon';
            default: return 'phone-portrait-outline';
        }
    };

    const getThemeLabel = () => {
        switch (themeMode) {
            case 'light': return 'Light';
            case 'dark': return 'Dark';
            default: return 'System';
        }
    };

    const displayName = localProfileName || (isSignedIn && user?.fullName) || (isSignedIn && user?.firstName) || 'Guest';
    const avatarUri = profileImage || (isSignedIn && user?.imageUrl) || null;

    const MenuItem = ({
        icon,
        label,
        value,
        onPress,
        showChevron = true,
        destructive = false,
    }: {
        icon: keyof typeof Ionicons.glyphMap;
        label: string;
        value?: string;
        onPress?: () => void;
        showChevron?: boolean;
        destructive?: boolean;
    }) => (
        <TouchableOpacity
            style={[styles.menuItem, { backgroundColor: theme.colors.surface }]}
            onPress={onPress}
            disabled={!onPress}
        >
            <View style={[styles.menuIcon, { backgroundColor: destructive ? `${colors.error}20` : theme.colors.surfaceSecondary }]}>
                <Ionicons name={icon} size={20} color={destructive ? colors.error : colors.primary} />
            </View>
            <View style={styles.menuContent}>
                <Text style={[styles.menuLabel, { color: destructive ? colors.error : theme.colors.text }]}>{label}</Text>
                {value && <Text style={[styles.menuValue, { color: theme.colors.textSecondary }]}>{value}</Text>}
            </View>
            {showChevron && onPress && <Ionicons name="chevron-forward" size={20} color={theme.colors.textTertiary} />}
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            {/* Hidden file input for web */}
            {Platform.OS === 'web' && (
                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef as any}
                    onChange={handleWebImageChange}
                    style={{ display: 'none' }}
                />
            )}

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.lg }]}
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>

                {/* User Card */}
                <View style={[styles.userCard, shadows.md, { backgroundColor: theme.colors.surface }]}>
                    <TouchableOpacity onPress={handlePickImage} style={styles.avatarContainer}>
                        {avatarUri ? (
                            <Image source={{ uri: avatarUri }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                <Ionicons name="person" size={32} color={theme.colors.textSecondary} />
                            </View>
                        )}
                        <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
                            <Ionicons name="camera" size={12} color={colors.white} />
                        </View>
                    </TouchableOpacity>

                    <View style={styles.userInfo}>
                        <Text style={[styles.userName, { color: theme.colors.text }]}>{displayName}</Text>
                        {localBio ? (
                            <Text style={[styles.userBio, { color: theme.colors.textSecondary }]}>{localBio}</Text>
                        ) : isSignedIn && user ? (
                            <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>
                                {user.primaryEmailAddress?.emailAddress || ''}
                            </Text>
                        ) : (
                            <TouchableOpacity onPress={handleSignIn}>
                                <Text style={[styles.signInLink, { color: colors.primary }]}>Sign in to sync your data</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Stats */}
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <Text style={[styles.statValue, { color: colors.error }]}>{favorites.length}</Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Favorites</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <Text style={[styles.statValue, { color: colors.primary }]}>{watchlist.length}</Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Watchlist</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                        <Text style={[styles.statValue, { color: colors.success }]}>{watched.length}</Text>
                        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Watched</Text>
                    </View>
                </View>

                {/* Activity */}
                <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Activity</Text>
                <View style={styles.menuGroup}>
                    <MenuItem icon="stats-chart" label="View Stats & Achievements" onPress={() => navigation.navigate('Stats')} />
                    <MenuItem icon="star" label="Movies Rated" value={`${ratings.length} movies`} />
                    <MenuItem icon="eye" label="Movies Watched" value={`${watched.length} movies`} />
                </View>

                {/* Settings */}
                <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Settings</Text>
                <View style={styles.menuGroup}>
                    <MenuItem icon={getThemeIcon()} label="Appearance" value={getThemeLabel()} onPress={toggleTheme} />
                    <MenuItem icon="notifications-outline" label="Notifications" value="On" onPress={() => Alert.alert('Coming Soon', 'Notification settings will be available soon.')} />
                </View>

                {/* Account */}
                <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Account</Text>
                <View style={styles.menuGroup}>
                    <MenuItem icon="create-outline" label="Edit Profile" onPress={handleOpenEditProfile} />
                    {isSignedIn ? (
                        <MenuItem icon="log-out-outline" label="Sign Out" onPress={handleSignOut} destructive showChevron={false} />
                    ) : (
                        <MenuItem icon="log-in-outline" label="Sign In" onPress={handleSignIn} />
                    )}
                </View>

                {/* About */}
                <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>About</Text>
                <View style={styles.menuGroup}>
                    <MenuItem icon="information-circle-outline" label="About TheMovie" onPress={() => setShowAboutModal(true)} />
                </View>

                <Text style={[styles.version, { color: theme.colors.textTertiary }]}>TheMovie v1.0.0</Text>
                <View style={{ height: spacing['3xl'] }} />
            </ScrollView>

            {/* About Modal */}
            <Modal visible={showAboutModal} transparent animationType="fade">
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowAboutModal(false)}
                >
                    <View style={[styles.aboutModalContent, { backgroundColor: theme.colors.surface }]}>
                        <Text style={styles.aboutEmoji}>🎬</Text>
                        <Text style={[styles.aboutTitle, { color: theme.colors.text }]}>TheMovie ✨</Text>
                        <Text style={[styles.aboutText, { color: theme.colors.textSecondary }]}>
                            Hey there! 👋 I'm a college student and this is my fun passion project.
                        </Text>
                        <Text style={[styles.aboutText, { color: theme.colors.textSecondary }]}>
                            Built with love using React Native & Expo.
                        </Text>
                        <Text style={[styles.aboutVibeText, { color: colors.primary }]}>
                            🎨 Mostly vibe coded at 2am with coffee ☕
                        </Text>
                        <Text style={[styles.aboutText, { color: theme.colors.textSecondary }]}>
                            Hope you enjoy exploring movies as much as I do!!!
                        </Text>
                        <TouchableOpacity
                            style={[styles.aboutCloseButton, { backgroundColor: colors.primary }]}
                            onPress={() => setShowAboutModal(false)}
                        >
                            <Text style={styles.aboutCloseText}>Cool! 🎉</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Edit Profile Modal */}
            <Modal visible={showEditModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Edit Profile</Text>
                            <TouchableOpacity onPress={() => setShowEditModal(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {/* Avatar in modal */}
                        <TouchableOpacity onPress={handlePickImage} style={styles.modalAvatarContainer}>
                            {avatarUri ? (
                                <Image source={{ uri: avatarUri }} style={styles.modalAvatar} />
                            ) : (
                                <View style={[styles.modalAvatarPlaceholder, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                    <Ionicons name="person" size={40} color={theme.colors.textSecondary} />
                                </View>
                            )}
                            <View style={[styles.modalEditBadge, { backgroundColor: colors.primary }]}>
                                <Ionicons name="camera" size={16} color={colors.white} />
                            </View>
                        </TouchableOpacity>
                        <Text style={[styles.changePhotoText, { color: colors.primary }]}>Change Photo</Text>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>Display Name</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.colors.surfaceSecondary, color: theme.colors.text }]}
                                value={editName}
                                onChangeText={setEditName}
                                placeholder="Your name"
                                placeholderTextColor={theme.colors.textTertiary}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>Bio</Text>
                            <TextInput
                                style={[styles.input, styles.bioInput, { backgroundColor: theme.colors.surfaceSecondary, color: theme.colors.text }]}
                                value={editBio}
                                onChangeText={setEditBio}
                                placeholder="Tell us about yourself..."
                                placeholderTextColor={theme.colors.textTertiary}
                                multiline
                                numberOfLines={3}
                            />
                        </View>

                        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
                            <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.saveGradient}>
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingHorizontal: spacing.lg },
    title: { fontSize: typography.sizes['3xl'], fontWeight: '800', marginBottom: spacing.xl },
    userCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderRadius: borderRadius.xl, marginBottom: spacing.xl },
    avatarContainer: { position: 'relative' },
    avatar: { width: 70, height: 70, borderRadius: 35 },
    avatarPlaceholder: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center' },
    editBadge: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'white' },
    userInfo: { flex: 1, marginLeft: spacing.lg },
    userName: { fontSize: typography.sizes.xl, fontWeight: '700', marginBottom: spacing.xs },
    userEmail: { fontSize: typography.sizes.md },
    userBio: { fontSize: typography.sizes.sm },
    signInLink: { fontSize: typography.sizes.md, fontWeight: '600' },
    statsContainer: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing['2xl'] },
    statCard: { flex: 1, alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.lg },
    statValue: { fontSize: typography.sizes['2xl'], fontWeight: '800' },
    statLabel: { fontSize: typography.sizes.xs, marginTop: spacing.xs },
    sectionTitle: { fontSize: typography.sizes.sm, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm, marginLeft: spacing.xs },
    menuGroup: { borderRadius: borderRadius.lg, overflow: 'hidden', marginBottom: spacing.xl },
    menuItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.05)' },
    menuIcon: { width: 36, height: 36, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },
    menuContent: { flex: 1, marginLeft: spacing.md },
    menuLabel: { fontSize: typography.sizes.md, fontWeight: '500' },
    menuValue: { fontSize: typography.sizes.sm, marginTop: 2 },
    version: { textAlign: 'center', fontSize: typography.sizes.sm, marginTop: spacing.md },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'], padding: spacing.xl },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    modalTitle: { fontSize: typography.sizes.xl, fontWeight: '800' },
    modalAvatarContainer: { alignSelf: 'center', position: 'relative', marginBottom: spacing.xs },
    modalAvatar: { width: 100, height: 100, borderRadius: 50 },
    modalAvatarPlaceholder: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center' },
    modalEditBadge: { position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: 'white' },
    changePhotoText: { textAlign: 'center', fontSize: typography.sizes.sm, fontWeight: '600', marginBottom: spacing.lg },
    inputGroup: { marginBottom: spacing.lg },
    inputLabel: { fontSize: typography.sizes.sm, fontWeight: '600', marginBottom: spacing.sm },
    input: { height: 50, borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, fontSize: typography.sizes.md },
    bioInput: { height: 80, paddingTop: spacing.md, textAlignVertical: 'top' },
    saveButton: { borderRadius: borderRadius.xl, overflow: 'hidden', marginTop: spacing.sm },
    saveGradient: { paddingVertical: spacing.lg, alignItems: 'center' },
    saveButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
    aboutModalContent: { margin: spacing.xl, padding: spacing.xl, borderRadius: borderRadius['2xl'], alignItems: 'center' },
    aboutEmoji: { fontSize: 48, marginBottom: spacing.md },
    aboutTitle: { fontSize: typography.sizes['2xl'], fontWeight: '800', marginBottom: spacing.lg },
    aboutText: { fontSize: typography.sizes.md, textAlign: 'center', marginBottom: spacing.sm, lineHeight: 22 },
    aboutVibeText: { fontSize: typography.sizes.md, fontWeight: '600', textAlign: 'center', marginVertical: spacing.md },
    aboutCloseButton: { marginTop: spacing.lg, paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: borderRadius.xl },
    aboutCloseText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
});

export default ProfileScreen;

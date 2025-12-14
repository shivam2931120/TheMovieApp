import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    StatusBar,
    Dimensions,
    Share,
    Linking,
    ActivityIndicator,
    Modal,
    FlatList,
    Alert,
    TextInput,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '@clerk/clerk-expo';
import { useMovieDetails } from '../hooks/useMovies';
import { useFavoritesContext, MovieCollection } from '../store/FavoritesContext';
import { spacing, typography, colors, borderRadius } from '../styles/theme';
import type { RootStackScreenProps } from '../types/navigation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Props = RootStackScreenProps<'MovieDetail'>;

export function MovieDetailScreen({ navigation, route }: Props) {
    const { isSignedIn } = useAuth();
    const { movieId, title } = route.params;
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const {
        favorites,
        watchlist,
        watched,
        collections,
        toggleFavorite,
        toggleWatchlist,
        toggleWatched,
        getMovieRating,
        setMovieRating,
        addToCollection,
        isInCollection,
        saveNote,
        getNote,
    } = useFavoritesContext();

    const { data: movie, isLoading, isError } = useMovieDetails(movieId);

    const isFavorite = favorites.some(f => f.imdbID === movieId);
    const isInWatchlist = watchlist.some(w => w.imdbID === movieId);
    const isWatched = watched.some(w => w.imdbID === movieId);

    const savedRating = getMovieRating(movieId);
    const savedNote = getNote(movieId);

    const [userRating, setUserRating] = useState(savedRating);
    const [showCollectionModal, setShowCollectionModal] = useState(false);
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [noteText, setNoteText] = useState(savedNote);

    useEffect(() => {
        setNoteText(savedNote);
    }, [savedNote]);

    useEffect(() => {
        setUserRating(savedRating);
    }, [savedRating]);

    const handleShare = async () => {
        if (!movie) return;
        try {
            await Share.share({
                message: `Check out "${movie.Title}" (${movie.Year}) - IMDb: ${movie.imdbRating}/10`,
                title: movie.Title,
            });
        } catch (error) {
            console.log('Share error:', error);
        }
    };

    const handleWatchTrailer = () => {
        if (!movie) return;
        const searchQuery = encodeURIComponent(`${movie.Title} ${movie.Year} trailer`);
        Linking.openURL(`https://www.youtube.com/results?search_query=${searchQuery}`);
    };

    const handleToggleFavorite = () => {
        if (!isSignedIn) {
            Alert.alert('Sign In Required', 'Please sign in to add favorites', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
            ]);
            return;
        }
        if (!movie) return;

        toggleFavorite({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year,
            savedAt: new Date().toISOString(),
        });
    };

    const handleToggleWatchlist = () => {
        if (!isSignedIn) {
            Alert.alert('Sign In Required', 'Please sign in to modify your watchlist', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
            ]);
            return;
        }
        if (!movie) return;

        toggleWatchlist({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year,
            savedAt: new Date().toISOString(),
        });
    };

    const handleToggleWatched = () => {
        if (!isSignedIn) {
            Alert.alert('Sign In Required', 'Please sign in to track watched movies', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
            ]);
            return;
        }
        if (!movie) return;

        toggleWatched({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year,
            Runtime: movie.Runtime,
            savedAt: new Date().toISOString(),
        });
    };

    const handleRating = async (rating: number) => {
        if (!isSignedIn) {
            Alert.alert('Sign In Required', 'Please sign in to rate movies', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
            ]);
            return;
        }
        setUserRating(rating);
        await setMovieRating(movieId, rating);
    };

    const handleAddToCollection = async (collection: MovieCollection) => {
        if (!isSignedIn) {
            Alert.alert('Sign In Required', 'Please sign in to manage collections', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
            ]);
            return;
        }
        if (!movie) return;

        await addToCollection(collection.id, {
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year,
            savedAt: new Date().toISOString(),
        });
        setShowCollectionModal(false);
    };

    const handleSaveNote = async () => {
        if (!isSignedIn) {
            Alert.alert('Sign In Required', 'Please sign in to save notes', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => navigation.navigate('Auth', { screen: 'SignIn' }) }
            ]);
            return;
        }
        await saveNote(movieId, noteText);
        setShowNoteModal(false);
        Alert.alert('Success', 'Note saved successfully!');
    };

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
                    Loading movie details...
                </Text>
            </View>
        );
    }

    if (isError || !movie) {
        return (
            <View style={[styles.errorContainer, { backgroundColor: theme.colors.background }]}>
                <Ionicons name="alert-circle" size={64} color={colors.error} />
                <Text style={[styles.errorTitle, { color: theme.colors.text }]}>
                    Failed to load movie
                </Text>
                <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.retryButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Hero Image */}
                <View style={styles.heroContainer}>
                    <Image
                        source={{ uri: movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/500x750' }}
                        style={styles.heroImage}
                        resizeMode="cover"
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.7)', theme.colors.background]}
                        style={styles.heroGradient}
                    />

                    <TouchableOpacity
                        style={[styles.backButton, { top: insets.top + spacing.sm }]}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="chevron-back" size={28} color={colors.white} />
                    </TouchableOpacity>

                    <View style={styles.heroContent}>
                        <Text style={styles.heroTitle}>{movie.Title}</Text>
                        <View style={styles.heroMeta}>
                            <Text style={styles.heroYear}>{movie.Year}</Text>
                            <View style={styles.dot} />
                            <Text style={styles.heroRuntime}>{movie.Runtime}</Text>
                            <View style={styles.dot} />
                            <View style={styles.ratingBadge}>
                                <Ionicons name="star" size={14} color={colors.warning} />
                                <Text style={styles.ratingText}>{movie.imdbRating}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.content}>
                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
                            onPress={handleToggleFavorite}
                        >
                            <Ionicons
                                name={isFavorite ? 'heart' : 'heart-outline'}
                                size={22}
                                color={isFavorite ? colors.error : theme.colors.text}
                            />
                            <Text style={[styles.actionButtonText, { color: theme.colors.text }]}>
                                {isFavorite ? 'Liked' : 'Like'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
                            onPress={handleToggleWatchlist}
                        >
                            <Ionicons
                                name={isInWatchlist ? 'bookmark' : 'bookmark-outline'}
                                size={22}
                                color={isInWatchlist ? colors.primary : theme.colors.text}
                            />
                            <Text style={[styles.actionButtonText, { color: theme.colors.text }]}>
                                {isInWatchlist ? 'Saved' : 'Save'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: isWatched ? `${colors.success}20` : theme.colors.surface }]}
                            onPress={handleToggleWatched}
                        >
                            <Ionicons
                                name={isWatched ? 'checkmark-circle' : 'eye-outline'}
                                size={22}
                                color={isWatched ? colors.success : theme.colors.text}
                            />
                            <Text style={[styles.actionButtonText, { color: isWatched ? colors.success : theme.colors.text }]}>
                                {isWatched ? 'Watched' : 'Watch'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
                            onPress={() => setShowCollectionModal(true)}
                        >
                            <Ionicons name="folder-outline" size={22} color={colors.accent} />
                            <Text style={[styles.actionButtonText, { color: theme.colors.text }]}>Add</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
                            onPress={handleShare}
                        >
                            <Ionicons name="share-outline" size={22} color={theme.colors.text} />
                            <Text style={[styles.actionButtonText, { color: theme.colors.text }]}>Share</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Watch Trailer Button */}
                    <TouchableOpacity style={styles.trailerButton} onPress={handleWatchTrailer}>
                        <LinearGradient
                            colors={[colors.primary, colors.primaryDark]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.trailerGradient}
                        >
                            <Ionicons name="play-circle" size={24} color={colors.white} />
                            <Text style={styles.trailerButtonText}>Watch Trailer</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Genre Tags */}
                    {movie.Genre && (
                        <View style={styles.genreContainer}>
                            {movie.Genre.split(', ').map((genre, index) => (
                                <View key={index} style={[styles.genreTag, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                    <Text style={[styles.genreText, { color: theme.colors.text }]}>{genre}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Plot */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Synopsis</Text>
                        <Text style={[styles.plotText, { color: theme.colors.textSecondary }]}>{movie.Plot}</Text>
                    </View>

                    {/* Details Grid */}
                    <View style={styles.detailsGrid}>
                        <View style={[styles.detailCard, { backgroundColor: theme.colors.surface }]}>
                            <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Director</Text>
                            <Text style={[styles.detailValue, { color: theme.colors.text }]}>{movie.Director}</Text>
                        </View>
                        <View style={[styles.detailCard, { backgroundColor: theme.colors.surface }]}>
                            <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Writer</Text>
                            <Text style={[styles.detailValue, { color: theme.colors.text }]} numberOfLines={2}>
                                {movie.Writer}
                            </Text>
                        </View>
                    </View>

                    {/* Cast */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Cast</Text>
                        <Text style={[styles.castText, { color: theme.colors.textSecondary }]}>{movie.Actors}</Text>
                    </View>

                    {/* Additional Info */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Details</Text>
                        <View style={styles.infoRow}>
                            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Released:</Text>
                            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{movie.Released}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Language:</Text>
                            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{movie.Language}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Country:</Text>
                            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{movie.Country}</Text>
                        </View>
                        {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
                            <View style={styles.infoRow}>
                                <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Box Office:</Text>
                                <Text style={[styles.infoValue, { color: theme.colors.text }]}>{movie.BoxOffice}</Text>
                            </View>
                        )}
                    </View>

                    {/* Personal Notes Section */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>Personal Notes</Text>
                            <TouchableOpacity onPress={() => setShowNoteModal(true)}>
                                <Text style={[styles.editLink, { color: colors.primary }]}>{savedNote ? 'Edit' : 'Add'}</Text>
                            </TouchableOpacity>
                        </View>
                        {savedNote ? (
                            <View style={[styles.noteCard, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                <Text style={[styles.noteText, { color: theme.colors.text }]}>{savedNote}</Text>
                            </View>
                        ) : (
                            <Text style={[styles.emptyNoteText, { color: theme.colors.textTertiary }]}>No notes yet. Tap 'Add' to write one.</Text>
                        )}
                    </View>

                    {/* User Rating */}
                    <View style={[styles.ratingSection, { backgroundColor: theme.colors.surface }]}>
                        <Text style={[styles.ratingSectionTitle, { color: theme.colors.text }]}>
                            {userRating > 0 ? 'Your Rating' : 'Rate This Movie'}
                        </Text>
                        <View style={styles.starsContainer}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <TouchableOpacity key={star} onPress={() => handleRating(star)}>
                                    <Ionicons
                                        name={star <= userRating ? 'star' : 'star-outline'}
                                        size={40}
                                        color={star <= userRating ? colors.warning : theme.colors.textTertiary}
                                        style={styles.starIcon}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                        {userRating > 0 && (
                            <Text style={[styles.ratingFeedback, { color: colors.success }]}>✓ Rating saved!</Text>
                        )}
                    </View>

                    <View style={{ height: 100 }} />
                </View>
            </ScrollView>

            {/* Collection Picker Modal */}
            <Modal visible={showCollectionModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Add to Collection</Text>
                            <TouchableOpacity onPress={() => setShowCollectionModal(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {collections.length === 0 ? (
                            <View style={styles.emptyCollections}>
                                <Ionicons name="folder-outline" size={48} color={theme.colors.textTertiary} />
                                <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                                    No collections yet
                                </Text>
                                <Text style={[styles.emptyHint, { color: theme.colors.textTertiary }]}>
                                    Create collections in the "Saved" tab
                                </Text>
                            </View>
                        ) : (
                            <FlatList
                                data={collections}
                                keyExtractor={(item) => item.id}
                                renderItem={({ item }) => {
                                    const alreadyAdded = isInCollection(item.id, movieId);
                                    return (
                                        <TouchableOpacity
                                            style={[
                                                styles.collectionItem,
                                                { backgroundColor: theme.colors.surfaceSecondary },
                                                alreadyAdded && styles.collectionItemAdded,
                                            ]}
                                            onPress={() => !alreadyAdded && handleAddToCollection(item)}
                                            disabled={alreadyAdded}
                                        >
                                            <Text style={styles.collectionEmoji}>{item.emoji}</Text>
                                            <View style={styles.collectionInfo}>
                                                <Text style={[styles.collectionName, { color: theme.colors.text }]}>
                                                    {item.name}
                                                </Text>
                                                <Text style={[styles.collectionCount, { color: theme.colors.textSecondary }]}>
                                                    {item.movies.length} movies
                                                </Text>
                                            </View>
                                            {alreadyAdded ? (
                                                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                                            ) : (
                                                <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
                                            )}
                                        </TouchableOpacity>
                                    );
                                }}
                            />
                        )}
                    </View>
                </View>
            </Modal>

            {/* Note Edit Modal */}
            <Modal visible={showNoteModal} transparent animationType="slide">
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Personal Note</Text>
                            <TouchableOpacity onPress={() => setShowNoteModal(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={[
                                styles.noteInput,
                                {
                                    backgroundColor: theme.colors.surfaceSecondary,
                                    color: theme.colors.text,
                                    borderColor: theme.colors.border
                                }
                            ]}
                            multiline
                            placeholder="Write your thoughts about this movie..."
                            placeholderTextColor={theme.colors.textTertiary}
                            value={noteText}
                            onChangeText={setNoteText}
                            textAlignVertical="top"
                        />

                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: colors.primary }]}
                            onPress={handleSaveNote}
                        >
                            <Text style={styles.saveButtonText}>Save Note</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: spacing.md, fontSize: typography.sizes.md },
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    errorTitle: { fontSize: typography.sizes.xl, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.xl },
    retryButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.lg },
    retryButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '600' },
    scrollView: { flex: 1 },
    heroContainer: { height: SCREEN_WIDTH * 1.2, position: 'relative' },
    heroImage: { width: '100%', height: '100%' },
    heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' },
    backButton: { position: 'absolute', left: spacing.md, width: 44, height: 44, borderRadius: borderRadius.full, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    heroContent: { position: 'absolute', bottom: spacing.xl, left: spacing.lg, right: spacing.lg },
    heroTitle: { color: colors.white, fontSize: typography.sizes['2xl'], fontWeight: '800', marginBottom: spacing.sm, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
    heroMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    heroYear: { color: 'rgba(255,255,255,0.9)', fontSize: typography.sizes.md },
    heroRuntime: { color: 'rgba(255,255,255,0.9)', fontSize: typography.sizes.md },
    dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.5)' },
    ratingBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: borderRadius.md, gap: spacing.xs },
    ratingText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
    content: { paddingHorizontal: spacing.lg, marginTop: -spacing.md },
    actionButtons: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.lg },
    actionButton: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: borderRadius.lg, gap: 2 },
    actionButtonText: { fontSize: 9, fontWeight: '600' },
    trailerButton: { borderRadius: borderRadius.xl, overflow: 'hidden', marginBottom: spacing.lg },
    trailerGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, gap: spacing.sm },
    trailerButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
    genreContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
    genreTag: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full },
    genreText: { fontSize: typography.sizes.sm, fontWeight: '500' },
    section: { marginBottom: spacing.xl },
    sectionTitle: { fontSize: typography.sizes.lg, fontWeight: '700', marginBottom: spacing.sm },
    plotText: { fontSize: typography.sizes.md, lineHeight: 24 },
    detailsGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
    detailCard: { flex: 1, padding: spacing.md, borderRadius: borderRadius.lg },
    detailLabel: { fontSize: typography.sizes.xs, marginBottom: spacing.xs },
    detailValue: { fontSize: typography.sizes.sm, fontWeight: '600' },
    castText: { fontSize: typography.sizes.md, lineHeight: 24 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 0.5, borderBottomColor: 'rgba(128,128,128,0.2)' },
    infoLabel: { fontSize: typography.sizes.md },
    infoValue: { fontSize: typography.sizes.md, fontWeight: '500' },
    ratingSection: { padding: spacing.lg, borderRadius: borderRadius.xl, alignItems: 'center', marginBottom: spacing.lg },
    ratingSectionTitle: { fontSize: typography.sizes.lg, fontWeight: '700', marginBottom: spacing.md },
    starsContainer: { flexDirection: 'row', gap: spacing.sm },
    starIcon: { marginHorizontal: spacing.xs },
    ratingFeedback: { marginTop: spacing.sm, fontSize: typography.sizes.sm, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'], padding: spacing.xl, maxHeight: '60%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    modalTitle: { fontSize: typography.sizes.xl, fontWeight: '800' },
    emptyCollections: { alignItems: 'center', paddingVertical: spacing['3xl'] },
    emptyText: { fontSize: typography.sizes.md, marginTop: spacing.md },
    emptyHint: { fontSize: typography.sizes.sm, marginTop: spacing.xs },
    collectionItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.sm },
    collectionItemAdded: { opacity: 0.6 },
    collectionEmoji: { fontSize: 28, marginRight: spacing.md },
    collectionInfo: { flex: 1 },
    collectionName: { fontSize: typography.sizes.md, fontWeight: '600' },
    collectionCount: { fontSize: typography.sizes.sm },

    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    editLink: { fontSize: typography.sizes.sm, fontWeight: '600' },
    noteCard: { padding: spacing.md, borderRadius: borderRadius.lg },
    noteText: { fontSize: typography.sizes.md, lineHeight: 24 },
    emptyNoteText: { fontSize: typography.sizes.md, fontStyle: 'italic' },
    noteInput: { height: 150, padding: spacing.md, borderRadius: borderRadius.lg, borderWidth: 1, fontSize: typography.sizes.md, marginBottom: spacing.lg },
    saveButton: { padding: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center' },
    saveButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
});

export default MovieDetailScreen;

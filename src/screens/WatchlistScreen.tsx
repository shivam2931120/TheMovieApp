import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    StatusBar,
    Dimensions,
    Modal,
    TextInput,
    Alert,
    ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { useFavoritesContext, MovieCollection } from '../store/FavoritesContext';
import { spacing, typography, colors, borderRadius, shadows } from '../styles/theme';
import type { MainTabScreenProps } from '../types/navigation';
import type { SavedMovie } from '../types/movie';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Props = MainTabScreenProps<'Watchlist'>;

type TabType = 'favorites' | 'watchlist' | 'watched' | 'collections';

const EMOJI_OPTIONS = ['🎬', '🎥', '🍿', '🌙', '👻', '💀', '❤️', '🔥', '⭐', '🎭', '🦸', '🚀'];

export function WatchlistScreen({ navigation }: Props) {
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const {
        favorites, watchlist, watched, collections,
        removeFavorite, removeFromWatchlistFn, removeFromWatched,
        getMovieRating, shareWatchlist, shareFavorites, shareCollection,
        createCollection, deleteCollection, removeFromCollection
    } = useFavoritesContext();
    const [activeTab, setActiveTab] = useState<TabType>('favorites');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [selectedEmoji, setSelectedEmoji] = useState('🎬');

    const [selectedCollection, setSelectedCollection] = useState<MovieCollection | null>(null);
    const [showSurpriseModal, setShowSurpriseModal] = useState(false);
    const [surpriseMovie, setSurpriseMovie] = useState<SavedMovie | null>(null);

    const handleSurpriseMe = () => {
        const sourceList = activeTab === 'favorites' ? favorites : watchlist;
        if (sourceList.length === 0) {
            Alert.alert('Empty List', `Add movies to your ${activeTab} to use the picker!`);
            return;
        }
        const randomIndex = Math.floor(Math.random() * sourceList.length);
        setSurpriseMovie(sourceList[randomIndex]);
        setShowSurpriseModal(true);
    };

    const getActiveData = (): SavedMovie[] => {
        switch (activeTab) {
            case 'favorites':
                return favorites;
            case 'watchlist':
                return watchlist;
            case 'watched':
                return watched;
            case 'collections':
                return selectedCollection?.movies || [];
            default:
                return [];
        }
    };

    const handleRemove = async (imdbID: string) => {
        switch (activeTab) {
            case 'favorites':
                await removeFavorite(imdbID);
                break;
            case 'watchlist':
                await removeFromWatchlistFn(imdbID);
                break;
            case 'watched':
                await removeFromWatched(imdbID);
                break;
            case 'collections':
                if (selectedCollection) {
                    await removeFromCollection(selectedCollection.id, imdbID);
                }
                break;
        }
    };

    const handleMoviePress = (movie: SavedMovie) => {
        (navigation as any).navigate('MovieDetail', { movieId: movie.imdbID, title: movie.Title });
    };

    const handleShare = async () => {
        switch (activeTab) {
            case 'favorites':
                await shareFavorites();
                break;
            case 'watchlist':
                await shareWatchlist();
                break;
            case 'watched':
                // Could implement shareWatched similarly
                break;
            case 'collections':
                if (selectedCollection) {
                    await shareCollection(selectedCollection);
                }
                break;
        }
    };

    const handleCreateCollection = async () => {
        if (!newCollectionName.trim()) {
            Alert.alert('Error', 'Please enter a collection name');
            return;
        }
        await createCollection(newCollectionName.trim(), selectedEmoji);
        setNewCollectionName('');
        setSelectedEmoji('🎬');
        setShowCreateModal(false);
    };

    const handleDeleteCollection = (collection: MovieCollection) => {
        Alert.alert(
            'Delete Collection',
            `Are you sure you want to delete "${collection.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => deleteCollection(collection.id) },
            ]
        );
    };

    const data = getActiveData();

    const Tab = ({ type, icon, label, count }: { type: TabType; icon: keyof typeof Ionicons.glyphMap; label: string; count: number }) => (
        <TouchableOpacity
            style={[
                styles.tab,
                activeTab === type && { backgroundColor: `${colors.primary}15`, borderColor: colors.primary },
                { borderColor: theme.colors.border },
            ]}
            onPress={() => { setActiveTab(type); setSelectedCollection(null); }}
        >
            <Ionicons
                name={icon}
                size={18}
                color={activeTab === type ? colors.primary : theme.colors.textSecondary}
            />
            <Text
                style={[
                    styles.tabText,
                    { color: activeTab === type ? colors.primary : theme.colors.textSecondary },
                ]}
                numberOfLines={1}
            >
                {label}
            </Text>
            <View style={[styles.tabBadge, { backgroundColor: activeTab === type ? colors.primary : theme.colors.surfaceSecondary }]}>
                <Text style={[styles.tabBadgeText, { color: activeTab === type ? colors.white : theme.colors.textSecondary }]}>
                    {count}
                </Text>
            </View>
        </TouchableOpacity>
    );

    const renderMovie = ({ item }: { item: SavedMovie }) => {
        const rating = getMovieRating(item.imdbID);

        return (
            <TouchableOpacity
                style={[styles.movieCard, shadows.sm, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleMoviePress(item)}
                activeOpacity={0.8}
            >
                <Image
                    source={{ uri: item.Poster !== 'N/A' ? item.Poster : 'https://via.placeholder.com/100x150' }}
                    style={styles.poster}
                    resizeMode="cover"
                />
                <View style={styles.movieInfo}>
                    <Text style={[styles.movieTitle, { color: theme.colors.text }]} numberOfLines={2}>
                        {item.Title}
                    </Text>
                    <Text style={[styles.movieYear, { color: theme.colors.textSecondary }]}>
                        {item.Year}
                    </Text>
                    {(activeTab === 'watched' || activeTab === 'collections') && rating > 0 && (
                        <View style={styles.userRating}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Ionicons
                                    key={star}
                                    name={star <= rating ? 'star' : 'star-outline'}
                                    size={12}
                                    color={star <= rating ? colors.warning : theme.colors.textTertiary}
                                />
                            ))}
                        </View>
                    )}
                </View>
                <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleRemove(item.imdbID)}
                >
                    <Ionicons name="close-circle" size={24} color={colors.error} />
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    const renderCollection = ({ item }: { item: MovieCollection }) => (
        <TouchableOpacity
            style={[styles.collectionCard, { backgroundColor: theme.colors.surface }]}
            onPress={() => setSelectedCollection(item)}
            onLongPress={() => handleDeleteCollection(item)}
        >
            <Text style={styles.collectionEmoji}>{item.emoji}</Text>
            <Text style={[styles.collectionName, { color: theme.colors.text }]} numberOfLines={1}>
                {item.name}
            </Text>
            <Text style={[styles.collectionCount, { color: theme.colors.textSecondary }]}>
                {item.movies.length} movies
            </Text>
        </TouchableOpacity>
    );

    const EmptyState = () => {
        const getEmptyMessage = () => {
            if (activeTab === 'collections' && !selectedCollection) {
                return { icon: 'folder-outline' as const, title: 'No collections yet', subtitle: 'Create a collection to organize movies' };
            }
            switch (activeTab) {
                case 'favorites':
                    return { icon: 'heart-outline' as const, title: 'No favorites yet', subtitle: 'Movies you like will appear here' };
                case 'watchlist':
                    return { icon: 'bookmark-outline' as const, title: 'Watchlist is empty', subtitle: 'Save movies to watch later' };
                case 'watched':
                    return { icon: 'eye-outline' as const, title: 'No watched movies', subtitle: 'Movies you\'ve watched will appear here' };
                default:
                    return { icon: 'film-outline' as const, title: 'Empty collection', subtitle: 'Add movies to this collection' };
            }
        };

        const { icon, title, subtitle } = getEmptyMessage();

        return (
            <View style={styles.emptyContainer}>
                <View style={[styles.emptyIconContainer, { backgroundColor: theme.colors.surfaceSecondary }]}>
                    <Ionicons name={icon} size={48} color={theme.colors.textTertiary} />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>{title}</Text>
                <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text>
                {activeTab === 'collections' && !selectedCollection && (
                    <TouchableOpacity
                        style={styles.createButton}
                        onPress={() => setShowCreateModal(true)}
                    >
                        <Ionicons name="add" size={20} color={colors.white} />
                        <Text style={styles.createButtonText}>Create Collection</Text>
                    </TouchableOpacity>
                )}
                {activeTab !== 'collections' && (
                    <TouchableOpacity
                        style={styles.exploreButton}
                        onPress={() => navigation.navigate('Home')}
                    >
                        <Text style={styles.exploreButtonText}>Explore Movies</Text>
                    </TouchableOpacity>
                )}
            </View>
        );
    };


    // Render Surprise Button (Floating Action Button)
    const renderSurpriseButton = () => {
        if ((activeTab === 'watchlist' || activeTab === 'favorites') && !selectedCollection && data.length > 0) {
            return (
                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: colors.accent, shadowColor: colors.accent }]}
                    onPress={handleSurpriseMe}
                >
                    <Ionicons name="dice" size={28} color={colors.white} />
                </TouchableOpacity>
            );
        }
        return null;
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor="transparent"
                translucent
            />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
                <View style={styles.headerRow}>
                    <Text style={[styles.title, { color: theme.colors.text }]}>
                        {selectedCollection ? selectedCollection.name : 'My Movies'}
                    </Text>
                    <View style={styles.headerActions}>
                        {data.length > 0 && (
                            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                                <Ionicons name="share-outline" size={22} color={colors.primary} />
                            </TouchableOpacity>
                        )}
                        {activeTab === 'collections' && !selectedCollection && (
                            <TouchableOpacity style={styles.addButton} onPress={() => setShowCreateModal(true)}>
                                <Ionicons name="add-circle" size={26} color={colors.primary} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
                {selectedCollection && (
                    <TouchableOpacity style={styles.backButton} onPress={() => setSelectedCollection(null)}>
                        <Ionicons name="arrow-back" size={20} color={colors.primary} />
                        <Text style={[styles.backText, { color: colors.primary }]}>Back to collections</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Tabs */}
            {!selectedCollection && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabContainer}>
                    <Tab type="favorites" icon="heart" label="Favorites" count={favorites.length} />
                    <Tab type="watchlist" icon="bookmark" label="Watchlist" count={watchlist.length} />
                    <Tab type="watched" icon="checkmark-circle" label="Watched" count={watched.length} />
                    <Tab type="collections" icon="folder" label="Collections" count={collections.length} />
                </ScrollView>
            )}

            {/* Content */}
            {activeTab === 'collections' && !selectedCollection ? (
                collections.length === 0 ? (
                    <EmptyState />
                ) : (
                    <FlatList
                        data={collections}
                        keyExtractor={(item) => item.id}
                        renderItem={renderCollection}
                        numColumns={2}
                        contentContainerStyle={styles.collectionGrid}
                        columnWrapperStyle={styles.collectionRow}
                    />
                )
            ) : data.length === 0 ? (
                <EmptyState />
            ) : (
                <FlatList
                    data={data}
                    keyExtractor={(item) => item.imdbID}
                    renderItem={renderMovie}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Create Collection Modal */}
            <Modal visible={showCreateModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                        <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                            Create Collection
                        </Text>

                        <Text style={[styles.modalLabel, { color: theme.colors.textSecondary }]}>
                            Choose an emoji
                        </Text>
                        <View style={styles.emojiGrid}>
                            {EMOJI_OPTIONS.map((emoji) => (
                                <TouchableOpacity
                                    key={emoji}
                                    style={[
                                        styles.emojiOption,
                                        selectedEmoji === emoji && { backgroundColor: `${colors.primary}30`, borderColor: colors.primary },
                                        { borderColor: theme.colors.border }
                                    ]}
                                    onPress={() => setSelectedEmoji(emoji)}
                                >
                                    <Text style={styles.emojiText}>{emoji}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={[styles.modalLabel, { color: theme.colors.textSecondary }]}>
                            Collection name
                        </Text>
                        <TextInput
                            style={[styles.modalInput, { backgroundColor: theme.colors.surfaceSecondary, color: theme.colors.text }]}
                            placeholder="e.g., Horror Night"
                            placeholderTextColor={theme.colors.textTertiary}
                            value={newCollectionName}
                            onChangeText={setNewCollectionName}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton, { borderColor: theme.colors.border }]}
                                onPress={() => setShowCreateModal(false)}
                            >
                                <Text style={[styles.cancelButtonText, { color: theme.colors.text }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.confirmButton]} onPress={handleCreateCollection}>
                                <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.confirmGradient}>
                                    <Text style={styles.confirmButtonText}>Create</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Surprise Me Modal */}
            <Modal visible={showSurpriseModal} transparent animationType="fade">
                <View style={styles.surpriseOverlay}>
                    <View style={[styles.surpriseContent, { backgroundColor: theme.colors.surface }]}>
                        <LinearGradient
                            colors={[colors.accent, colors.primary]}
                            style={styles.surpriseHeader}
                        >
                            <Text style={styles.surpriseTitle}>🎲 Surprise Choice! 🍿</Text>
                        </LinearGradient>

                        {surpriseMovie && (
                            <View style={styles.surpriseBody}>
                                <Image
                                    source={{ uri: surpriseMovie.Poster !== 'N/A' ? surpriseMovie.Poster : 'https://via.placeholder.com/300x450' }}
                                    style={styles.surprisePoster}
                                    resizeMode="contain"
                                />
                                <Text style={[styles.surpriseMovieTitle, { color: theme.colors.text }]}>
                                    {surpriseMovie.Title}
                                </Text>
                                <Text style={[styles.surpriseYear, { color: theme.colors.textSecondary }]}>
                                    {surpriseMovie.Year}
                                </Text>

                                <TouchableOpacity
                                    style={[styles.surpriseButton, { backgroundColor: colors.primary }]}
                                    onPress={() => {
                                        setShowSurpriseModal(false);
                                        handleMoviePress(surpriseMovie);
                                    }}
                                >
                                    <Text style={styles.surpriseButtonText}>View Details</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.surpriseClose}
                                    onPress={() => setShowSurpriseModal(false)}
                                >
                                    <Text style={[styles.surpriseCloseText, { color: theme.colors.textSecondary }]}>
                                        Spin Again
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>

            {renderSurpriseButton()}
        </View >
    );
}

const COLLECTION_CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 3) / 2;

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: typography.sizes['3xl'], fontWeight: '800' },
    headerActions: { flexDirection: 'row', gap: spacing.sm },
    shareButton: { padding: spacing.xs },
    addButton: { padding: spacing.xs },
    backButton: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs, gap: spacing.xs },
    backText: { fontSize: typography.sizes.sm, fontWeight: '600' },
    tabScroll: { maxHeight: 50, marginBottom: spacing.md },
    tabContainer: { paddingHorizontal: spacing.lg, gap: spacing.sm },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        gap: spacing.xs,
    },
    tabText: { fontSize: 11, fontWeight: '600' },
    tabBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: borderRadius.full, minWidth: 20, alignItems: 'center' },
    tabBadgeText: { fontSize: 10, fontWeight: '700' },
    listContent: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
    movieCard: { flexDirection: 'row', padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.md },
    poster: { width: 65, height: 95, borderRadius: borderRadius.sm },
    movieInfo: { flex: 1, marginLeft: spacing.md, justifyContent: 'center' },
    movieTitle: { fontSize: typography.sizes.md, fontWeight: '600', marginBottom: spacing.xs },
    movieYear: { fontSize: typography.sizes.sm, marginBottom: spacing.xs },
    userRating: { flexDirection: 'row', marginTop: spacing.xs },
    removeButton: { justifyContent: 'center', paddingLeft: spacing.sm },
    collectionGrid: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
    collectionRow: { justifyContent: 'space-between', marginBottom: spacing.md },
    collectionCard: {
        width: COLLECTION_CARD_WIDTH,
        padding: spacing.lg,
        borderRadius: borderRadius.xl,
        alignItems: 'center',
    },
    collectionEmoji: { fontSize: 40, marginBottom: spacing.sm },
    collectionName: { fontSize: typography.sizes.md, fontWeight: '700', marginBottom: spacing.xs, textAlign: 'center' },
    collectionCount: { fontSize: typography.sizes.sm },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl },
    emptyIconContainer: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg },
    emptyTitle: { fontSize: typography.sizes.xl, fontWeight: '700', marginBottom: spacing.sm },
    emptySubtitle: { fontSize: typography.sizes.md, textAlign: 'center', marginBottom: spacing.xl },
    exploreButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.xl },
    exploreButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
    createButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.xl, gap: spacing.xs },
    createButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'], padding: spacing.xl },
    modalTitle: { fontSize: typography.sizes.xl, fontWeight: '800', marginBottom: spacing.lg, textAlign: 'center' },
    modalLabel: { fontSize: typography.sizes.sm, fontWeight: '600', marginBottom: spacing.sm },
    emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
    emojiOption: { width: 48, height: 48, borderRadius: borderRadius.md, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
    emojiText: { fontSize: 24 },
    modalInput: { height: 50, borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, fontSize: typography.sizes.md, marginBottom: spacing.xl },
    modalButtons: { flexDirection: 'row', gap: spacing.md },
    modalButton: { flex: 1, borderRadius: borderRadius.xl, overflow: 'hidden' },
    cancelButton: { borderWidth: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: spacing.md },
    cancelButtonText: { fontSize: typography.sizes.md, fontWeight: '600' },
    confirmButton: {},
    confirmGradient: { paddingVertical: spacing.md, alignItems: 'center' },
    confirmButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },


    // FAB
    fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4 },

    // Surprise Modal
    surpriseOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    surpriseContent: { width: '100%', borderRadius: borderRadius['2xl'], overflow: 'hidden', alignItems: 'center' },
    surpriseHeader: { width: '100%', paddingVertical: spacing.lg, alignItems: 'center' },
    surpriseTitle: { color: colors.white, fontSize: typography.sizes.xl, fontWeight: '800' },
    surpriseBody: { padding: spacing.xl, alignItems: 'center', width: '100%' },
    surprisePoster: { width: 140, height: 210, borderRadius: borderRadius.lg, marginBottom: spacing.md },
    surpriseMovieTitle: { fontSize: typography.sizes.lg, fontWeight: '700', textAlign: 'center', marginBottom: spacing.xs },
    surpriseYear: { fontSize: typography.sizes.md, marginBottom: spacing.lg },
    surpriseButton: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.xl, width: '100%', alignItems: 'center', marginBottom: spacing.md },
    surpriseButtonText: { color: colors.white, fontSize: typography.sizes.md, fontWeight: '700' },
    surpriseClose: { padding: spacing.sm },
    surpriseCloseText: { fontSize: typography.sizes.sm, fontWeight: '600' },
});

export default WatchlistScreen;

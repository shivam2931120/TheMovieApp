import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedMovie, LocalReview } from '../types/movie';

// Storage keys
const STORAGE_KEYS = {
    FAVORITES: '@movie_explorer_favorites',
    WATCHLIST: '@movie_explorer_watchlist',
    REVIEWS: '@movie_explorer_reviews',
    RECENT_SEARCHES: '@movie_explorer_recent_searches',
    SETTINGS: '@movie_explorer_settings',
};

// Generic storage operations
async function getItem<T>(key: string, defaultValue: T): Promise<T> {
    try {
        const value = await AsyncStorage.getItem(key);
        return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
        console.error(`Error reading ${key}:`, error);
        return defaultValue;
    }
}

async function setItem<T>(key: string, value: T): Promise<void> {
    try {
        await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error saving ${key}:`, error);
        throw error;
    }
}

// Favorites operations
export async function getFavorites(): Promise<SavedMovie[]> {
    return getItem<SavedMovie[]>(STORAGE_KEYS.FAVORITES, []);
}

export async function addToFavorites(movie: SavedMovie): Promise<void> {
    const favorites = await getFavorites();
    const exists = favorites.some((m) => m.imdbID === movie.imdbID);
    if (!exists) {
        favorites.unshift({ ...movie, savedAt: new Date().toISOString() });
        await setItem(STORAGE_KEYS.FAVORITES, favorites);
    }
}

export async function removeFromFavorites(imdbID: string): Promise<void> {
    const favorites = await getFavorites();
    const filtered = favorites.filter((m) => m.imdbID !== imdbID);
    await setItem(STORAGE_KEYS.FAVORITES, filtered);
}

export async function isFavorite(imdbID: string): Promise<boolean> {
    const favorites = await getFavorites();
    return favorites.some((m) => m.imdbID === imdbID);
}

// Watchlist operations
export async function getWatchlist(): Promise<SavedMovie[]> {
    return getItem<SavedMovie[]>(STORAGE_KEYS.WATCHLIST, []);
}

export async function addToWatchlist(movie: SavedMovie): Promise<void> {
    const watchlist = await getWatchlist();
    const exists = watchlist.some((m) => m.imdbID === movie.imdbID);
    if (!exists) {
        watchlist.unshift({ ...movie, savedAt: new Date().toISOString() });
        await setItem(STORAGE_KEYS.WATCHLIST, watchlist);
    }
}

export async function removeFromWatchlist(imdbID: string): Promise<void> {
    const watchlist = await getWatchlist();
    const filtered = watchlist.filter((m) => m.imdbID !== imdbID);
    await setItem(STORAGE_KEYS.WATCHLIST, filtered);
}

export async function isInWatchlist(imdbID: string): Promise<boolean> {
    const watchlist = await getWatchlist();
    return watchlist.some((m) => m.imdbID === imdbID);
}

// Review operations
export async function getReviews(): Promise<LocalReview[]> {
    return getItem<LocalReview[]>(STORAGE_KEYS.REVIEWS, []);
}

export async function getReviewForMovie(movieId: string): Promise<LocalReview | null> {
    const reviews = await getReviews();
    return reviews.find((r) => r.movieId === movieId) || null;
}

export async function saveReview(review: Omit<LocalReview, 'id' | 'createdAt' | 'updatedAt'>): Promise<LocalReview> {
    const reviews = await getReviews();
    const existingIndex = reviews.findIndex((r) => r.movieId === review.movieId);

    const now = new Date().toISOString();
    const newReview: LocalReview = {
        ...review,
        id: existingIndex >= 0 ? reviews[existingIndex].id : `review_${Date.now()}`,
        createdAt: existingIndex >= 0 ? reviews[existingIndex].createdAt : now,
        updatedAt: now,
    };

    if (existingIndex >= 0) {
        reviews[existingIndex] = newReview;
    } else {
        reviews.unshift(newReview);
    }

    await setItem(STORAGE_KEYS.REVIEWS, reviews);
    return newReview;
}

export async function deleteReview(reviewId: string): Promise<void> {
    const reviews = await getReviews();
    const filtered = reviews.filter((r) => r.id !== reviewId);
    await setItem(STORAGE_KEYS.REVIEWS, filtered);
}

// Recent searches
export async function getRecentSearches(): Promise<string[]> {
    return getItem<string[]>(STORAGE_KEYS.RECENT_SEARCHES, []);
}

export async function addRecentSearch(query: string): Promise<void> {
    const searches = await getRecentSearches();
    const filtered = searches.filter((s) => s.toLowerCase() !== query.toLowerCase());
    filtered.unshift(query);
    const limited = filtered.slice(0, 10); // Keep only 10 recent searches
    await setItem(STORAGE_KEYS.RECENT_SEARCHES, limited);
}

export async function clearRecentSearches(): Promise<void> {
    await setItem(STORAGE_KEYS.RECENT_SEARCHES, []);
}

// Settings
export interface AppSettings {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    autoplay: boolean;
}

const defaultSettings: AppSettings = {
    theme: 'system',
    notifications: true,
    autoplay: false,
};

export async function getSettings(): Promise<AppSettings> {
    return getItem<AppSettings>(STORAGE_KEYS.SETTINGS, defaultSettings);
}

export async function updateSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    const current = await getSettings();
    const updated = { ...current, ...settings };
    await setItem(STORAGE_KEYS.SETTINGS, updated);
    return updated;
}

// Clear all data
export async function clearAllData(): Promise<void> {
    try {
        await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    } catch (error) {
        console.error('Error clearing data:', error);
        throw error;
    }
}

export default {
    getFavorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    getReviews,
    getReviewForMovie,
    saveReview,
    deleteReview,
    getRecentSearches,
    addRecentSearch,
    clearRecentSearches,
    getSettings,
    updateSettings,
    clearAllData,
};

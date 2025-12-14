import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Share } from 'react-native';
import { SavedMovie } from '../types/movie';
import {
    getFavorites,
    addToFavorites,
    removeFromFavorites,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
} from '../services/storage';

// Storage keys
const WATCHED_KEY = '@movie_explorer_watched';
const RATINGS_KEY = '@movie_explorer_ratings';
const PROFILE_IMAGE_KEY = '@movie_explorer_profile_image';
const COLLECTIONS_KEY = '@movie_explorer_collections';
const NOTES_KEY = '@movie_explorer_notes';

// Types
interface MovieRating {
    imdbID: string;
    rating: number;
    ratedAt: string;
}

export interface MovieCollection {
    id: string;
    name: string;
    emoji: string;
    movies: SavedMovie[];
    createdAt: string;
}

interface FavoritesContextType {
    // Favorites
    favorites: SavedMovie[];
    addFavorite: (movie: SavedMovie) => Promise<void>;
    removeFavorite: (imdbID: string) => Promise<void>;
    toggleFavorite: (movie: SavedMovie) => Promise<void>;
    isFavorite: (imdbID: string) => boolean;

    // Watchlist
    watchlist: SavedMovie[];
    addToWatchlistFn: (movie: SavedMovie) => Promise<void>;
    removeFromWatchlistFn: (imdbID: string) => Promise<void>;
    toggleWatchlist: (movie: SavedMovie) => Promise<void>;
    isInWatchlist: (imdbID: string) => boolean;

    // Watched
    watched: SavedMovie[];
    addToWatched: (movie: SavedMovie) => Promise<void>;
    removeFromWatched: (imdbID: string) => Promise<void>;
    toggleWatched: (movie: SavedMovie) => Promise<void>;
    isWatched: (imdbID: string) => boolean;

    // Ratings
    ratings: MovieRating[];
    setMovieRating: (imdbID: string, rating: number) => Promise<void>;
    getMovieRating: (imdbID: string) => number;

    // Profile image
    profileImage: string | null;
    setProfileImage: (uri: string | null) => Promise<void>;

    // Collections
    collections: MovieCollection[];
    createCollection: (name: string, emoji: string) => Promise<MovieCollection>;
    deleteCollection: (id: string) => Promise<void>;
    addToCollection: (collectionId: string, movie: SavedMovie) => Promise<void>;
    removeFromCollection: (collectionId: string, imdbID: string) => Promise<void>;
    isInCollection: (collectionId: string, imdbID: string) => boolean;

    // Sharing
    shareWatchlist: () => Promise<void>;
    shareFavorites: () => Promise<void>;
    shareCollection: (collection: MovieCollection) => Promise<void>;

    // Notes
    notes: Record<string, string>;
    saveNote: (imdbID: string, text: string) => Promise<void>;
    deleteNote: (imdbID: string) => Promise<void>;
    getNote: (imdbID: string) => string;

    // Loading state
    isLoading: boolean;
    refresh: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

interface FavoritesProviderProps {
    children: ReactNode;
}

export function FavoritesProvider({ children }: FavoritesProviderProps) {
    const [favorites, setFavorites] = useState<SavedMovie[]>([]);
    const [watchlist, setWatchlist] = useState<SavedMovie[]>([]);
    const [watched, setWatched] = useState<SavedMovie[]>([]);
    const [ratings, setRatings] = useState<MovieRating[]>([]);
    const [profileImage, setProfileImageState] = useState<string | null>(null);
    const [collections, setCollections] = useState<MovieCollection[]>([]);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(true);

    // Load data on mount
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const [favs, watch, watchedMovies, ratingsData, profileImg, collectionsData, notesData] = await Promise.all([
                getFavorites(),
                getWatchlist(),
                AsyncStorage.getItem(WATCHED_KEY),
                AsyncStorage.getItem(RATINGS_KEY),
                AsyncStorage.getItem(PROFILE_IMAGE_KEY),
                AsyncStorage.getItem(COLLECTIONS_KEY),
                AsyncStorage.getItem(NOTES_KEY),
            ]);
            setFavorites(favs);
            setWatchlist(watch);
            setWatched(watchedMovies ? JSON.parse(watchedMovies) : []);
            setRatings(ratingsData ? JSON.parse(ratingsData) : []);
            setProfileImageState(profileImg);
            setCollections(collectionsData ? JSON.parse(collectionsData) : []);
            setNotes(notesData ? JSON.parse(notesData) : {});
        } catch (error) {
            console.error('Failed to load saved movies:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Favorites operations
    const addFavorite = useCallback(async (movie: SavedMovie) => {
        await addToFavorites(movie);
        setFavorites((prev) => [
            { ...movie, savedAt: new Date().toISOString() },
            ...prev.filter((m) => m.imdbID !== movie.imdbID),
        ]);
    }, []);

    const removeFavorite = useCallback(async (imdbID: string) => {
        await removeFromFavorites(imdbID);
        setFavorites((prev) => prev.filter((m) => m.imdbID !== imdbID));
    }, []);

    const toggleFavorite = useCallback(async (movie: SavedMovie) => {
        const exists = favorites.some((m) => m.imdbID === movie.imdbID);
        if (exists) {
            await removeFavorite(movie.imdbID);
        } else {
            await addFavorite(movie);
        }
    }, [favorites, addFavorite, removeFavorite]);

    const isFavorite = useCallback((imdbID: string) => {
        return favorites.some((m) => m.imdbID === imdbID);
    }, [favorites]);

    // Watchlist operations
    const addToWatchlistFn = useCallback(async (movie: SavedMovie) => {
        await addToWatchlist(movie);
        setWatchlist((prev) => [
            { ...movie, savedAt: new Date().toISOString() },
            ...prev.filter((m) => m.imdbID !== movie.imdbID),
        ]);
    }, []);

    const removeFromWatchlistFn = useCallback(async (imdbID: string) => {
        await removeFromWatchlist(imdbID);
        setWatchlist((prev) => prev.filter((m) => m.imdbID !== imdbID));
    }, []);

    const toggleWatchlist = useCallback(async (movie: SavedMovie) => {
        const exists = watchlist.some((m) => m.imdbID === movie.imdbID);
        if (exists) {
            await removeFromWatchlistFn(movie.imdbID);
        } else {
            await addToWatchlistFn(movie);
        }
    }, [watchlist, addToWatchlistFn, removeFromWatchlistFn]);

    const isInWatchlist = useCallback((imdbID: string) => {
        return watchlist.some((m) => m.imdbID === imdbID);
    }, [watchlist]);

    // Watched operations
    const addToWatched = useCallback(async (movie: SavedMovie) => {
        const updatedWatched = [
            { ...movie, savedAt: new Date().toISOString() },
            ...watched.filter((m) => m.imdbID !== movie.imdbID),
        ];
        await AsyncStorage.setItem(WATCHED_KEY, JSON.stringify(updatedWatched));
        setWatched(updatedWatched);
    }, [watched]);

    const removeFromWatched = useCallback(async (imdbID: string) => {
        const updatedWatched = watched.filter((m) => m.imdbID !== imdbID);
        await AsyncStorage.setItem(WATCHED_KEY, JSON.stringify(updatedWatched));
        setWatched(updatedWatched);
    }, [watched]);

    const toggleWatched = useCallback(async (movie: SavedMovie) => {
        const exists = watched.some((m) => m.imdbID === movie.imdbID);
        if (exists) {
            await removeFromWatched(movie.imdbID);
        } else {
            await addToWatched(movie);
        }
    }, [watched, addToWatched, removeFromWatched]);

    const isWatched = useCallback((imdbID: string) => {
        return watched.some((m) => m.imdbID === imdbID);
    }, [watched]);

    // Ratings operations
    const setMovieRating = useCallback(async (imdbID: string, rating: number) => {
        const newRating: MovieRating = {
            imdbID,
            rating,
            ratedAt: new Date().toISOString(),
        };
        const updatedRatings = [
            newRating,
            ...ratings.filter((r) => r.imdbID !== imdbID),
        ];
        await AsyncStorage.setItem(RATINGS_KEY, JSON.stringify(updatedRatings));
        setRatings(updatedRatings);
    }, [ratings]);

    const getMovieRating = useCallback((imdbID: string) => {
        const rating = ratings.find((r) => r.imdbID === imdbID);
        return rating?.rating || 0;
    }, [ratings]);

    // Profile image
    const setProfileImage = useCallback(async (uri: string | null) => {
        if (uri) {
            await AsyncStorage.setItem(PROFILE_IMAGE_KEY, uri);
        } else {
            await AsyncStorage.removeItem(PROFILE_IMAGE_KEY);
        }
        setProfileImageState(uri);
    }, []);

    // Collections operations
    const createCollection = useCallback(async (name: string, emoji: string): Promise<MovieCollection> => {
        const newCollection: MovieCollection = {
            id: `collection_${Date.now()}`,
            name,
            emoji,
            movies: [],
            createdAt: new Date().toISOString(),
        };
        const updatedCollections = [...collections, newCollection];
        await AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(updatedCollections));
        setCollections(updatedCollections);
        return newCollection;
    }, [collections]);

    const deleteCollection = useCallback(async (id: string) => {
        const updatedCollections = collections.filter((c) => c.id !== id);
        await AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(updatedCollections));
        setCollections(updatedCollections);
    }, [collections]);

    const addToCollection = useCallback(async (collectionId: string, movie: SavedMovie) => {
        const updatedCollections = collections.map((c) => {
            if (c.id === collectionId) {
                const movieExists = c.movies.some((m) => m.imdbID === movie.imdbID);
                if (!movieExists) {
                    return {
                        ...c,
                        movies: [{ ...movie, savedAt: new Date().toISOString() }, ...c.movies],
                    };
                }
            }
            return c;
        });
        await AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(updatedCollections));
        setCollections(updatedCollections);
    }, [collections]);

    const removeFromCollection = useCallback(async (collectionId: string, imdbID: string) => {
        const updatedCollections = collections.map((c) => {
            if (c.id === collectionId) {
                return {
                    ...c,
                    movies: c.movies.filter((m) => m.imdbID !== imdbID),
                };
            }
            return c;
        });
        await AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(updatedCollections));
        setCollections(updatedCollections);
    }, [collections]);

    const isInCollection = useCallback((collectionId: string, imdbID: string) => {
        const collection = collections.find((c) => c.id === collectionId);
        return collection?.movies.some((m) => m.imdbID === imdbID) || false;
    }, [collections]);

    // Sharing operations
    const shareWatchlist = useCallback(async () => {
        if (watchlist.length === 0) {
            return;
        }
        const movieList = watchlist.map((m, i) => `${i + 1}. ${m.Title} (${m.Year})`).join('\n');
        const message = `🎬 *My Movie Watchlist* on TheMovie\n\n${movieList}\n\n✨ Build your own list on TheMovie app! 🍿`;

        try {
            await Share.share({ message, title: 'My Watchlist' });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    }, [watchlist]);

    const shareFavorites = useCallback(async () => {
        if (favorites.length === 0) {
            return;
        }
        const movieList = favorites.map((m, i) => `${i + 1}. ${m.Title} (${m.Year})`).join('\n');
        const message = `❤️ *My Favorite Movies* on TheMovie\n\n${movieList}\n\n✨ Discovered on TheMovie app! 🍿`;

        try {
            await Share.share({ message, title: 'My Favorites' });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    }, [favorites]);

    const shareCollection = useCallback(async (collection: MovieCollection) => {
        if (collection.movies.length === 0) {
            return;
        }
        const movieList = collection.movies.map((m, i) => `${i + 1}. ${m.Title} (${m.Year})`).join('\n');
        const message = `${collection.emoji} *${collection.name}* Collection\n\n${movieList}\n\n✨ Shared via TheMovie app! 🍿`;

        try {
            await Share.share({ message, title: collection.name });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    }, []);

    // Notes operations
    const saveNote = useCallback(async (imdbID: string, text: string) => {
        const newNotes = { ...notes, [imdbID]: text };
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(newNotes));
        setNotes(newNotes);
    }, [notes]);

    const deleteNote = useCallback(async (imdbID: string) => {
        const newNotes = { ...notes };
        delete newNotes[imdbID];
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(newNotes));
        setNotes(newNotes);
    }, [notes]);

    const getNote = useCallback((imdbID: string) => {
        return notes[imdbID] || '';
    }, [notes]);

    return (
        <FavoritesContext.Provider
            value={{
                favorites,
                addFavorite,
                removeFavorite,
                toggleFavorite,
                isFavorite,
                watchlist,
                addToWatchlistFn,
                removeFromWatchlistFn,
                toggleWatchlist,
                isInWatchlist,
                watched,
                addToWatched,
                removeFromWatched,
                toggleWatched,
                isWatched,
                ratings,
                setMovieRating,
                getMovieRating,
                profileImage,
                setProfileImage,
                collections,
                createCollection,
                deleteCollection,
                addToCollection,
                removeFromCollection,
                isInCollection,
                shareWatchlist,
                shareFavorites,
                shareCollection,
                notes,
                saveNote,
                deleteNote,
                getNote,
                isLoading,
                refresh: loadData,
            }}
        >
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavoritesContext(): FavoritesContextType {
    const context = useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error('useFavoritesContext must be used within a FavoritesProvider');
    }
    return context;
}

export default FavoritesContext;

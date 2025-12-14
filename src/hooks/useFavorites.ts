import { useState, useEffect, useCallback } from 'react';
import { SavedMovie } from '../types/movie';
import {
    getFavorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite as checkIsFavorite,
} from '../services/storage';

/**
 * Hook to manage favorites list
 */
export function useFavorites() {
    const [favorites, setFavorites] = useState<SavedMovie[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load favorites on mount
    useEffect(() => {
        loadFavorites();
    }, []);

    const loadFavorites = async () => {
        try {
            setIsLoading(true);
            const data = await getFavorites();
            setFavorites(data);
        } catch (error) {
            console.error('Failed to load favorites:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const addFavorite = useCallback(async (movie: SavedMovie) => {
        try {
            await addToFavorites(movie);
            await loadFavorites();
        } catch (error) {
            console.error('Failed to add favorite:', error);
            throw error;
        }
    }, []);

    const removeFavorite = useCallback(async (imdbID: string) => {
        try {
            await removeFromFavorites(imdbID);
            await loadFavorites();
        } catch (error) {
            console.error('Failed to remove favorite:', error);
            throw error;
        }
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

    return {
        favorites,
        isLoading,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        isFavorite,
        refresh: loadFavorites,
    };
}

/**
 * Hook to check and toggle favorite status for a single movie
 */
export function useFavoriteStatus(imdbID: string) {
    const [isFavorite, setIsFavorite] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkStatus();
    }, [imdbID]);

    const checkStatus = async () => {
        try {
            setIsLoading(true);
            const status = await checkIsFavorite(imdbID);
            setIsFavorite(status);
        } catch (error) {
            console.error('Failed to check favorite status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggle = async (movie: SavedMovie) => {
        try {
            if (isFavorite) {
                await removeFromFavorites(imdbID);
                setIsFavorite(false);
            } else {
                await addToFavorites(movie);
                setIsFavorite(true);
            }
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
            throw error;
        }
    };

    return {
        isFavorite,
        isLoading,
        toggle,
        refresh: checkStatus,
    };
}

export default useFavorites;

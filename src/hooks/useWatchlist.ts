import { useState, useEffect, useCallback } from 'react';
import { SavedMovie } from '../types/movie';
import {
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist as checkIsInWatchlist,
} from '../services/storage';

/**
 * Hook to manage watchlist
 */
export function useWatchlist() {
    const [watchlist, setWatchlist] = useState<SavedMovie[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load watchlist on mount
    useEffect(() => {
        loadWatchlist();
    }, []);

    const loadWatchlist = async () => {
        try {
            setIsLoading(true);
            const data = await getWatchlist();
            setWatchlist(data);
        } catch (error) {
            console.error('Failed to load watchlist:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const addToList = useCallback(async (movie: SavedMovie) => {
        try {
            await addToWatchlist(movie);
            await loadWatchlist();
        } catch (error) {
            console.error('Failed to add to watchlist:', error);
            throw error;
        }
    }, []);

    const removeFromList = useCallback(async (imdbID: string) => {
        try {
            await removeFromWatchlist(imdbID);
            await loadWatchlist();
        } catch (error) {
            console.error('Failed to remove from watchlist:', error);
            throw error;
        }
    }, []);

    const toggleWatchlist = useCallback(async (movie: SavedMovie) => {
        const exists = watchlist.some((m) => m.imdbID === movie.imdbID);
        if (exists) {
            await removeFromList(movie.imdbID);
        } else {
            await addToList(movie);
        }
    }, [watchlist, addToList, removeFromList]);

    const isInWatchlist = useCallback((imdbID: string) => {
        return watchlist.some((m) => m.imdbID === imdbID);
    }, [watchlist]);

    return {
        watchlist,
        isLoading,
        addToList,
        removeFromList,
        toggleWatchlist,
        isInWatchlist,
        refresh: loadWatchlist,
    };
}

/**
 * Hook to check and toggle watchlist status for a single movie
 */
export function useWatchlistStatus(imdbID: string) {
    const [isInWatchlist, setIsInWatchlist] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkStatus();
    }, [imdbID]);

    const checkStatus = async () => {
        try {
            setIsLoading(true);
            const status = await checkIsInWatchlist(imdbID);
            setIsInWatchlist(status);
        } catch (error) {
            console.error('Failed to check watchlist status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggle = async (movie: SavedMovie) => {
        try {
            if (isInWatchlist) {
                await removeFromWatchlist(imdbID);
                setIsInWatchlist(false);
            } else {
                await addToWatchlist(movie);
                setIsInWatchlist(true);
            }
        } catch (error) {
            console.error('Failed to toggle watchlist:', error);
            throw error;
        }
    };

    return {
        isInWatchlist,
        isLoading,
        toggle,
        refresh: checkStatus,
    };
}

export default useWatchlist;

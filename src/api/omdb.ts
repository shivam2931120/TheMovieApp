import axios, { AxiosInstance } from 'axios';
import { Movie, MovieDetails, SearchResult } from '../types/movie';

// API Key from environment variable
const API_KEY = process.env.EXPO_PUBLIC_OMDB_API_KEY || 'your_omdb_api_key_here';

// Create axios instance
const omdbClient: AxiosInstance = axios.create({
    baseURL: 'https://www.omdbapi.com',
    timeout: 10000,
});

// Add request interceptor for logging
omdbClient.interceptors.request.use(
    (config) => {
        // Add API key to all requests
        config.params = {
            ...config.params,
            apikey: API_KEY,
        };
        return config;
    },
    (error) => Promise.reject(error)
);

// Add response interceptor for error handling
omdbClient.interceptors.response.use(
    (response) => {
        // OMDB returns Response: "False" for errors
        if (response.data.Response === 'False') {
            throw new Error(response.data.Error || 'Unknown API error');
        }
        return response;
    },
    (error) => {
        if (error.response) {
            throw new Error(`API Error: ${error.response.status}`);
        } else if (error.request) {
            throw new Error('Network error. Please check your connection.');
        }
        throw error;
    }
);

/**
 * Search movies by title
 * @param query - Search query string
 * @param page - Page number for pagination (default: 1)
 * @returns Search results with movie list
 */
export async function searchMovies(query: string, page = 1): Promise<SearchResult> {
    if (!query.trim()) {
        return { Search: [], totalResults: '0', Response: 'True' };
    }

    const response = await omdbClient.get<SearchResult>('/', {
        params: {
            s: query.trim(),
            page,
            type: 'movie',
        },
    });

    return response.data;
}

/**
 * Get detailed movie information by IMDb ID
 * @param imdbID - IMDb ID of the movie
 * @returns Detailed movie information
 */
export async function getMovieById(imdbID: string): Promise<MovieDetails> {
    const response = await omdbClient.get<MovieDetails>('/', {
        params: {
            i: imdbID,
            plot: 'full',
        },
    });

    return response.data;
}

/**
 * Search movies by title with full details
 * Useful for getting complete info in one call
 */
export async function searchMovieByTitle(title: string): Promise<MovieDetails | null> {
    try {
        const response = await omdbClient.get<MovieDetails>('/', {
            params: {
                t: title.trim(),
                plot: 'full',
            },
        });
        return response.data;
    } catch {
        return null;
    }
}

/**
 * Get movies by category (using predefined search terms)
 * Since OMDB doesn't have categories, we simulate with popular movie titles
 */
export async function getMoviesByCategory(
    category: 'trending' | 'popular' | 'top-rated' | 'upcoming',
    page = 1
): Promise<SearchResult> {
    // Use different search terms to simulate categories
    const categorySearchTerms: Record<string, string> = {
        trending: 'marvel',
        popular: 'action',
        'top-rated': 'classic',
        upcoming: 'new',
    };

    const searchTerm = categorySearchTerms[category] || 'movie';
    return searchMovies(searchTerm, page);
}

/**
 * Validate if OMDB API key is configured
 */
export function isApiKeyConfigured(): boolean {
    return API_KEY !== 'your_omdb_api_key_here' && API_KEY.length > 0;
}

export default {
    searchMovies,
    getMovieById,
    searchMovieByTitle,
    getMoviesByCategory,
    isApiKeyConfigured,
};

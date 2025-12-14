import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { searchMovies, getMovieById, isApiKeyConfigured } from '../api/omdb';
import { sampleMovies, getSampleMovieDetails, getSampleMoviesByCategory } from '../api/sampleData';
import { Movie, MovieDetails, SearchResult } from '../types/movie';

// Use sample data if API key is not configured
const USE_SAMPLE_DATA = !isApiKeyConfigured();

/**
 * Hook to search movies with pagination
 */
export function useSearchMovies(query: string, enabled = true) {
    return useInfiniteQuery<SearchResult, Error>({
        queryKey: ['movies', 'search', query],
        queryFn: async ({ pageParam = 1 }) => {
            if (USE_SAMPLE_DATA) {
                // Filter sample movies by query
                const filtered = sampleMovies.filter((movie) =>
                    movie.Title.toLowerCase().includes(query.toLowerCase())
                );
                return {
                    Search: filtered,
                    totalResults: String(filtered.length),
                    Response: 'True' as const,
                };
            }
            return searchMovies(query, pageParam as number);
        },
        getNextPageParam: (lastPage, allPages) => {
            const totalResults = parseInt(lastPage.totalResults || '0', 10);
            const loadedCount = allPages.reduce(
                (acc, page) => acc + (page.Search?.length || 0),
                0
            );
            if (loadedCount < totalResults) {
                return allPages.length + 1;
            }
            return undefined;
        },
        initialPageParam: 1,
        enabled: enabled && query.trim().length > 0,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes (formerly cacheTime)
    });
}

/**
 * Hook to get movie details by ID
 */
export function useMovieDetails(imdbID: string, enabled = true) {
    return useQuery<MovieDetails, Error>({
        queryKey: ['movies', 'detail', imdbID],
        queryFn: async () => {
            if (USE_SAMPLE_DATA) {
                const details = getSampleMovieDetails(imdbID);
                if (details) return details;
                // Return basic movie info if no details available
                const movie = sampleMovies.find((m) => m.imdbID === imdbID);
                if (movie) {
                    return {
                        ...movie,
                        Plot: 'No plot available',
                        Genre: 'Unknown',
                        Director: 'Unknown',
                        Writer: 'Unknown',
                        Actors: 'Unknown',
                        Runtime: 'N/A',
                        imdbRating: 'N/A',
                        Ratings: [],
                    } as MovieDetails;
                }
                throw new Error('Movie not found');
            }
            return getMovieById(imdbID);
        },
        enabled: enabled && Boolean(imdbID),
        staleTime: 10 * 60 * 1000, // 10 minutes
        gcTime: 60 * 60 * 1000, // 1 hour
    });
}

/**
 * Hook to get movies by category
 */
export function useMoviesByCategory(
    category: 'trending' | 'popular' | 'top-rated' | 'upcoming',
    enabled = true
) {
    return useQuery<Movie[], Error>({
        queryKey: ['movies', 'category', category],
        queryFn: async () => {
            if (USE_SAMPLE_DATA) {
                return getSampleMoviesByCategory(category);
            }
            const result = await searchMovies(
                category === 'trending' ? 'marvel' :
                    category === 'popular' ? 'action' :
                        category === 'top-rated' ? 'best' : 'new'
            );
            return result.Search || [];
        },
        enabled,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes
    });
}

/**
 * Hook to get all category movies for home screen
 */
export function useHomeScreenMovies() {
    const trending = useMoviesByCategory('trending');
    const popular = useMoviesByCategory('popular');
    const topRated = useMoviesByCategory('top-rated');

    const isLoading = trending.isLoading || popular.isLoading || topRated.isLoading;
    const isError = trending.isError || popular.isError || topRated.isError;

    const refetchAll = () => {
        trending.refetch();
        popular.refetch();
        topRated.refetch();
    };

    return {
        trending: trending.data || [],
        popular: popular.data || [],
        topRated: topRated.data || [],
        isLoading,
        isError,
        refetch: refetchAll,
    };
}

export default {
    useSearchMovies,
    useMovieDetails,
    useMoviesByCategory,
    useHomeScreenMovies,
};

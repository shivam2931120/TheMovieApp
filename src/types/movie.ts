// Movie types from OMDB API

export interface Movie {
    imdbID: string;
    Title: string;
    Year: string;
    Poster: string;
    Type: 'movie' | 'series' | 'episode';
    Plot?: string;
    Genre?: string;
    Director?: string;
    Actors?: string;
    Runtime?: string;
    imdbRating?: string;
    imdbVotes?: string;
    Rated?: string;
    Released?: string;
    Language?: string;
    Country?: string;
    Awards?: string;
    BoxOffice?: string;
    Production?: string;
    Website?: string;
    Ratings?: Rating[];
}

export interface Rating {
    Source: string;
    Value: string;
}

export interface SearchResult {
    Search: Movie[];
    totalResults: string;
    Response: 'True' | 'False';
    Error?: string;
}

export interface MovieDetails extends Movie {
    Plot: string;
    Genre: string;
    Director: string;
    Writer: string;
    Actors: string;
    Runtime: string;
    imdbRating: string;
    Ratings: Rating[];
}

// Local types for app features
export interface LocalReview {
    id: string;
    movieId: string;
    rating: number;
    review: string;
    createdAt: string;
    updatedAt: string;
}

export interface SavedMovie {
    imdbID: string;
    Title: string;
    Year: string;
    Poster: string;
    savedAt: string;
    Runtime?: string;
}

export type MovieCategory = 'trending' | 'popular' | 'top-rated' | 'upcoming';

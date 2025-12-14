import { Movie, MovieDetails } from '../types/movie';

// Sample movies for offline testing and development
// These can be used when API key is not configured or for testing

export const sampleMovies: Movie[] = [
    {
        imdbID: 'tt0111161',
        Title: 'The Shawshank Redemption',
        Year: '1994',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0068646',
        Title: 'The Godfather',
        Year: '1972',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0468569',
        Title: 'The Dark Knight',
        Year: '2008',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0071562',
        Title: 'The Godfather Part II',
        Year: '1974',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMWMwMGQzZTItY2JlNC00OWZiLWIyMDctNDk2ZDQ2YjRjMWQ0XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0050083',
        Title: '12 Angry Men',
        Year: '1957',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMWU4N2FjNzYtNTVkNC00NzQ0LTg0MjAtYTJlMjFhNGUxZDFmXkEyXkFqcGdeQXVyNjc1NTYyMjg@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0108052',
        Title: "Schindler's List",
        Year: '1993',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNDE4OTMxMTctNmRhYy00NWE2LTg3YzItYTk3M2UwOTU5Njg4XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0167260',
        Title: 'The Lord of the Rings: The Return of the King',
        Year: '2003',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNzA5ZDNlZWMtM2NhNS00NDJjLTk4NDItYTRmY2EwMWZlMTY3XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0110912',
        Title: 'Pulp Fiction',
        Year: '1994',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzViMjE3YzI5MjljXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0120737',
        Title: 'The Lord of the Rings: The Fellowship of the Ring',
        Year: '2001',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BN2EyZjM3NzUtNWUzMi00MTgxLWI0NTctMzY4M2VlOTdjZWRiXkEyXkFqcGdeQXVyNDUzOTQ5MjY@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0109830',
        Title: 'Forrest Gump',
        Year: '1994',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNWIwODRlZTUtY2U3ZS00Yzg1LWJhNzYtMmZiYmEyNmU1NjMzXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt0137523',
        Title: 'Fight Club',
        Year: '1999',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMmEzNTkxYjQtZTc0MC00YTVjLTg5ZTEtZWMwOWVlYzY0NWIwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
    },
    {
        imdbID: 'tt1375666',
        Title: 'Inception',
        Year: '2010',
        Type: 'movie',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg',
    },
];

export const sampleMovieDetails: Record<string, MovieDetails> = {
    'tt0111161': {
        imdbID: 'tt0111161',
        Title: 'The Shawshank Redemption',
        Year: '1994',
        Rated: 'R',
        Released: '14 Oct 1994',
        Runtime: '142 min',
        Genre: 'Drama',
        Director: 'Frank Darabont',
        Writer: 'Stephen King, Frank Darabont',
        Actors: 'Tim Robbins, Morgan Freeman, Bob Gunton, William Sadler',
        Plot: 'Over the course of several years, two convicts form a friendship, seeking consolation and, eventually, redemption through basic compassion.',
        Language: 'English',
        Country: 'United States',
        Awards: 'Nominated for 7 Oscars. 21 wins & 43 nominations total',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_SX300.jpg',
        Ratings: [
            { Source: 'Internet Movie Database', Value: '9.3/10' },
            { Source: 'Rotten Tomatoes', Value: '91%' },
            { Source: 'Metacritic', Value: '82/100' },
        ],
        imdbRating: '9.3',
        imdbVotes: '2,700,000',
        Type: 'movie',
        BoxOffice: '$28,767,189',
    },
    'tt0468569': {
        imdbID: 'tt0468569',
        Title: 'The Dark Knight',
        Year: '2008',
        Rated: 'PG-13',
        Released: '18 Jul 2008',
        Runtime: '152 min',
        Genre: 'Action, Crime, Drama',
        Director: 'Christopher Nolan',
        Writer: 'Jonathan Nolan, Christopher Nolan',
        Actors: 'Christian Bale, Heath Ledger, Aaron Eckhart, Michael Caine',
        Plot: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        Language: 'English, Mandarin',
        Country: 'United States, United Kingdom',
        Awards: 'Won 2 Oscars. 163 wins & 163 nominations total',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg',
        Ratings: [
            { Source: 'Internet Movie Database', Value: '9.0/10' },
            { Source: 'Rotten Tomatoes', Value: '94%' },
            { Source: 'Metacritic', Value: '84/100' },
        ],
        imdbRating: '9.0',
        imdbVotes: '2,600,000',
        Type: 'movie',
        BoxOffice: '$533,720,947',
    },
    'tt1375666': {
        imdbID: 'tt1375666',
        Title: 'Inception',
        Year: '2010',
        Rated: 'PG-13',
        Released: '16 Jul 2010',
        Runtime: '148 min',
        Genre: 'Action, Adventure, Sci-Fi',
        Director: 'Christopher Nolan',
        Writer: 'Christopher Nolan',
        Actors: 'Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page, Tom Hardy',
        Plot: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
        Language: 'English, Japanese, French',
        Country: 'United States, United Kingdom',
        Awards: 'Won 4 Oscars. 157 wins & 220 nominations total',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg',
        Ratings: [
            { Source: 'Internet Movie Database', Value: '8.8/10' },
            { Source: 'Rotten Tomatoes', Value: '87%' },
            { Source: 'Metacritic', Value: '74/100' },
        ],
        imdbRating: '8.8',
        imdbVotes: '2,400,000',
        Type: 'movie',
        BoxOffice: '$292,576,195',
    },
};

// Helper function to get sample movies by category
export function getSampleMoviesByCategory(category: string): Movie[] {
    const categories: Record<string, string[]> = {
        trending: ['tt0468569', 'tt1375666', 'tt0137523', 'tt0110912'],
        popular: ['tt0111161', 'tt0068646', 'tt0071562', 'tt0108052'],
        'top-rated': ['tt0111161', 'tt0068646', 'tt0468569', 'tt0167260'],
        upcoming: ['tt0120737', 'tt0109830', 'tt0050083', 'tt0137523'],
    };

    const movieIds = categories[category] || categories.trending;
    return sampleMovies.filter((movie) => movieIds.includes(movie.imdbID));
}

// Get sample movie details by ID
export function getSampleMovieDetails(imdbID: string): MovieDetails | null {
    return sampleMovieDetails[imdbID] || null;
}

export default {
    sampleMovies,
    sampleMovieDetails,
    getSampleMoviesByCategory,
    getSampleMovieDetails,
};

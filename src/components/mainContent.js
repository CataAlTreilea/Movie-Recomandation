import React, { useState, useEffect, useCallback } from 'react';
import MovieSlider from './movieSlider';
import MovieCover from './moviecover';
import MovieCatalogue from './movieCatalogue';
import { GoogleGenerativeAI } from "@google/generative-ai";

function MainContent({ watchList, setWatchList, likedMovies, setLikedMovies, dislikedMovies, setDislikedMovies }) {
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [genreRecommendations, setGenreRecommendations] = useState({});
  const API_KEY = process.env.REACT_APP_TMDB_API_KEY;
  const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);

  // AI-powered recommendation function
  const getAIRecommendations = async (movieDetails) => {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `
        Based on these movies:
        ${JSON.stringify(movieDetails)}
        
        Generate movie recommendations in this exact JSON format:
        {
          "Action": [123, 456, 789],
          "Drama": [234, 567, 890]
        }
        
        Where the numbers are TMDB movie IDs.
        Focus on movies similar to: ${movieDetails.map(m => m.title).join(', ')}
        Avoid genres from disliked movies: ${dislikedMovies.join(', ')}
      `;

      const result = await model.generateContent(prompt);
      const recommendations = JSON.parse(result.response.text());
      console.log("AI Recommendations:", recommendations);
      return recommendations;
    } catch (error) {
      console.error("AI recommendation error:", error);
      return null;
    }
  };

  const fetchTopRatedMovies = useCallback(async () => {
    const response = await fetch(`https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}`);
    const data = await response.json();
    setTopRatedMovies(data.results);
  }, [API_KEY]);

  const fetchMovieDetails = async (movieId) => {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}`);
    const data = await response.json();
    return data;
  };

  const extractFranchiseName = (movieTitle) => {
    const baseTitle = movieTitle.split(':')[0].replace(/[0-9]+$/, '').trim();
    return baseTitle;
  };

  const fetchFranchiseMovies = async (movieTitle) => {
    const franchiseName = extractFranchiseName(movieTitle);
    const response = await fetch(
      `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${franchiseName}`
    );
    const data = await response.json();
    return data.results.filter(movie =>
      extractFranchiseName(movie.title).toLowerCase() === franchiseName.toLowerCase()
    );
  };

  const fetchSimilarMovies = async (movieId) => {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${movieId}/similar?api_key=${API_KEY}`);
    const data = await response.json();
    return data.results;
  };

  const fetchRecommendations = useCallback(async () => {
    if (likedMovies.length === 0 && dislikedMovies.length === 0) {
      setGenreRecommendations({});
      return;
    }

    // Fetch details for liked movies
    const likedMoviesDetails = await Promise.all(likedMovies.map(fetchMovieDetails));

    // Try to get AI recommendations
    const aiRecommendations = await getAIRecommendations(likedMoviesDetails);

    if (aiRecommendations) {
      // Process AI recommendations
      const processedRecommendations = {};

      for (const [genre, movieIds] of Object.entries(aiRecommendations)) {
        const movies = await Promise.all(
          movieIds.map(async (movieId) => {
            const movie = await fetchMovieDetails(movieId);
            return movie;
          })
        );

        processedRecommendations[genre] = movies.filter(movie =>
          movie &&
          movie.poster_path &&
          !dislikedMovies.includes(movie.id) &&
          !watchList.some(wl => wl.movie.id === movie.id)
        );
      }

      setGenreRecommendations(processedRecommendations);
    } else {
      // Fallback to existing algorithm
      const franchiseMovies = await Promise.all(
        likedMoviesDetails.map(async (movie) => {
          const franchiseResults = await fetchFranchiseMovies(movie.title);
          return franchiseResults.filter(fm =>
            !watchList.some(wl => wl.movie.id === fm.id) &&
            !dislikedMovies.includes(fm.id)
          );
        })
      );

      const uniqueFranchiseMovies = Array.from(
        new Set(franchiseMovies.flat().map(JSON.stringify))
      ).map(JSON.parse);

      const genreScores = {};
      const genreMovies = {};

      likedMoviesDetails.forEach(movie => {
        movie.genres.forEach(genre => {
          genreScores[genre.id] = (genreScores[genre.id] || 0) + 1;
        });
      });

      const similarMovies = await Promise.all(
        likedMoviesDetails.map(movie => fetchSimilarMovies(movie.id))
      );

      const allRecommendations = [...uniqueFranchiseMovies, ...similarMovies.flat()]
        .filter(movie =>
          !dislikedMovies.includes(movie.id) &&
          !watchList.some(wl => wl.movie.id === movie.id)
        );

      allRecommendations.forEach(movie => {
        movie.genre_ids.forEach(genreId => {
          if (genreScores[genreId] > 0) {
            const genre = likedMoviesDetails.find(m =>
              m.genres.find(g => g.id === genreId)
            )?.genres.find(g => g.id === genreId)?.name;

            if (genre) {
              if (!genreMovies[genre]) {
                genreMovies[genre] = new Set();
              }
              genreMovies[genre].add(JSON.stringify(movie));
            }
          }
        });
      });

      Object.keys(genreMovies).forEach(genre => {
        genreMovies[genre] = Array.from(genreMovies[genre])
          .map(JSON.parse)
          .sort((a, b) => {
            const aIsFranchise = uniqueFranchiseMovies.some(fm => fm.id === a.id);
            const bIsFranchise = uniqueFranchiseMovies.some(fm => fm.id === b.id);
            return bIsFranchise - aIsFranchise;
          });
      });

      setGenreRecommendations(genreMovies);
    }
  }, [API_KEY, watchList, likedMovies, dislikedMovies]);

  useEffect(() => {
    fetchTopRatedMovies();
  }, [fetchTopRatedMovies]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  useEffect(() => {
    fetchRecommendations();
  }, [watchList, likedMovies, dislikedMovies]);

  function deleteFromWatchList(movie) {
    const newWatchList = watchList.filter((wl) => wl.movie.id !== movie.id);
    setWatchList(newWatchList);

    const storedWatchList = JSON.parse(localStorage.getItem('watchList') || '[]');
    const updatedWatchList = storedWatchList.filter((item) => item.movie.id !== movie.id);
    localStorage.setItem('watchList', JSON.stringify(updatedWatchList));

    const updatedLikedMovies = likedMovies.filter((id) => id !== movie.id);
    setLikedMovies(updatedLikedMovies);
    localStorage.setItem('likedMovies', JSON.stringify(updatedLikedMovies));

    const updatedDislikedMovies = dislikedMovies.filter((id) => id !== movie.id);
    setDislikedMovies(updatedDislikedMovies);
    localStorage.setItem('dislikedMovies', JSON.stringify(updatedDislikedMovies));

    if (newWatchList.length === 0 || (updatedLikedMovies.length === 0 && updatedDislikedMovies.length === 0)) {
      setGenreRecommendations({});
    } else {
      fetchRecommendations();
    }
  }

  useEffect(() => {
    if (watchList.length === 0 || (likedMovies.length === 0 && dislikedMovies.length === 0)) {
      setGenreRecommendations({});
    }
  }, [watchList.length, likedMovies.length, dislikedMovies.length]);

  return (
    <div>
      <MovieCover
        watchList={watchList}
        setWatchList={setWatchList}
      />

      <MovieSlider
        movies={topRatedMovies}
        title="Top Rated Movies"
      />

      {likedMovies.length > 0 && Object.keys(genreRecommendations).length > 0 && (
        <div className="ai-recommendations">

          {Object.entries(genreRecommendations).map(([genre, movies]) => (
            movies.length > 0 && (
              <MovieSlider
                key={genre}
                movies={movies}
                title={`Because you like ${genre} movies`}
              />
            )
          ))}
        </div>
      )}

      <MovieCatalogue
        watchList={watchList}
        setWatchList={setWatchList}
      />
    </div>
  );
}

export default MainContent;
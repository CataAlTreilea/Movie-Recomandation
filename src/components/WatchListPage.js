import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function WatchListPage({ watchList, setWatchList }) {
  const [likedMovies, setLikedMovies] = useState([]);
  const [dislikedMovies, setDislikedMovies] = useState([]);

  useEffect(() => {
    const storedLikes = localStorage.getItem('likedMovies');
    const storedDislikes = localStorage.getItem('dislikedMovies');
    if (storedLikes) setLikedMovies(JSON.parse(storedLikes));
    if (storedDislikes) setDislikedMovies(JSON.parse(storedDislikes));
  }, []);

  useEffect(() => {
    localStorage.setItem('likedMovies', JSON.stringify(likedMovies));
    localStorage.setItem('dislikedMovies', JSON.stringify(dislikedMovies));
  }, [likedMovies, dislikedMovies]);

  const handleLike = (e, movieId) => {
    e.stopPropagation();
    console.log("Liking movie:", movieId);
    setLikedMovies(prev => {
      const isLiked = prev.includes(movieId);
      const newLikedMovies = isLiked
        ? prev.filter(id => id !== movieId)
        : [...prev, movieId];
      console.log("New liked movies:", newLikedMovies);
      return newLikedMovies;
    });
    setDislikedMovies(prev => prev.filter(id => id !== movieId));
  };

  const handleDislike = (e, movieId) => {
    e.stopPropagation();
    setDislikedMovies(prev => {
      const isDisliked = prev.includes(movieId);
      if (isDisliked) {
        return prev.filter(id => id !== movieId);
      }
      return [...prev, movieId];
    });
    setLikedMovies(prev => prev.filter(id => id !== movieId));
  };

  function deleteFromWatchList(movie) {
    // Remove from watchList state
    setWatchList(watchList.filter((wl) => wl.movie.id !== movie.id));

    // Remove from localStorage
    const storedWatchList = JSON.parse(localStorage.getItem('watchList') || '[]');
    const updatedWatchList = storedWatchList.filter((item) => item.movie.id !== movie.id);
    localStorage.setItem('watchList', JSON.stringify(updatedWatchList));

    // Remove from likedMovies and dislikedMovies
    const updatedLikedMovies = likedMovies.filter((id) => id !== movie.id);
    setLikedMovies(updatedLikedMovies);
    localStorage.setItem('likedMovies', JSON.stringify(updatedLikedMovies));

    const updatedDislikedMovies = dislikedMovies.filter((id) => id !== movie.id);
    setDislikedMovies(updatedDislikedMovies);
    localStorage.setItem('dislikedMovies', JSON.stringify(updatedDislikedMovies));
  }

  return (
    <div className="watch-list-page">
      <div className="container">
        <h1 className="page-title">
          {watchList.length === 0 ? "The Watch list is empty" : `The Watch list has ${watchList.length} ${watchList.length === 1 ? "movie" : "movies"}`}
        </h1>

        <div className="watch-list-grid">
          {watchList.length > 0 ? (
            watchList.map((listItem) => (
              <div key={listItem.movie.id} className="watch-list-item">
                <Link to={`/movie/${listItem.movie.id}`}>
                  <img
                    src={`http://image.tmdb.org/t/p/w200/${listItem.movie.poster_path}`}
                    alt={listItem.movie.title}
                  />
                </Link>
                <div className="item-details">
                  <div className="like-dislike">
                    <i
                      className={`fas fa-thumbs-up like ${likedMovies.includes(listItem.movie.id) ? 'active' : ''}`}
                      onClick={(e) => handleLike(e, listItem.movie.id)}
                    ></i>
                    <h3 className="movie-title">{listItem.movie.title}</h3>
                    <i
                      className={`fas fa-thumbs-down dislike ${dislikedMovies.includes(listItem.movie.id) ? 'active' : ''}`}
                      onClick={(e) => handleDislike(e, listItem.movie.id)}
                    ></i>
                  </div>
                </div>
                <button
                  className="remove-btn"
                  onClick={() => deleteFromWatchList(listItem.movie)}
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </div>
            ))
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default WatchListPage;
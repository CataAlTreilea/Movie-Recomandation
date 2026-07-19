import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';
import './App.css';
import Nav from './components/Nav';
import MainContent from './components/mainContent';
import MovieDetail from './components/movieDetail';
import WatchListPage from './components/WatchListPage';

function App() {
  const [watchList, setWatchList] = useState([]);
  const [likedMovies, setLikedMovies] = useState([]);
  const [dislikedMovies, setDislikedMovies] = useState([]);

  useEffect(() => {
    getLocalStorageData();
  }, []);

  function getLocalStorageData() {
    const storedWatchList = localStorage.getItem('watchList');
    const storedLikedMovies = localStorage.getItem('likedMovies');
    const storedDislikedMovies = localStorage.getItem('dislikedMovies');

    if (storedWatchList) {
      setWatchList(JSON.parse(storedWatchList));
    }
    if (storedLikedMovies) {
      setLikedMovies(JSON.parse(storedLikedMovies));
    }
    if (storedDislikedMovies) {
      setDislikedMovies(JSON.parse(storedDislikedMovies));
    }
  }

  useEffect(() => {
    localStorage.setItem('watchList', JSON.stringify(watchList));
  }, [watchList]);

  useEffect(() => {
    localStorage.setItem('likedMovies', JSON.stringify(likedMovies));
  }, [likedMovies]);

  useEffect(() => {
    localStorage.setItem('dislikedMovies', JSON.stringify(dislikedMovies));
  }, [dislikedMovies]);

  return (
    <div className="App">
      <Router>
        <Nav watchList={watchList} />
        <Switch>
          <Route exact path="/" render={() => (
            <MainContent
              watchList={watchList}
              setWatchList={setWatchList}
              likedMovies={likedMovies}
              setLikedMovies={setLikedMovies}
              dislikedMovies={dislikedMovies}
              setDislikedMovies={setDislikedMovies}
            />
          )} />
          <Route path="/movie/:id" render={(props) => (
            <MovieDetail
              {...props}
              watchList={watchList}
              setWatchList={setWatchList}
              likedMovies={likedMovies}
              setLikedMovies={setLikedMovies}
              dislikedMovies={dislikedMovies}
              setDislikedMovies={setDislikedMovies}
            />
          )} />
          <Route path="/watchlist" render={() => (
            <WatchListPage
              watchList={watchList}
              setWatchList={setWatchList}
            />
          )} />
        </Switch>
      </Router>
    </div>
  );
}

export default App;
import React from 'react';
import Slider from "react-slick";
import { Link } from 'react-router-dom';

function MovieSlider({ movies, title }) {
  // Custom arrow components
  const NextArrow = (props) => {
    const { onClick } = props;
    return (
      <div className="slick-arrow slick-next" onClick={onClick}>
        <i className="fas fa-chevron-right"></i>
      </div>
    );
  };

  const PrevArrow = (props) => {
    const { onClick } = props;
    return (
      <div className="slick-arrow slick-prev" onClick={onClick}>
        <i className="fas fa-chevron-left"></i>
      </div>
    );
  };

  var settings = {
    arrows: true,
    infinite: true,
    autoplay: false, // Disable autoplay
    variableWidth: true,
    speed: 500,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />
  };

  return (
    <div className="topRated-slider">
      <h1 className="slider-title">{title}</h1>
      <Slider {...settings}>
        {movies && movies.filter(movie => movie.poster_path && movie.poster_path !== "null").map(movie => (
          <Link to={`/movie/${movie.id}`} key={movie.id}>
            <div className="slider-item">
              <img src={`http://image.tmdb.org/t/p/w200/${movie.poster_path}`} alt={movie.title} />
              <div className="item-detail">
                <div className="item-vote">
                  <p>{movie.vote_average.toFixed(2)}</p>
                </div>
                <div className="item-desc">
                  <h5>{movie.title}</h5>
                  <p>{movie.overview}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </Slider>
    </div>
  );
}

export default MovieSlider;
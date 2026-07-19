import React from 'react';
import { Link } from 'react-router-dom';

function Nav({ watchList }) {
  return (
    <div className="nav">
      <div className="main-nav">
        <div className="nav-logo">
          <i className="fas fa-film"></i>
          <Link to="/" style={{ textDecoration: 'none', color: 'white' }}>
            <span>Let's Watch</span>
          </Link>
        </div>
        <ul>
          <li className="watch-list">
            <Link to="/watchlist" style={{ textDecoration: 'none', color: 'white' }}>
              <i className="fas fa-tv"></i>
              {watchList.length === 0 ? "" : <span className="watch-list-length">{watchList.length}</span>}
            </Link>
          </li>
        </ul>
      </div>
      <div className="sub-nav">
        <p>WATCH ALL KIND OF MOVIES AND ENJOY IT !</p>
      </div>
    </div>
  );
}

export default Nav;
import React from 'react';
import PropTypes from 'prop-types';
import './Loader.css'; // Створіть окремий файл для стилів

const Loader = ({ fullScreen = false }) => {
  return (
    <div className={`loader ${fullScreen ? 'loader--fullscreen' : ''}`}>
      <div className="loader__spinner" />
      <div className="loader__text">Завантаження...</div>
    </div>
  );
};

Loader.propTypes = {
  fullScreen: PropTypes.bool,
};

export default Loader;
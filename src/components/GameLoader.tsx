import React from 'react';
import { Gamepad2 } from 'lucide-react';

const GameLoader = () => (
  <div className="game-loader-wrapper">
    <div className="game-loader-icon">
      <Gamepad2 />
    </div>
    <p className="game-loader-text">Loading...</p>
  </div>
);

export default GameLoader;

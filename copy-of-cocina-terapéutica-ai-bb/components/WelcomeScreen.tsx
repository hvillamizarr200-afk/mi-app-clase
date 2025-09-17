
import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 bg-gradient-to-br from-orange-100 to-green-100">
      <div className="max-w-2xl">
        <h1 className="text-4xl md:text-6xl font-bold text-green-800 mb-4 tracking-tight">
          Cocina Terapéutica AI
        </h1>
        <p className="text-xl md:text-2xl text-orange-700 mb-8">
          Cocina que te cuida: recetas que elevan tu ánimo y nutren tu cuerpo.
        </p>
        <button
          onClick={onStart}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-8 rounded-full shadow-lg transform transition-transform hover:scale-105"
        >
          Comenzar mi receta terapéutica
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;

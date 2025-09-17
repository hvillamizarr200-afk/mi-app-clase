
import React, { useState, Fragment } from 'react';
import type { Recipe, CookedHistoryItem, Mood } from '../types';
import { useTimer } from '../hooks/useTimer';
import { PlayIcon, PauseIcon, RestartIcon } from '../constants';

const TimerDisplay: React.FC<{ initialMinutes: number, timerId: string }> = ({ initialMinutes, timerId }) => {
  const { minutes, seconds, isRunning, progress, start, pause, reset, adjustTime } = useTimer(initialMinutes, timerId);

  const strokeDashoffset = 251.2 * (1 - progress / 100);

  return (
    <div className="mt-4 p-4 bg-green-50 rounded-lg flex flex-col items-center space-y-4">
        <div className="relative h-40 w-40">
            <svg className="absolute top-0 left-0" width="100%" height="100%" viewBox="0 0 100 100">
                <circle className="text-gray-200" strokeWidth="10" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                <circle
                    className="text-orange-500"
                    strokeWidth="10"
                    strokeDasharray="251.2"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="40"
                    cx="50"
                    cy="50"
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                />
            </svg>
            <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-3xl font-bold text-green-800">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
        </div>
        <div className="flex items-center space-x-2">
            <button onClick={() => adjustTime(-10)} className="px-2 py-1 bg-gray-200 rounded">-10s</button>
            <button onClick={isRunning ? pause : start} className={`p-2 rounded-full text-white ${isRunning ? 'bg-yellow-500' : 'bg-green-500'}`}>
                {isRunning ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button onClick={reset} className="p-2 bg-gray-300 rounded-full text-gray-700"><RestartIcon /></button>
            <button onClick={() => adjustTime(30)} className="px-2 py-1 bg-gray-200 rounded">+30s</button>
        </div>
        {minutes === 0 && seconds === 0 && !isRunning && <p className="text-green-600 font-semibold">¡Tiempo completado! 🥚⏰</p>}
    </div>
  );
};

const PostCookingFeedback: React.FC<{ onSubmit: (rating: number) => void }> = ({ onSubmit }) => {
  const [rating, setRating] = useState(3);
  return (
    <div className="bg-white p-6 rounded-lg shadow-lg text-center mt-8">
      <h3 className="text-xl font-semibold mb-4">¿Te sentiste mejor después de cocinar?</h3>
      <div className="flex justify-center items-center space-x-4 mb-4">
        <span>No mucho</span>
        <input type="range" min="1" max="5" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full max-w-xs" />
        <span>Mucho mejor</span>
      </div>
      <p className="text-3xl font-bold text-orange-500 mb-4">{rating}</p>
      <button onClick={() => onSubmit(rating)} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md">
        Enviar feedback y finalizar
      </button>
    </div>
  );
};

interface CookingModeProps {
  recipe: Recipe;
  mood: Mood;
  onFinishCooking: (historyItem: CookedHistoryItem) => void;
  onBack: () => void;
}

const CookingMode: React.FC<CookingModeProps> = ({ recipe, mood, onFinishCooking, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleNextStep = () => {
    if (currentStep < recipe.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsFinished(true);
    }
  };
  
  const handleFeedbackSubmit = (rating: number) => {
    const historyItem: CookedHistoryItem = {
        recipe,
        cookedAt: new Date().toISOString(),
        moodBefore: mood,
        moodAfter: rating,
    };
    onFinishCooking(historyItem);
  }

  return (
    <div className="min-h-screen bg-orange-50 p-4 sm:p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-6">
        <button onClick={onBack} className="text-orange-600 hover:text-orange-800 mb-4">&larr; Volver a las recomendaciones</button>
        <h2 className="text-3xl font-bold text-green-800 mb-4">{recipe.name}</h2>
        <img src={recipe.image} alt={`Imagen de ${recipe.name}`} className="w-full h-64 object-cover rounded-lg mb-6" />

        {!isFinished ? (
        <>
            <div className="mb-6">
                <h3 className="font-semibold text-lg">Ingredientes:</h3>
                <ul className="list-disc list-inside text-gray-700">
                    {recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
                </ul>
            </div>
            
            <div className="space-y-6">
                <h3 className="text-2xl font-bold text-center text-green-800">Paso {currentStep + 1} de {recipe.steps.length}</h3>
                <div className="bg-orange-100 p-6 rounded-lg text-lg text-orange-800">
                    <p>{recipe.steps[currentStep].description}</p>
                    {recipe.steps[currentStep].timer && recipe.steps[currentStep].timer! > 0 && (
                        <TimerDisplay initialMinutes={recipe.steps[currentStep].timer!} timerId={`${recipe.id}-step-${currentStep}`} />
                    )}
                </div>
                <button onClick={handleNextStep} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-md">
                    {currentStep === recipe.steps.length - 1 ? 'Marcar como cocinada' : 'Siguiente Paso'}
                </button>
            </div>
        </>
        ) : (
            <PostCookingFeedback onSubmit={handleFeedbackSubmit} />
        )}
      </div>
    </div>
  );
};

export default CookingMode;

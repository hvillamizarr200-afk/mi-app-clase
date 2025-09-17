
import React, { useState } from 'react';
import type { Mood } from '../types';
import { MOOD_OPTIONS } from '../constants';

interface MoodSelectorProps {
  onMoodSubmit: (mood: Mood, context: string) => void;
}

const MoodSelector: React.FC<MoodSelectorProps> = ({ onMoodSubmit }) => {
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [context, setContext] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMood) {
      onMoodSubmit(selectedMood, context);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-lg p-8 text-center">
        <h2 className="text-3xl font-bold text-green-800 mb-2">¿Cómo te sientes hoy?</h2>
        <div className="flex justify-center space-x-2 sm:space-x-4 my-6">
          {MOOD_OPTIONS.map(mood => (
            <button
              key={mood.name}
              onClick={() => setSelectedMood(mood.name)}
              className={`flex flex-col items-center justify-center p-2 sm:p-4 rounded-full w-16 h-16 sm:w-20 sm:h-20 transition-transform transform hover:scale-110 ${selectedMood === mood.name ? 'ring-4 ring-orange-400' : ''} ${mood.color}`}
            >
              <span className="text-2xl sm:text-4xl">{mood.emoji}</span>
              <span className="text-xs text-gray-700">{mood.name}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <label className="block text-gray-700 text-left mb-2">Contexto (opcional)</label>
          <input
            type="text"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Ej: Ver una película, cena con amigos..."
            className="w-full p-3 border rounded-md mb-6"
          />
          <button
            type="submit"
            disabled={!selectedMood}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-md disabled:bg-gray-400"
          >
            Obtener mis recetas
          </button>
        </form>
      </div>
    </div>
  );
};

export default MoodSelector;

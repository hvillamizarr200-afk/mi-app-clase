
import React, { useState, useEffect } from 'react';
import type { Recipe, UserProfile, Mood } from '../types';
import { generateRecipes } from '../services/geminiService';
import { LoadingSpinner } from '../constants';

interface RecipeRecommendationsProps {
  userProfile: UserProfile;
  mood: Mood;
  context: string;
  onSelectRecipe: (recipe: Recipe) => void;
  onSaveToHistory: (recipe: Recipe) => void;
}

const RecipeCard: React.FC<{ recipe: Recipe; onSelect: () => void; onSave: () => void; }> = ({ recipe, onSelect, onSave }) => (
  <div className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-transform hover:scale-105 duration-300 flex flex-col">
    <img src={recipe.image} alt={`Imagen de ${recipe.name}`} className="w-full h-56 object-cover" />
    <div className="p-6 flex flex-col flex-grow">
      <h3 className="text-2xl font-bold text-green-800 mb-2">{recipe.name}</h3>
      <div className="flex items-center text-sm text-gray-500 mb-4">
        <span>{recipe.prepTime} min</span>
        <span className="mx-2">|</span>
        <span>{recipe.difficulty}</span>
      </div>
      <p className="text-sm italic text-orange-700 bg-orange-100 p-3 rounded-md mb-4">
        "{recipe.therapeuticMicrocopy}"
      </p>
      
      <div className="mt-auto space-y-2">
        <button onClick={onSelect} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md">
          Ver modo cocina
        </button>
        <button onClick={onSave} className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md">
          Guardar al historial
        </button>
      </div>
    </div>
  </div>
);

const RecipeRecommendations: React.FC<RecipeRecommendationsProps> = ({ userProfile, mood, context, onSelectRecipe, onSaveToHistory }) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        setLoading(true);
        const generated = await generateRecipes(userProfile, mood, context);
        setRecipes(generated);
      } catch (err) {
        setError('No se pudieron generar las recetas. Por favor, inténtalo de nuevo.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, [userProfile, mood, context]);

  if (loading) {
    return (
        <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center p-4">
            <LoadingSpinner />
            <p className="mt-4 text-orange-700 text-lg">Generando tus recetas personalizadas...</p>
        </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-red-100 flex items-center justify-center p-4">
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-green-800 mb-8">
          Aquí tienes tus recomendaciones
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onSelect={() => onSelectRecipe(recipe)} onSave={() => onSaveToHistory(recipe)} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecipeRecommendations;

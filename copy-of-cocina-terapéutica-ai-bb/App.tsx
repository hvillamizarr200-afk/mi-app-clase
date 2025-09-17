
import React, { useState, useCallback } from 'react';
import { Screen } from './types';
import type { UserProfile, Recipe, CookedHistoryItem, Mood } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import WelcomeScreen from './components/WelcomeScreen';
import ProfileForm from './components/ProfileForm';
import MoodSelector from './components/MoodSelector';
import RecipeRecommendations from './components/RecipeRecommendations';
import CookingMode from './components/CookingMode';
import Dashboard from './components/Dashboard';
import { HomeIcon, HistoryIcon } from './constants';

const App: React.FC = () => {
    const [userProfile, setUserProfile] = useLocalStorage<UserProfile | null>('userProfile', null);
    const [history, setHistory] = useLocalStorage<CookedHistoryItem[]>('cookingHistory', []);
    
    const [currentScreen, setCurrentScreen] = useState<Screen>(userProfile ? Screen.Mood : Screen.Welcome);
    const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
    const [currentMood, setCurrentMood] = useState<Mood | null>(null);
    const [currentContext, setCurrentContext] = useState<string>('');
    const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);

    const handleProfileSubmit = (profile: UserProfile) => {
        setUserProfile(profile);
        setCurrentScreen(Screen.Mood);
    };
    
    const handleMoodSubmit = (mood: Mood, context: string) => {
        setCurrentMood(mood);
        setCurrentContext(context);
        setCurrentScreen(Screen.Recommendations);
    };

    const handleSelectRecipe = (recipe: Recipe) => {
        setSelectedRecipe(recipe);
        setCurrentScreen(Screen.Cooking);
    };
    
    const handleSaveToHistory = useCallback((recipe: Recipe) => {
      // In a real app this would save to a user's "saved" list.
      // For this prototype, we'll just show an alert.
      setSavedRecipes(prev => [...prev, recipe]);
      alert(`"${recipe.name}" guardada en tu historial!`);
    }, []);

    const handleFinishCooking = (historyItem: CookedHistoryItem) => {
        setHistory(prev => [historyItem, ...prev]);
        setSelectedRecipe(null);
        setCurrentScreen(Screen.Dashboard);
    };

    const navigate = (screen: Screen) => {
        setSelectedRecipe(null); // Reset selected recipe on navigation
        setCurrentScreen(screen);
    };

    const renderScreen = () => {
        switch (currentScreen) {
            case Screen.Welcome:
                return <WelcomeScreen onStart={() => setCurrentScreen(Screen.Profile)} />;
            case Screen.Profile:
                return <ProfileForm onProfileSubmit={handleProfileSubmit} />;
            case Screen.Mood:
                return <MoodSelector onMoodSubmit={handleMoodSubmit} />;
            case Screen.Recommendations:
                if (!userProfile || !currentMood) {
                    // This case should ideally not be reachable if logic is correct
                    return <MoodSelector onMoodSubmit={handleMoodSubmit} />;
                }
                return <RecipeRecommendations 
                            userProfile={userProfile} 
                            mood={currentMood} 
                            context={currentContext} 
                            onSelectRecipe={handleSelectRecipe} 
                            onSaveToHistory={handleSaveToHistory}
                        />;
            case Screen.Cooking:
                if (!selectedRecipe || !currentMood) {
                     return <MoodSelector onMoodSubmit={handleMoodSubmit} />;
                }
                return <CookingMode 
                            recipe={selectedRecipe} 
                            mood={currentMood}
                            onFinishCooking={handleFinishCooking} 
                            onBack={() => setCurrentScreen(Screen.Recommendations)}
                        />;
            case Screen.Dashboard:
                return <Dashboard history={history} />;
            default:
                return <WelcomeScreen onStart={() => setCurrentScreen(Screen.Profile)} />;
        }
    };
    
    const showNav = userProfile && (currentScreen === Screen.Mood || currentScreen === Screen.Recommendations || currentScreen === Screen.Dashboard);

    return (
        <div className="font-sans">
            {renderScreen()}
            {showNav && (
                <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-t-lg flex justify-around p-2 border-t">
                    <button onClick={() => navigate(Screen.Mood)} className={`flex flex-col items-center ${currentScreen === Screen.Mood ? 'text-orange-500' : 'text-gray-500'}`}>
                        <HomeIcon />
                        <span className="text-xs">Inicio</span>
                    </button>
                    <button onClick={() => navigate(Screen.Dashboard)} className={`flex flex-col items-center ${currentScreen === Screen.Dashboard ? 'text-orange-500' : 'text-gray-500'}`}>
                        <HistoryIcon />
                        <span className="text-xs">Historial</span>
                    </button>
                </nav>
            )}
        </div>
    );
};

export default App;

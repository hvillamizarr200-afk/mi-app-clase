
import React from 'react';
import type { CookedHistoryItem } from '../types';
import { MOOD_OPTIONS } from '../constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardProps {
  history: CookedHistoryItem[];
}

const MoodEvolutionChart: React.FC<{ data: CookedHistoryItem[] }> = ({ data }) => {
    const chartData = data.slice(-7).map(item => ({
        name: new Date(item.cookedAt).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
        'Ánimo Después': item.moodAfter,
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Ánimo Después" fill="#fb923c" />
            </BarChart>
        </ResponsiveContainer>
    );
};

const DifficultyPieChart: React.FC<{ data: CookedHistoryItem[] }> = ({ data }) => {
    const difficultyCounts = data.reduce((acc, item) => {
        const diff = item.recipe.difficulty;
        acc[diff] = (acc[diff] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const chartData = Object.entries(difficultyCounts).map(([name, value]) => ({ name, value }));
    const COLORS = { 'Fácil': '#4ade80', 'Medio': '#facc15', 'Difícil': '#f87171' };

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
}

const Dashboard: React.FC<DashboardProps> = ({ history }) => {
    const totalCooked = history.length;
    const avgMood = history.length > 0 ? (history.reduce((sum, item) => sum + item.moodAfter, 0) / history.length).toFixed(1) : 'N/A';
    const favoriteMood = history.length > 0 ?
        // FIX: Explicitly typed the accumulator to resolve potential type inference issue.
        Object.entries(history.reduce((acc: Record<string, number>, item) => {
            acc[item.moodBefore] = (acc[item.moodBefore] || 0) + 1;
            return acc;
        }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1])[0][0] : 'N/A';
    const moodEmoji = MOOD_OPTIONS.find(m => m.name === favoriteMood)?.emoji;

    return (
        <div className="min-h-screen bg-orange-50 p-4 sm:p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold text-center text-green-800 mb-8">Tu Historial de Cocina</h1>
                
                {history.length === 0 ? (
                    <div className="text-center bg-white p-8 rounded-xl shadow-md">
                        <p className="text-xl text-gray-600">Aún no has cocinado ninguna receta. ¡Empieza hoy tu viaje culinario terapéutico!</p>
                    </div>
                ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-md text-center">
                            <h3 className="text-lg font-semibold text-gray-500">Recetas Cocinadas</h3>
                            <p className="text-4xl font-bold text-green-600">{totalCooked}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md text-center">
                            <h3 className="text-lg font-semibold text-gray-500">Mejora de Ánimo Promedio</h3>
                            <p className="text-4xl font-bold text-orange-500">{avgMood} / 5</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md text-center">
                            <h3 className="text-lg font-semibold text-gray-500">Momento de Cocina Frecuente</h3>
                            <p className="text-4xl font-bold text-blue-500">{moodEmoji} {favoriteMood}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-md">
                             <h3 className="text-xl font-bold text-green-800 mb-4 text-center">Evolución del Ánimo (Últimas 7)</h3>
                             <MoodEvolutionChart data={history} />
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <h3 className="text-xl font-bold text-green-800 mb-4 text-center">Dificultad de Recetas</h3>
                            <DifficultyPieChart data={history} />
                        </div>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-green-800 mb-4">Recetas Cocinadas Recientemente</h2>
                        <div className="space-y-4">
                            {history.slice(0, 5).map((item) => (
                                <div key={item.cookedAt} className="bg-white p-4 rounded-xl shadow-md flex items-center space-x-4">
                                    <img src={item.recipe.image} alt={item.recipe.name} className="w-24 h-24 object-cover rounded-lg" />
                                    <div className="flex-grow">
                                        <h4 className="text-lg font-bold">{item.recipe.name}</h4>
                                        <p className="text-sm text-gray-500">Cocinada el {new Date(item.cookedAt).toLocaleDateString()}</p>
                                        <p>Ánimo antes: {MOOD_OPTIONS.find(m=>m.name === item.moodBefore)?.emoji} | Después: {'⭐'.repeat(item.moodAfter)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                 </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
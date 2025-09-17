
import React, { useState } from 'react';
import type { UserProfile } from '../types';

interface ProfileFormProps {
  onProfileSubmit: (profile: UserProfile) => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ onProfileSubmit }) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: 0,
    gender: 'Prefiero no decirlo',
    dietaryPreference: 'Omnívoro',
    allergies: '',
    healthConditions: '',
    activityLevel: 'Sedentario',
    calorieGoal: 2000,
  });
  const [consent, setConsent] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: name === 'age' || name === 'calorieGoal' ? Number(value) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (consent) {
      onProfileSubmit(profile);
    } else {
      alert("Debes aceptar el tratamiento de datos para continuar.");
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8 space-y-6">
        <h2 className="text-3xl font-bold text-center text-green-800">Crea tu perfil</h2>
        <p className="text-center text-gray-600">
          Esta información nos ayudará a personalizar tus recetas terapéuticas.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-gray-700">Nombre</label>
                    <input type="text" name="name" value={profile.name} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required />
                </div>
                <div>
                    <label className="block text-gray-700">Edad</label>
                    <input type="number" name="age" value={profile.age || ''} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required min="1"/>
                </div>
            </div>
            <div>
                <label className="block text-gray-700">Género</label>
                <select name="gender" value={profile.gender} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md">
                    <option>Prefiero no decirlo</option>
                    <option>Femenino</option>
                    <option>Masculino</option>
                    <option>Otro</option>
                </select>
            </div>
            <div>
                <label className="block text-gray-700">Preferencias Alimenticias</label>
                <select name="dietaryPreference" value={profile.dietaryPreference} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md">
                    <option>Omnívoro</option>
                    <option>Vegetariano</option>
                    <option>Vegano</option>
                    <option>Sin Gluten</option>
                    <option>Pescetariano</option>
                </select>
            </div>
             <div>
                <label className="block text-gray-700">Alergias (separadas por comas)</label>
                <input type="text" name="allergies" value={profile.allergies} onChange={handleChange} placeholder="Ej: maní, mariscos" className="w-full mt-1 p-2 border rounded-md" />
            </div>
            <div>
                <label className="block text-gray-700">Enfermedades Relevantes</label>
                <input type="text" name="healthConditions" value={profile.healthConditions} onChange={handleChange} placeholder="Ej: diabetes, hipertensión" className="w-full mt-1 p-2 border rounded-md" />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-gray-700">Nivel de Actividad</label>
                    <select name="activityLevel" value={profile.activityLevel} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md">
                        <option>Sedentario</option>
                        <option>Ligero</option>
                        <option>Moderado</option>
                        <option>Activo</option>
                    </select>
                </div>
                <div>
                    <label className="block text-gray-700">Objetivo Calórico (kcal)</label>
                    <input type="number" name="calorieGoal" value={profile.calorieGoal || ''} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required min="1"/>
                </div>
            </div>

            <div className="pt-4">
                <label className="flex items-center">
                    <input type="checkbox" checked={consent} onChange={() => setConsent(!consent)} className="h-5 w-5 text-orange-500 border-gray-300 rounded focus:ring-orange-400" />
                    <span className="ml-2 text-sm text-gray-600">
                        Acepto el tratamiento de mis datos sensibles de salud para recibir recomendaciones personalizadas.
                    </span>
                </label>
            </div>

            <button type="submit" disabled={!consent} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-md disabled:bg-gray-400">
                Guardar Perfil
            </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileForm;

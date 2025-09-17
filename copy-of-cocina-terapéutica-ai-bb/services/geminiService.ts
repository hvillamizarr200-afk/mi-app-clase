import { GoogleGenAI, Type } from "@google/genai";
import type { UserProfile, Mood, Recipe } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Using a mock service.");
}

const ai = process.env.API_KEY ? new GoogleGenAI({ apiKey: process.env.API_KEY }) : null;

const MOCK_RECIPES: Recipe[] = [
    {
        id: "mock-1",
        name: "Sopa de Lentejas Reconfortante",
        image: "https://picsum.photos/seed/lentilsoup/800/600",
        prepTime: 45,
        difficulty: "Fácil",
        ingredients: ["1 taza de lentejas", "1 cebolla", "2 zanahorias", "2 ramas de apio", "1 papa", "Caldo de verduras", "Especias al gusto"],
        steps: [{ description: "Sofríe las verduras picadas.", timer: 5 }, { description: "Añade las lentejas y el caldo.", timer: 0 }, { description: "Cocina a fuego lento hasta que las lentejas estén tiernas.", timer: 30 }],
        nutrition: { calories: 350, protein: 18, carbohydrates: 50 },
        therapeuticMicrocopy: "Cada cucharada de esta sopa es un abrazo para el alma. Permite que su calor te reconforte y te llene de calma."
    },
    {
        id: "mock-2",
        name: "Ensalada Energizante de Quinoa",
        image: "https://picsum.photos/seed/quinoasalad/800/600",
        prepTime: 20,
        difficulty: "Fácil",
        ingredients: ["1 taza de quinoa cocida", "Pepino", "Tomates cherry", "Pimiento", "Aguacate", "Aderezo de limón"],
        steps: [{ description: "Cocina la quinoa según las instrucciones.", timer: 15 }, { description: "Pica todas las verduras.", timer: 0 }, { description: "Mezcla todo en un bol grande y añade el aderezo.", timer: 0 }],
        nutrition: { calories: 450, protein: 15, carbohydrates: 60 },
        therapeuticMicrocopy: "¡Siente la energía vibrante de estos colores! Este plato está diseñado para impulsar tu motivación y celebrar tu fuerza."
    },
    {
        id: "mock-3",
        name: "Salmón al Horno con Espárragos",
        image: "https://picsum.photos/seed/salmon/800/600",
        prepTime: 25,
        difficulty: "Medio",
        ingredients: ["Filete de salmón", "Man_ojo de espárragos", "Limón", "Aceite de oliva", "Sal y pimienta"],
        steps: [{ description: "Precalienta el horno a 200°C.", timer: 0 }, { description: "Coloca el salmón y los espárragos en una bandeja.", timer: 0 }, { description: "Hornea durante 15-20 minutos.", timer: 18 }],
        nutrition: { calories: 500, protein: 40, carbohydrates: 10 },
        therapeuticMicrocopy: "Mientras cocinas este salmón, respira profundo. Estás creando un momento de paz y nutriendo tu mente para que encuentre claridad."
    }
];


const recipeSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Nombre del platillo." },
        prepTime: { type: Type.INTEGER, description: "Tiempo total de preparación en minutos." },
        difficulty: { type: Type.STRING, description: "Nivel de dificultad: Fácil, Medio, o Difícil." },
        ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de ingredientes con cantidades." },
        steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING, description: "Descripción del paso." },
              timer: { type: Type.INTEGER, description: "Duración estimada en minutos para este paso, si aplica. Poner 0 si no aplica." }
            },
            required: ["description"]
          }
        },
        nutrition: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.INTEGER },
            protein: { type: Type.INTEGER, description: "gramos de proteína" },
            carbohydrates: { type: Type.INTEGER, description: "gramos de carbohidratos" }
          }
        },
        therapeuticMicrocopy: { type: Type.STRING, description: "Frase motivacional y terapéutica (1-2 frases) que conecte la receta con el estado de ánimo del usuario. Debe ser inspiradora y reconfortante." }
      },
      required: ["name", "prepTime", "difficulty", "ingredients", "steps", "nutrition", "therapeuticMicrocopy"]
    }
};

export const generateRecipes = async (profile: UserProfile, mood: Mood, context: string): Promise<Recipe[]> => {
    if (!ai) return MOCK_RECIPES;

    const prompt = `
      Eres un asistente de cocina terapéutica con IA. Tu misión es generar 3 recetas únicas y terapéuticas basadas en el perfil, estado de ánimo y contexto del usuario.

      Perfil de Usuario:
      - Edad: ${profile.age}
      - Género: ${profile.gender}
      - Preferencia dietética: ${profile.dietaryPreference}
      - Alergias: ${profile.allergies}
      - Condiciones de salud: ${profile.healthConditions}
      - Nivel de actividad: ${profile.activityLevel}
      - Objetivo calórico: ${profile.calorieGoal} kcal

      Estado de ánimo actual: ${mood}
      Contexto: ${context}

      Instrucciones importantes:
      1. Genera 3 recetas que se ajusten a estas necesidades.
      2. Para cada receta, incluye una 'therapeuticMicrocopy' que sea una frase motivacional y reconfortante, conectando directamente los beneficios de la receta con el estado de ánimo de '${mood}'. No solo expliques, inspira.
      3. La respuesta DEBE ser un array JSON válido que cumpla con el schema proporcionado.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: recipeSchema,
            }
        });

        const recipesData: Omit<Recipe, 'id' | 'image'>[] = JSON.parse(response.text);
        
        const recipesWithImages = await Promise.all(
            recipesData.map(async (recipe, index) => {
                const imageUrl = await generateRecipeImage(recipe.name);
                return {
                    ...recipe,
                    id: `${Date.now()}-${index}`,
                    image: imageUrl,
                };
            })
        );
        
        return recipesWithImages;
    } catch (error) {
        console.error("Error generating recipes:", error);
        return MOCK_RECIPES; // Fallback to mock data on error
    }
};

const generateRecipeImage = async (recipeName: string): Promise<string> => {
    if(!ai) return `https://picsum.photos/seed/${recipeName.replace(/\s/g, "")}/800/600`;
    
    const prompt = `Fotografía de comida profesional y muy realista de "${recipeName}". El plato debe ser el foco principal, bien iluminado, con un aspecto delicioso y apetitoso. Fondo limpio y complementario. Calidad 4k.`;
    
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '4:3',
            },
        });
        
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error(`Error generating image for ${recipeName}:`, error);
        return `https://picsum.photos/seed/${recipeName.replace(/\s/g, "")}/800/600`; // Fallback image
    }
};
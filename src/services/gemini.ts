import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface MuscleAnalysis {
  muscleMassIndex: number; // 1-10 scale
  estimatedMuscleMassPercentage: number;
  bodyFatPercentage: number;
  physiqueType: string;
  muscleDefinition: string;
  recommendations: string[];
  muscleGroups: {
    name: string;
    score: number; // 1-10
    description: string;
  }[];
}

export async function analyzeMuscleMass(base64Image: string, mimeType: string): Promise<MuscleAnalysis> {
  const prompt = `
    Analyze this image to estimate muscle mass and body composition. 
    Focus on visible muscle definition, vascularity, and overall physique.
    Provide a detailed analysis including:
    - Muscle Mass Index (1-10)
    - Estimated Muscle Mass Percentage
    - Body Fat Percentage
    - Physique Type (e.g., Ectomorph, Mesomorph, Endomorph, or more specific like Athletic, Bodybuilder, etc.)
    - Muscle Definition level
    - Specific scores for visible muscle groups (Arms, Chest, Abs, Legs, Back, Shoulders)
    - 3-4 actionable recommendations for improvement based on the physique.

    IMPORTANT: This is for fitness tracking and educational purposes. Provide realistic estimates based on visual cues.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1],
            mimeType: mimeType,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          muscleMassIndex: { type: Type.NUMBER },
          estimatedMuscleMassPercentage: { type: Type.NUMBER },
          bodyFatPercentage: { type: Type.NUMBER },
          physiqueType: { type: Type.STRING },
          muscleDefinition: { type: Type.STRING },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          muscleGroups: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
                description: { type: Type.STRING }
              },
              required: ["name", "score", "description"]
            }
          }
        },
        required: ["muscleMassIndex", "estimatedMuscleMassPercentage", "bodyFatPercentage", "physiqueType", "muscleDefinition", "recommendations", "muscleGroups"]
      }
    }
  });

  return JSON.parse(response.text);
}

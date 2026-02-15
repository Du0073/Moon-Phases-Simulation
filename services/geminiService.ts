
import { GoogleGenAI, Type } from "@google/genai";

export const getPhaseInsight = async (phaseName: string, illumination: number) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain the astronomical significance and cultural lore of the ${phaseName} phase (currently at ${illumination}% illumination). Keep it concise, engaging, and scientific yet accessible. Use markdown for formatting.`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error fetching phase insight:", error);
    return "The stars are currently obscured by digital clouds. Please try again later.";
  }
};

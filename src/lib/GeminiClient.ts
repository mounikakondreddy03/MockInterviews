import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export const chatSession = {
  sendMessage: async (message: string) => {
    const result = await ai.models.generateContent({
      model: 'models/gemini-1.5-flash',
      contents: message,
      config: {
        systemInstruction: 'You are an expert prompt engineer generating mock interview Q&A.',
      },
    });
    return {
      text: result.text,
    };
  }
};

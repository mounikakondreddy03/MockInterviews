import { GoogleGenAI } from '@google/genai';

async function main() {
  const ai = new GoogleGenAI({
    apiKey: process.env.VITE_GEMINI_API_KEY,
  });

  const tools = [
    { googleSearch: {} },
  ];

  const safetySettings = [
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_LOW_AND_ABOVE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_LOW_AND_ABOVE' },
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_LOW_AND_ABOVE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
  ];

  
  const model = 'gemini-2.5-pro';
  const contents = [
      { role: 'user', parts: [{ text: `INSERT_INPUT_HERE` }] },
    ];
    
    
    const config = {
      thinkingConfig: { thinkingBudget: -1 },
      tools,
      safetySettings,
    };
    const response = await ai.models.generateContentStream({
        model,
        ...config,
        contents,
    });
    
    for await (const chunk of response) {
        console.log(chunk.text);
    }
}

main();

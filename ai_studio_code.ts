import { GoogleGenAI, Type } from "@google/genai";
import { SearchResponse } from "./types";

// This line looks for the hidden key you saved in Vercel
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const TOOL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    results: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          free_tier: { type: Type.STRING },
          credit_card_required: { type: Type.STRING },
          official_link: { type: Type.STRING },
          confidence_score: { type: Type.NUMBER }
        },
        required: ["name", "description", "free_tier", "credit_card_required", "official_link", "confidence_score"]
      }
    },
    query_understood_as: { type: Type.STRING },
    sources_checked: { type: Type.NUMBER }
  },
  required: ["results", "query_understood_as", "sources_checked"]
};

export const searchFreeTools = async (query: string, limit: number = 10): Promise<SearchResponse> => {
  // We use the 'flash' model because it is very fast and cheaper/free to use
  const model = "gemini-3-flash-preview";
  
  const prompt = `Search for the best free tools/software for: "${query}". 
  Provide a ranked list of the top ${limit} tools. Focus on high-quality, non-spammy results.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // This tells Gemini to use live Google Search!
        responseMimeType: "application/json",
        responseSchema: TOOL_SCHEMA,
      },
    });

    const data = JSON.parse(response.text);
    
    // This part handles the 'Source' links you see at the bottom of the app
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sourceLinks = groundingChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        uri: chunk.web.uri,
        title: chunk.web.title || chunk.web.uri
      }));

    return {
      ...data,
      source_links: sourceLinks
    };
  } catch (error) {
    console.error("Search failed:", error);
    throw error;
  }
};
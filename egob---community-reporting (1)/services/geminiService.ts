
import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment");
    return null;
  }
  // Initialize with the required named parameter
  return new GoogleGenAI({ apiKey });
};

export const sendMessageToAssistant = async (message: string, history: {role: string, parts: {text: string}[]}[] = []): Promise<string> => {
  const ai = getClient();
  if (!ai) return "I'm sorry, I can't connect to the server right now. Please check your API key.";

  try {
    // Fix: Use simple string format for contents as per SDK examples for text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the AI assistant for eGOB, a platform for citizens to report local barangay issues (potholes, uncollected trash, dark streets, noise complaints) and track them like parcels. 
      Keep your answers short, helpful, and encouraging. Focus on the barangay/community context.
      The user says: ${message}`
    });
    
    // Fix: Correctly accessing .text property (not a method call)
    return response.text || "I didn't catch that. Could you try again?";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble processing your request at the moment.";
  }
};

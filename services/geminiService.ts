
import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const diagnosePlant = async (base64Image: string): Promise<DiagnosisResult> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this plant image and act as an expert plant pathologist. 
  Identify the plant species and detect any signs of diseases, pests, or nutrient deficiencies.
  If the plant is healthy, indicate that. 
  Provide actionable organic and chemical treatment advice if applicable.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: "image/jpeg", data: base64Image } }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          plantName: { type: Type.STRING },
          condition: { type: Type.STRING, description: "Name of the disease or 'Healthy'" },
          isHealthy: { type: Type.BOOLEAN },
          confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
          symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          summary: { type: Type.STRING }
        },
        required: ["plantName", "condition", "isHealthy", "confidence", "symptoms", "recommendations", "severity", "summary"]
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(text) as DiagnosisResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to analyze image. Please try again with a clearer photo.");
  }
};

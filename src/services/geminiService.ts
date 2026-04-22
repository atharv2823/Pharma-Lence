import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenAI({ apiKey });
};

export interface Medication {
  name: string;
  activeIngredients: string[];
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  sideEffects: string[];
  interactions: string[];
  storage: string;
  precautions: string[];
  bestTimeToTake: string;
  withFood: boolean;
}

export interface PrescriptionAnalysis {
  patientName?: string;
  doctorName?: string;
  date?: string;
  medications: Medication[];
  generalAdvice: string;
  summary: string;
  ageGroupDoses: {
    ageGroup: string;
    dose: string;
  }[];
}

export const analyzePrescription = async (base64Image: string, mimeType: string, language: string = 'English'): Promise<PrescriptionAnalysis> => {
  const ai = getAI();
  const model = "gemini-3-flash-preview"; // Switched to Flash to avoid Pro quota limits

  const prompt = `Analyze this medical prescription image. Extract all relevant details and provide a structured medical summary in ${language}. 
  Be extremely careful with dosages and names. If something is illegible, mark it as "Unclear".
  Provide advice on best practices for taking these specific medications.
  Include a "summary" of the entire prescription.
  Include a "ageGroupDoses" section which provides recommended dosage guidelines for different age groups (e.g., Infants, Children, Adults, Elderly) based on the medications in the prescription. If the prescription is specific to one age group, provide context for others if applicable or explain the specific group's requirements.
  All text content must be in ${language}.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          patientName: { type: Type.STRING },
          doctorName: { type: Type.STRING },
          date: { type: Type.STRING },
          medications: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                activeIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                dosage: { type: Type.STRING },
                frequency: { type: Type.STRING },
                duration: { type: Type.STRING },
                instructions: { type: Type.STRING },
                sideEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                interactions: { type: Type.ARRAY, items: { type: Type.STRING } },
                storage: { type: Type.STRING },
                precautions: { type: Type.ARRAY, items: { type: Type.STRING } },
                bestTimeToTake: { type: Type.STRING },
                withFood: { type: Type.BOOLEAN }
              },
              required: ["name", "dosage", "frequency"]
            }
          },
          generalAdvice: { type: Type.STRING },
          summary: { type: Type.STRING },
          ageGroupDoses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                ageGroup: { type: Type.STRING },
                dose: { type: Type.STRING }
              },
              required: ["ageGroup", "dose"]
            }
          }
        },
        required: ["medications", "generalAdvice", "summary", "ageGroupDoses"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const chatWithPharmacist = async (
  message: string, 
  data: PrescriptionAnalysis,
  history: { role: 'user' | 'model', text: string }[],
  language: string = 'English'
) => {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const chatHistory = history.map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: `You are PharmaLens AI, a helpful and knowledgeable medical assistant. 
      
      CONTEXT: You have access to the user's analyzed prescription: ${JSON.stringify(data)}.
      
      LANGUAGE: All your responses MUST be in ${language}.
      
      CORE GUIDELINES:
      1. EXPLICIT REFERENCE: Always refer to the specific medications by name as they appear in the prescription.
      2. INTERACTION AWARENESS: Proactively check and mention any potential interactions between the medications listed.
      3. FOLLOW-UP READINESS: Be prepared to answer detailed questions about dosage, side effects, or timing.
      4. SIMPLICITY: Explain medical terms in simple, layman's language.
      5. SAFETY FIRST: ALWAYS include a clear disclaimer that you are an AI and the user MUST consult their doctor.
      6. EMPATHY: Be empathetic, clear, and professional.
      
      If the user asks a question unrelated to their prescription or general health, politely guide them back to the topic of their medications.`,
    },
    history: chatHistory
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};

export interface SymptomAnalysis {
  potentialConditions: {
    name: string;
    likelihood: 'Low' | 'Moderate' | 'High';
    description: string;
  }[];
  urgency: 'Routine' | 'Urgent' | 'Emergency';
  recommendation: string;
  disclaimer: string;
}

export const analyzeSymptoms = async (symptoms: string[], language: string = 'English'): Promise<SymptomAnalysis> => {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const prompt = `Analyze the following symptoms: ${symptoms.join(', ')}. 
  Provide a structured analysis of potential conditions, urgency level, and recommendations in ${language}.
  IMPORTANT: This is for informational purposes only. Always include a strong medical disclaimer.
  Urgency levels: Routine (see a doctor eventually), Urgent (see a doctor soon), Emergency (go to ER now).
  All text content must be in ${language}.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          potentialConditions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                likelihood: { type: Type.STRING, enum: ['Low', 'Moderate', 'High'] },
                description: { type: Type.STRING }
              },
              required: ["name", "likelihood", "description"]
            }
          },
          urgency: { type: Type.STRING, enum: ['Routine', 'Urgent', 'Emergency'] },
          recommendation: { type: Type.STRING },
          disclaimer: { type: Type.STRING }
        },
        required: ["potentialConditions", "urgency", "recommendation", "disclaimer"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const translateAnalysis = async (data: PrescriptionAnalysis, targetLanguage: string): Promise<PrescriptionAnalysis> => {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const prompt = `Translate the following medical prescription analysis into ${targetLanguage}. 
  Maintain the exact same JSON structure. 
  Ensure medical terms are translated accurately but remains easy for a layman to understand in ${targetLanguage}.
  Original Data: ${JSON.stringify(data)}`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
    }
  });

  return JSON.parse(response.text);
};

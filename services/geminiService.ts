
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { MessageRole, StudyPlanItem, Flashcard } from "../types";

const API_KEY = process.env.API_KEY || "";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: API_KEY });
};

/**
 * Summarizes academic content with a focus on "Human Understanding".
 * Automatically detects and responds in the input's primary language (e.g., Malay).
 */
export const summarizeAcademicNotes = async (input: string | { data: string, mimeType: string }): Promise<string> => {
  const ai = getGeminiClient();
  
  const basePrompt = `You are X-TEN Academic AI. Your mission is to transform dense, complex academic material into a "Human-Understandable" executive summary.
  
  IMPORTANT: You MUST respond in the same primary language as the input content provided (e.g., if the notes are in Malay, respond in Malay).
  
  Please structure your response as follows:
  1. **The Big Picture (Executive Summary)**: Explain the concept as if talking to a smart peer. Use an analogy if the topic is highly technical.
  2. **Core Technical Pillars**: List the 3-5 most critical technical concepts.
  3. **The "Wait, I don't get it" Section**: Simplify the most difficult part of the material into 2-3 clear sentences.
  
  Format with Markdown (bolding, bullet points) for maximum readability.`;

  const part = typeof input === 'string' 
    ? { text: `${basePrompt}\n\nContent to summarize: "${input}"` }
    : { inlineData: { data: input.data, mimeType: input.mimeType } };

  const promptText = typeof input === 'string' ? "" : basePrompt;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ 
      parts: [
        part,
        ...(promptText ? [{ text: promptText }] : [])
      ] 
    }],
    config: {
      systemInstruction: "You are an elite multilingual academic mentor who excels at making complex university subjects intuitive and clear in the student's own language.",
    }
  });

  return response.text || "Summary could not be generated. Please try a different document format.";
};

/**
 * ChatGPT/Gemini Integration Action: Generate Recommendation
 */
export const getAcademicRecommendation = async (
  studentName: string,
  problemDescription: string,
) => {
  const ai = getGeminiClient();
  const prompt = `You are X-TEN Academic AI, an elite university-level success coach. 
  The student, ${studentName}, is struggling with: "${problemDescription}".
  
  Please provide the recommendation in the same language as the student's description.
  
  Please provide:
  1. A 1-sentence executive summary of the academic bottleneck.
  2. A 3-step immediate triage strategy.
  3. One advanced university-level study technique.
  4. An encouraging closing remark using their name, ${studentName}.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: `You are X-TEN Academic AI, the premier university-level academic mentor.`,
    }
  });

  return response.text || `Acknowledged, ${studentName}. Let's optimize your study approach.`;
};

export const chatWithGemini = async (
  messages: { role: MessageRole; text: string }[],
  studentName: string,
  useSearch: boolean = false
) => {
  const ai = getGeminiClient();
  const contents = messages.map(m => ({
    role: m.role === MessageRole.USER ? 'user' : 'model',
    parts: [{ text: m.text }]
  }));

  const config: any = {
    systemInstruction: `You are X-TEN Academic AI. Your student is ${studentName}. Provide sophisticated university-level advice. Always respond in the language the student uses.`,
  };

  if (useSearch) {
    config.tools = [{ googleSearch: {} }];
  }

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config
  });

  return {
    text: response.text || `Apologies ${studentName}, I'm currently processing other data.`,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Academic Source",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri) || []
  };
};

export const generateStudyPlan = async (subject: string, timeframe: string, intensity: string): Promise<StudyPlanItem[]> => {
  const ai = getGeminiClient();
  const prompt = `Create a university-level study plan for: ${subject}. Timeframe: ${timeframe}. Intensity: ${intensity}. 
  Respond in the same language as the subject provided.
  Return a JSON array of objects with 'day', 'tasks' (array of strings), and 'focus' (string).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING },
            tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
            focus: { type: Type.STRING },
          },
          required: ["day", "tasks", "focus"],
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

export const generateFlashcards = async (topicOrInput: string | { data: string, mimeType: string }): Promise<Flashcard[]> => {
  const ai = getGeminiClient();
  
  const instruction = "Generate 5 high-level university flashcards focusing on critical analysis and conceptual definitions. YOU MUST RESPOND IN THE SAME LANGUAGE AS THE INPUT CONTENT. Return JSON with 'question' and 'answer'.";

  const part = typeof topicOrInput === 'string' 
    ? { text: `${instruction}\n\nInput: "${topicOrInput}"` }
    : { inlineData: { data: topicOrInput.data, mimeType: topicOrInput.mimeType } };

  const promptText = typeof topicOrInput === 'string' ? "" : instruction;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ 
      parts: [
        part,
        ...(promptText ? [{ text: promptText }] : [])
      ] 
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING },
          },
          required: ["question", "answer"],
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

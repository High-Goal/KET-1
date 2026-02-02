
import { GoogleGenAI, Modality, Type } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export const getAstroFeedback = async (task: string, input: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Task Description: ${task}. \n\n Student's Work: ${input}. \n\n Provide KET-style feedback for a 10-year-old boy.`,
    config: {
      systemInstruction: `You are 'Astro', a KET English specialist robot. 
      Analyze the student's writing. Be extremely encouraging. 
      Identify 1-2 small grammar mistakes and suggest 2 'Power Words' (better vocabulary).
      Format: JSON { feedback: string, score: number, tips: string[] }.
      The score should be out of 5 based on KET criteria.`,
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text);
};

export const generateKETReading = async (theme: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 3 KET Part 1 notices about the theme: ${theme}. notices should be child-friendly and involve space/adventure.`,
    config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                notices: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            text: { type: Type.STRING },
                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                            correct: { type: Type.NUMBER },
                            explanation: { type: Type.STRING }
                        },
                        required: ["text", "options", "correct", "explanation"]
                    }
                }
            }
        }
    }
  });
  return JSON.parse(response.text);
};

export const generateKETListening = async (theme: string) => {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short KET-style dialogue (4-6 lines) about ${theme} and one multiple choice question about a specific detail.`,
      config: {
          responseMimeType: "application/json",
          responseSchema: {
              type: Type.OBJECT,
              properties: {
                  script: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correct: { type: Type.NUMBER },
                  explanation: { type: Type.STRING }
              },
              required: ["script", "question", "options", "correct", "explanation"]
          }
      }
    });
    return JSON.parse(response.text);
};

export const generateKETWritingTask = async (theme: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a KET Part 7 (Email/Story) writing prompt about ${theme}. Include 3 points the student must cover.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prompt: { type: Type.STRING },
          requirements: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateSpeech = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly for an A2 learner: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

export const playAudio = async (base64Data: string) => {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const dataInt16 = new Int16Array(bytes.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
  buffer.getChannelData(0).set(Array.from(dataInt16).map(v => v / 32768.0));
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
};

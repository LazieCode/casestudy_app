import { GoogleGenAI, Type } from "@google/genai";
import { CaseStudy } from "./types";

if (!process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A compelling, catchy title for the case study."
    },
    challenge: {
      type: Type.STRING,
      description: "A well-written paragraph expanding on the challenge faced by the client."
    },
    solution: {
      type: Type.STRING,
      description: "A detailed paragraph explaining the solution, approach, and implementation, along with it expanding more on the solution implemented based on the challenge and how Vinayak approached it."
    },
    results: {
      type: Type.STRING,
      description: "A paragraph highlighting the measurable results and positive outcomes expanding more on the impact you think was created through this entire case study and how we can showcase it to get more clients. "
    }
  },
  required: ['title', 'challenge', 'solution', 'results']
};

export const generateCaseStudyDraft = async (data: Partial<CaseStudy>): Promise<any> => {
  try {
    const prompt = `
      As a professional business writer, transform the following notes into a compelling case study.
      Craft a narrative that is clear, professional, and engaging.

      Here are the notes:
      - Client / Company Name: ${data.companyName || 'N/A'}
      - Industry: ${data.industry || 'N/A'}
      - The Challenge (Pain Points): ${data.challenge || 'N/A'}
      - The Solution (Our Approach & Implementation): ${data.solution || 'N/A'}
      - Measurable Results (The Outcome): ${data.results || 'N/A'}
      - Key Takeaways / Lessons Learned: ${data.takeaways || 'N/A'}

      Please provide the output in a structured JSON format according to the provided schema.
      The tone should be professional, confident, and persuasive.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const jsonText = (response as any).text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating case study draft:", error);
    throw new Error("Failed to generate AI draft. Please check your API key and try again.");
  }
};

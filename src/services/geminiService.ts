import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, FocusSession } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async getFocusInsights(profile: UserProfile, sessions: FocusSession[]) {
    try {
      const sessionSummary = sessions.map(s => ({
        type: s.type,
        duration: Math.round(s.duration / 60) + "m",
        time: s.startTime
      })).slice(0, 10);

      const prompt = `
        You are a productivity coach for "FocusFuel". 
        User Stats:
        - Level: ${profile.level}
        - XP: ${profile.xp}
        - Current Streak: ${profile.streak.current} days
        
        Recent Sessions:
        ${JSON.stringify(sessionSummary)}

        Based on this, give a short, punchy (max 2 sentences) motivational tip or insight for the user. 
        Keep it professional yet encouraging.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      return response.text?.trim() || "Keep pushing! Every small step counts towards your greater goal.";
    } catch (error) {
      console.error("Gemini Insight Error:", error);
      return "Keep pushing! Every small step counts towards your greater goal.";
    }
  },

  async generateStudyPlan(goals: string, deadline: string, tasks: any[]) {
    try {
      const prompt = `Act as an elite productivity coach. Create a detailed, focused study plan based on:
      Goals: ${goals}
      Deadline: ${deadline}
      Current Tasks: ${JSON.stringify(tasks.map(t => t.title))}
      
      Return the plan in valid JSON format.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              overview: { type: Type.STRING },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    time: { type: Type.STRING },
                    task: { type: Type.STRING },
                    focus: { type: Type.STRING }
                  },
                  required: ["time", "task", "focus"]
                }
              },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["title", "overview", "milestones", "tips"]
          }
        }
      });

      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("AI Planning Error:", error);
      return null;
    }
  },

  async getSessionRecap(session: FocusSession) {
    try {
      const prompt = `You are a cinematic storyteller. Create a highly motivational, poetic, and punchy recap for a focus session that lasted ${Math.round(session.duration / 60)} minutes and earned ${session.xpEarned} XP.
      The vibe should be "Epic Achievement". 
      
      Return a JSON object with:
      - "headline": A powerful 3-4 word title (e.g., "The Silence of Mastery")
      - "narrative": A 2-sentence poetic summary of their focus journey today.
      - "visualPrompt": A descriptive prompt for an AI image generator that captures the 'feeling' of this focus session (e.g., "A lone monk atop a misty mountain, digital art style, deep emerald and gold lighting").
      
      Return ONLY valid JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              narrative: { type: Type.STRING },
              visualPrompt: { type: Type.STRING }
            },
            required: ["headline", "narrative", "visualPrompt"]
          }
        }
      });

      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Recap Error:", error);
      return null;
    }
  }
};

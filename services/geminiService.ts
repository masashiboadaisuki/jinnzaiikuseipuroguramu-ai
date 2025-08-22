
import { GoogleGenAI, Type } from "@google/genai";
import type { Roadmap, UserGoal, ProgramStep, ChatMessage, DayOfWeek, LevelData } from "../types";
import { translations } from '../translations';
import type { Language } from '../contexts/LanguageContext';

// WARNING: This is a client-side file.
// The user has requested to revert to this implementation for performance reasons,
// accepting the risk of exposing the API key on the client side.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a client-side check, so we throw an error that the UI can catch.
  // Using a Japanese error message for consistency with the app.
  throw new Error("APIキーが設定されていません。管理者にお問い合わせください。");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });


// --- Translation Helpers ---

/**
 * Translates a single string from Japanese to English.
 * Falls back to the original text on error.
 */
export const translateTextToEnglish = async (text: string): Promise<string> => {
    if (!text || !(/[一-龠ぁ-んァ-ヶ]/.test(text))) {
        return text; // Return original if empty or likely not Japanese
    }
    const systemInstruction = "You are a professional translator. Translate the user's text from Japanese to English. Output only the translated text, with no extra formatting or explanation.";
    const prompt = `Translate the following text to English:\n\n"${text}"`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                temperature: 0.1,
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        return response.text.trim();
    } catch (error) {
        console.error("Gemini API Error (translateTextToEnglish):", error);
        return text; // Fallback to original text on error
    }
};

/**
 * Creates the JSON schema for a UserGoal object.
 */
const createGoalSchema = () => ({
    type: Type.OBJECT,
    properties: {
        topic: { type: Type.STRING, description: "The translated topic in English." },
        currentSituation: { type: Type.STRING, description: "The translated current situation in English." },
        futureGoal: { type: Type.STRING, description: "The translated future goal in English." }
    },
    required: ["topic", "currentSituation", "futureGoal"]
});

/**
 * Translates a UserGoal object's values to English.
 */
export const translateGoalToEnglish = async (userGoal: UserGoal): Promise<UserGoal> => {
    const systemInstruction = "You are a professional translator. Translate the user's goal from Japanese to English. Your output must be only the translated JSON object, nothing else.";
    const prompt = `Translate the values in the following JSON object to English:\n\n${JSON.stringify(userGoal)}`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: createGoalSchema(),
                temperature: 0.1,
            }
        });
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        if (parsedData && typeof parsedData.topic === 'string' && typeof parsedData.currentSituation === 'string' && typeof parsedData.futureGoal === 'string') {
            return parsedData as UserGoal;
        } else {
             throw new Error("AI returned invalid translation data structure.");
        }
    } catch (error: any) {
        console.error("Gemini API Error (translateGoalToEnglish):", error);
        // Fallback to translating fields individually on error as a safeguard
        return {
            topic: await translateTextToEnglish(userGoal.topic),
            currentSituation: await translateTextToEnglish(userGoal.currentSituation),
            futureGoal: await translateTextToEnglish(userGoal.futureGoal),
        };
    }
};

/**
 * Creates the JSON schema for translating a ProgramStep object.
 */
const createStepTranslationSchema = () => ({
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "The translated title in English." },
        schedule: { type: Type.STRING, description: "The translated schedule in English." },
        details: { type: Type.ARRAY, description: "The translated details array in English.", items: { type: Type.STRING } },
        items_needed: { type: Type.ARRAY, description: "The translated items_needed array in English.", items: { type: Type.STRING } },
        key_points: { type: Type.ARRAY, description: "The translated key_points array in English.", items: { type: Type.STRING } },
    },
    required: ["title", "schedule", "details", "items_needed", "key_points"]
});


/**
 * Translates a ProgramStep object's text fields to English.
 * Non-text fields are preserved.
 */
export const translateStepToEnglish = async (step: ProgramStep): Promise<ProgramStep> => {
    const textToTest = step.title + step.schedule + (step.details?.join('') || '') + (step.items_needed?.join('') || '') + (step.key_points?.join('') || '');
    if (!/[一-龠ぁ-んァ-ヶ]/.test(textToTest)) {
        return step; // Return original if no Japanese characters are detected
    }

    const translatablePart = {
        title: step.title,
        schedule: step.schedule,
        details: step.details,
        items_needed: step.items_needed,
        key_points: step.key_points,
    };

    const systemInstruction = "You are a professional translator. Translate the user's program step from Japanese to English. Your output must be only the translated JSON object, nothing else.";
    const prompt = `Translate the text values in the following JSON object to English:\n\n${JSON.stringify(translatablePart)}`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: createStepTranslationSchema(),
                temperature: 0.1,
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        const translatedPart = JSON.parse(response.text.trim());
        return {
            ...step, // Preserves non-translated properties like id, isCompleted, source, time, days...
            ...translatedPart,
        };
    } catch (error) {
        console.error("Gemini API Error (translateStepToEnglish):", error);
        return step; // Fallback to original step on error
    }
};

/**
 * Translates an entire array of user-added plans to English.
 */
export const translateUserPlansToEnglish = async (plans: ProgramStep[]): Promise<ProgramStep[]> => {
    if (!plans || plans.length === 0) return [];
    try {
        return await Promise.all(plans.map(plan => translateStepToEnglish(plan)));
    } catch (error) {
        console.error("Error translating user plans:", error);
        return plans; // Fallback to original
    }
};

/**
 * Translates an entire roadmap object to English, preserving structure and state.
 */
export const translateRoadmapToEnglish = async (roadmap: Roadmap): Promise<Roadmap> => {
     if (!roadmap || !roadmap.levels) return roadmap;
     
     try {
        const translatedLevels = await Promise.all(
            roadmap.levels.map(async (level): Promise<LevelData> => {
                const [translatedLevelName, translatedLevelDescription, translatedSteps] = await Promise.all([
                    translateTextToEnglish(level.levelName),
                    translateTextToEnglish(level.levelDescription),
                    Promise.all(level.steps.map(step => translateStepToEnglish(step)))
                ]);

                return {
                    ...level,
                    levelName: translatedLevelName,
                    levelDescription: translatedLevelDescription,
                    steps: translatedSteps,
                };
            })
        );
        return {
            ...roadmap,
            levels: translatedLevels,
        };
     } catch (error) {
        console.error("Error translating roadmap:", error);
        return roadmap; // Fallback to original
     }
};


/**
 * Translates the content of each message in a chat history to English.
 */
export const translateHistoryToEnglish = async (history: ChatMessage[]): Promise<ChatMessage[]> => {
    const translatedHistory: ChatMessage[] = [];
    // Using a for...of loop to avoid overwhelming the API with parallel requests from Promise.all
    for (const message of history) {
        const translatedContent = await translateTextToEnglish(message.content);
        translatedHistory.push({ ...message, content: translatedContent });
    }
    return translatedHistory;
};


// --- Sanitization and Schemas ---
const sanitizeStepFromAI = (rawStep: any): Omit<ProgramStep, 'id' | 'isCompleted' | 'source'> => {
    const step = (rawStep && typeof rawStep === 'object' && !Array.isArray(rawStep)) ? rawStep : {};
    const title = typeof step.title === 'string' ? step.title.trim() : 'Untitled Step';
    const schedule = typeof step.schedule === 'string' ? step.schedule.trim() : 'Schedule not set';

    const sanitizeStringArray = (arr: any): string[] => {
        if (!Array.isArray(arr)) return [];
        return arr.map(item => String(item).trim()).filter(item => item !== '');
    };
    const details = sanitizeStringArray(step.details);
    if (details.length === 0) {
        details.push("No details available."); // Ensure details are not empty
    }
    const items_needed = sanitizeStringArray(step.items_needed);
    const key_points = sanitizeStringArray(step.key_points);
    
    const sanitizeTime = (time: any): string | undefined => {
        return (typeof time === 'string' && /^\d{2}:\d{2}$/.test(time)) ? time : undefined;
    };
    const startTime = sanitizeTime(step.startTime);
    const endTime = sanitizeTime(step.endTime);

    const validDays: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const sanitizeDaysOfWeek = (arr: any): ProgramStep['daysOfWeek'] => {
        if (!Array.isArray(arr)) return undefined;
        const filteredDays = arr.filter((day: any): day is DayOfWeek => validDays.includes(day));
        return filteredDays.length > 0 ? filteredDays : undefined;
    };
    const daysOfWeek = sanitizeDaysOfWeek(step.daysOfWeek);
    
    return { title, schedule, details, items_needed, key_points, startTime, endTime, daysOfWeek };
};


const createStepSchema = (lang: Language) => {
    const daysEnum: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const descriptions = translations[lang];
    const fallback = translations.en;

    return {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: descriptions.schemaStepTitleDesc || fallback.schemaStepTitleDesc },
            schedule: { type: Type.STRING, description: descriptions.schemaStepScheduleDesc || fallback.schemaStepScheduleDesc },
            startTime: { type: Type.STRING, description: descriptions.schemaStepStartTimeDesc || fallback.schemaStepStartTimeDesc },
            endTime: { type: Type.STRING, description: descriptions.schemaStepEndTimeDesc || fallback.schemaStepEndTimeDesc },
            daysOfWeek: {
                type: Type.ARRAY,
                description: descriptions.schemaStepDaysOfWeekDesc || fallback.schemaStepDaysOfWeekDesc,
                items: { type: Type.STRING, enum: daysEnum }
            },
            details: { type: Type.ARRAY, description: descriptions.schemaStepDetailsDesc || fallback.schemaStepDetailsDesc, items: { type: Type.STRING } },
            items_needed: { type: Type.ARRAY, description: descriptions.schemaStepItemsNeededDesc || fallback.schemaStepItemsNeededDesc, items: { type: Type.STRING } },
            key_points: { type: Type.ARRAY, description: descriptions.schemaStepKeyPointsDesc || fallback.schemaStepKeyPointsDesc, items: { type: Type.STRING } }
        },
        required: ["title", "schedule", "startTime", "endTime", "daysOfWeek", "details", "items_needed", "key_points"]
    };
};

const createRoadmapSchema = (lang: Language) => {
    const descriptions = translations[lang];
    const fallback = translations.en;

    return {
      type: Type.OBJECT,
      properties: {
        levels: {
          type: Type.ARRAY,
          description: descriptions.schemaRoadmapLevelsDesc || fallback.schemaRoadmapLevelsDesc,
          items: {
            type: Type.OBJECT,
            properties: {
              levelName: { type: Type.STRING, description: descriptions.schemaRoadmapLevelNameDesc || fallback.schemaRoadmapLevelNameDesc },
              levelDescription: { type: Type.STRING, description: descriptions.schemaRoadmapLevelDescDesc || fallback.schemaRoadmapLevelDescDesc },
              steps: { type: Type.ARRAY, description: descriptions.schemaRoadmapLevelStepsDesc || fallback.schemaRoadmapLevelStepsDesc, items: createStepSchema(lang) }
            },
            required: ["levelName", "levelDescription", "steps"]
          }
        }
      },
      required: ["levels"]
    };
};

// --- Core AI Logic Handlers ---

export const generateRoadmap = async (userGoal: UserGoal, lang: Language): Promise<Roadmap> => {
    const systemInstruction = translations[lang].generateRoadmapSystemInstruction;
    const prompt = translations[lang].generateRoadmapPrompt
        .replace('{topic}', userGoal.topic)
        .replace('{currentSituation}', userGoal.currentSituation)
        .replace('{futureGoal}', userGoal.futureGoal);
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: createRoadmapSchema(lang),
                temperature: 0.7,
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        if (!parsedData || !Array.isArray(parsedData.levels)) {
            throw new Error(translations[lang].errorInvalidAiData);
        }

        parsedData.levels.forEach((level: any) => {
            if (level.steps && Array.isArray(level.steps)) {
                level.steps = level.steps.map(sanitizeStepFromAI);
            } else {
                level.steps = [];
            }
        });
        return parsedData as Roadmap;

    } catch (error: any) {
        console.error("Gemini API Error (generateRoadmap):", error);
        throw new Error(translations[lang].errorGeneratePlan);
    }
};

export const generateSingleStep = async (userPrompt: string, lang: Language): Promise<Omit<ProgramStep, 'id' | 'isCompleted' | 'source'>> => {
    const systemInstruction = translations[lang].generateSingleStepSystemInstruction;
    
    const promptForAI = lang === 'en' ? await translateTextToEnglish(userPrompt) : userPrompt;
    const prompt = translations[lang].generateSingleStepPrompt.replace('{userPrompt}', promptForAI);
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: createStepSchema(lang),
                temperature: 0.7,
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        const parsed = JSON.parse(response.text.trim());
        return sanitizeStepFromAI(parsed);
    } catch (error: any) {
        console.error("Gemini API Error (generateSingleStep):", error);
        throw new Error(translations[lang].errorGenerateStep);
    }
};

export const adjustStep = async (step: ProgramStep, userRequest: string, lang: Language): Promise<Omit<ProgramStep, 'id' | 'isCompleted' | 'source'>> => {
    const systemInstruction = translations[lang].adjustStepSystemInstruction;

    const stepForAI = lang === 'en' ? await translateStepToEnglish(step) : step;
    const requestForAI = lang === 'en' ? await translateTextToEnglish(userRequest) : userRequest;

    const prompt = translations[lang].adjustStepPrompt
        .replace('{stepJson}', JSON.stringify({ title: stepForAI.title, schedule: stepForAI.schedule, details: stepForAI.details, items_needed: stepForAI.items_needed, key_points: stepForAI.key_points, startTime: stepForAI.startTime, endTime: stepForAI.endTime, daysOfWeek: stepForAI.daysOfWeek }))
        .replace('{userRequest}', requestForAI);
        
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: createStepSchema(lang),
                temperature: 0.7,
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        const parsed = JSON.parse(response.text.trim());
        return sanitizeStepFromAI(parsed);
    } catch (error: any) {
        console.error("Gemini API Error (adjustStep):", error);
        throw new Error(translations[lang].errorAdjustPlan);
    }
};

export const askAICoachStream = async function* (step: ProgramStep, history: ChatMessage[], lang: Language): AsyncGenerator<string> {
    const stepForAI = lang === 'en' ? await translateStepToEnglish(step) : step;
    const historyForAI = lang === 'en' ? await translateHistoryToEnglish(history) : history;
    
    const joiner = lang === 'ja' ? '、' : ', ';
    const systemInstruction = translations[lang].askAICoachSystemInstruction
      .replace('{title}', stepForAI.title)
      .replace('{schedule}', stepForAI.schedule)
      .replace('{details}', Array.isArray(stepForAI.details) ? stepForAI.details.join(joiner) : '');
    
    const contents = historyForAI.map(message => ({
        role: message.role,
        parts: [{ text: message.content }]
    }));

    try {
        const responseStream = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: contents,
            config: {
                systemInstruction,
                temperature: 0.5
            }
        });

        for await (const chunk of responseStream) {
            yield chunk.text;
        }
    } catch (error: any) {
        console.error("Gemini API Error (askAICoachStream):", error);
        throw new Error(translations[lang].errorAICoach);
    }
};

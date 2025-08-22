
import type { LanguageSpecificData, BilingualData, ProgramStep, PublicRoadmapMetadata, PublicRoadmap, Roadmap, UserGoal, UserSession } from '../types';

// In a real-world application, this would be a secure database.
// For this simulation, we use localStorage.

const USERS_KEY = 'success_path_ai_users_v2';
const SESSION_KEY = 'success_path_ai_session_v2';
const USER_DATA_PREFIX = 'success_path_ai_data_bilingual_'; // New key for new structure
const GUEST_DATA_KEY = 'success_path_ai_guest_data_bilingual_'; // New key for new structure


// Helper to get users from localStorage.
const getUsers = (): Record<string, { password: string; userId: string }> => {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : {};
};

// Helper to save users to localStorage
const saveUsers = (users: Record<string, { password: string; userId: string }>) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const signUp = (email: string, password: string): UserSession => {
    const users = getUsers();
    if (users[email]) {
        throw new Error('このメールアドレスは既に使用されています。');
    }
    const userId = `user_${crypto.randomUUID()}`;
    users[email] = { password, userId };
    saveUsers(users);
    return { email, userId };
};

export const login = (email: string, password: string): UserSession => {
    const users = getUsers();
    const userAccount = users[email];
    if (!userAccount || userAccount.password !== password) {
        throw new Error('メールアドレスまたはパスワードが正しくありません。');
    }
    const sessionData: UserSession = { email, userId: userAccount.userId };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    return sessionData;
};

export const logout = (): void => {
    sessionStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): UserSession | null => {
    const sessionData = sessionStorage.getItem(SESSION_KEY);
    return sessionData ? JSON.parse(sessionData) : null;
};

// --- Data Migration Helper ---
const migrateData = (data: any): LanguageSpecificData => {
    // This function takes old, unstructured data and fits it into the new LanguageSpecificData type.
    const migrateStep = (step: any): ProgramStep => {
        const newStep = { ...step };
        if (typeof newStep.details === 'string') {
            newStep.details = newStep.details.split('\n').filter(Boolean);
        } else if (!Array.isArray(newStep.details)) { newStep.details = []; }

        if (!Array.isArray(newStep.items_needed)) newStep.items_needed = [];
        if (!Array.isArray(newStep.key_points)) newStep.key_points = [];
        if (!Array.isArray(newStep.daysOfWeek)) newStep.daysOfWeek = undefined;
        return newStep as ProgramStep;
    };
    
    if (data.roadmap && data.roadmap.levels) {
        data.roadmap.levels.forEach((level: any) => {
            if (level.steps && Array.isArray(level.steps)) level.steps = level.steps.map(migrateStep);
        });
    }

    if (data.userPlans && Array.isArray(data.userPlans)) {
        data.userPlans = data.userPlans.map(migrateStep);
    }
    
    return {
        roadmap: data.roadmap || null,
        userPlans: data.userPlans || [],
        userGoal: data.userGoal || null,
    };
};

const emptyData: BilingualData = {
    ja: { roadmap: null, userPlans: [], userGoal: null },
    en: { roadmap: null, userPlans: [], userGoal: null },
};

const getBilingualData = (key: string): BilingualData => {
    const data = localStorage.getItem(key);
    if (!data) return { ...emptyData };

    try {
        const parsedData = JSON.parse(data);
        // Check if data is in the new bilingual format
        if (parsedData && parsedData.ja && parsedData.en) {
            return parsedData as BilingualData;
        }
        // If not, assume it's old format and migrate it to the 'ja' property
        console.log("Migrating old data format...");
        const migratedJaData = migrateData(parsedData);
        return {
            ja: migratedJaData,
            en: { roadmap: null, userPlans: [], userGoal: null },
        };
    } catch (e) {
        console.error(`Failed to parse data for key ${key}:`, e);
        // Attempt to clear corrupted data
        localStorage.removeItem(key);
        return { ...emptyData };
    }
}

export const saveUserData = (userId: string, data: BilingualData): void => {
    localStorage.setItem(`${USER_DATA_PREFIX}${userId}`, JSON.stringify(data));
};

export const getUserData = (userId: string): BilingualData => {
    // Legacy migration check
    const oldKey = `success_path_ai_data_${userId}`;
    const oldData = localStorage.getItem(oldKey);
    if (oldData) {
        const migrated = getBilingualData(oldKey);
        saveUserData(userId, migrated); // Save in new format
        localStorage.removeItem(oldKey); // Remove old key
        return migrated;
    }
    return getBilingualData(`${USER_DATA_PREFIX}${userId}`);
};

export const saveGuestData = (data: BilingualData): void => {
    const jaData = data.ja;
    if (jaData.roadmap || jaData.userPlans.length > 0 || jaData.userGoal) {
        localStorage.setItem(GUEST_DATA_KEY, JSON.stringify(data));
    }
};

export const getGuestData = (): BilingualData => {
     // Legacy migration check
    const oldKey = 'success_path_ai_guest_data';
    const oldData = localStorage.getItem(oldKey);
    if (oldData) {
        const migrated = getBilingualData(oldKey);
        saveGuestData(migrated);
        localStorage.removeItem(oldKey);
        return migrated;
    }
    return getBilingualData(GUEST_DATA_KEY);
};

export const clearGuestData = (): void => {
    localStorage.removeItem(GUEST_DATA_KEY);
    localStorage.removeItem('success_path_ai_guest_data'); // legacy key
};

// --- Public Roadmaps ---
const PUBLIC_ROADMAPS_METADATA_KEY = 'success_path_ai_public_roadmaps_metadata';
const PUBLIC_ROADMAP_PREFIX = 'success_path_ai_public_roadmap_';

export const getPublicRoadmapsMetadata = (): PublicRoadmapMetadata[] => {
    const data = localStorage.getItem(PUBLIC_ROADMAPS_METADATA_KEY);
    return data ? JSON.parse(data) : [];
};

const savePublicRoadmapsMetadata = (metadata: PublicRoadmapMetadata[]): void => {
    localStorage.setItem(PUBLIC_ROADMAPS_METADATA_KEY, JSON.stringify(metadata));
};

export const getPublicRoadmap = (id: string): PublicRoadmap | null => {
    const data = localStorage.getItem(`${PUBLIC_ROADMAP_PREFIX}${id}`);
    return data ? JSON.parse(data) : null;
};

export const publishRoadmap = (roadmap: Roadmap, userGoal: UserGoal, userId: string): PublicRoadmapMetadata => {
    const publicId = crypto.randomUUID();
    const metadataList = getPublicRoadmapsMetadata();

    const newMetadata: PublicRoadmapMetadata = {
        id: publicId,
        userGoal,
        kudos: 0,
        publishedAt: new Date().toISOString(),
        levelCount: roadmap.levels.length,
        stepCount: roadmap.levels.reduce((acc, level) => acc + level.steps.length, 0),
        publisherId: userId,
    };

    const newPublicRoadmap: PublicRoadmap = {
        ...newMetadata,
        roadmap,
    };
    
    localStorage.setItem(`${PUBLIC_ROADMAP_PREFIX}${publicId}`, JSON.stringify(newPublicRoadmap));
    metadataList.unshift(newMetadata);
    savePublicRoadmapsMetadata(metadataList);

    return newMetadata;
};

export const deletePublicRoadmap = (id: string, userId: string): void => {
    const metadataList = getPublicRoadmapsMetadata();
    const roadmapToDelete = getPublicRoadmap(id);

    if (!roadmapToDelete) {
        throw new Error("削除対象のプランが見つかりません。");
    }

    if (roadmapToDelete.publisherId !== userId) {
        throw new Error("自分のプランしか削除できません。");
    }

    const newMetadataList = metadataList.filter(meta => meta.id !== id);
    savePublicRoadmapsMetadata(newMetadataList);
    localStorage.removeItem(`${PUBLIC_ROADMAP_PREFIX}${id}`);
};

export const addKudoToRoadmap = (id: string): PublicRoadmapMetadata[] => {
    const metadataList = getPublicRoadmapsMetadata();
    const targetIndex = metadataList.findIndex(meta => meta.id === id);

    if (targetIndex !== -1) {
        metadataList[targetIndex].kudos += 1;
        savePublicRoadmapsMetadata(metadataList);
    }
    return metadataList;
};

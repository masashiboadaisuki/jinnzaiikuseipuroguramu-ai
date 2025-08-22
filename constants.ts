
export const XP_PER_STEP = 100;

export const LEVELS_CONFIG = [
    { key: 'levelBeginner', xpThreshold: 0, color: 'text-cyan-400', bgColor: 'bg-cyan-900/50', chartColor: '#22d3ee' },
    { key: 'levelIntermediate', xpThreshold: 300, color: 'text-lime-400', bgColor: 'bg-lime-900/50', chartColor: '#a3e635' },
    { key: 'levelAdvanced', xpThreshold: 700, color: 'text-fuchsia-400', bgColor: 'bg-fuchsia-900/50', chartColor: '#d946ef' },
    { key: 'levelMaster', xpThreshold: 1200, color: 'text-amber-400', bgColor: 'bg-amber-900/50', chartColor: '#f59e0b' },
];

export const getLevels = (t: (key: string) => string) => 
    LEVELS_CONFIG.map(level => ({
        ...level,
        name: t(level.key),
    }));

export const findLevelInfo = (levelName: string) => {
    // Hardcoded bilingual names for robust matching.
    const allNames: { [key: string]: string[] } = {
        levelBeginner: ['初級者', 'Beginner'],
        levelIntermediate: ['中級者', 'Intermediate'],
        levelAdvanced: ['上級者', 'Advanced'],
        levelMaster: ['達人', 'Master'],
    };

    for (const config of LEVELS_CONFIG) {
        const names = allNames[config.key];
        if (names && names.some(name => levelName.includes(name))) {
            return config;
        }
    }
    return LEVELS_CONFIG[0]; // fallback
};

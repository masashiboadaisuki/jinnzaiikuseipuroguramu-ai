
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getLevels } from '../constants';
import { TrophyIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface ProgressChartProps {
    totalXp: number;
}

const ProgressChart: React.FC<ProgressChartProps> = ({ totalXp }) => {
    const { t } = useLanguage();
    const LEVELS = useMemo(() => getLevels(t), [t]);

    const { currentLevel, nextLevel, progressPercentage, isMaxLevel } = useMemo(() => {
        let currentLevel = LEVELS[0];
        for (let i = LEVELS.length - 1; i >= 0; i--) {
            if (totalXp >= LEVELS[i].xpThreshold) {
                currentLevel = LEVELS[i];
                break;
            }
        }

        const currentLevelIndex = LEVELS.findIndex(l => l.name === currentLevel.name);
        const nextLevel = currentLevelIndex < LEVELS.length - 1 ? LEVELS[currentLevelIndex + 1] : null;
        const isMaxLevel = !nextLevel;

        let progressPercentage = 100;
        if (nextLevel) {
            const xpInCurrentLevel = totalXp - currentLevel.xpThreshold;
            const xpForNextLevel = nextLevel.xpThreshold - currentLevel.xpThreshold;
            progressPercentage = Math.min(100, (xpInCurrentLevel / xpForNextLevel) * 100);
        }

        return { currentLevel, nextLevel, progressPercentage, isMaxLevel };
    }, [totalXp, LEVELS]);

    const chartData = [
        { name: 'Progress', value: progressPercentage },
        { name: 'Remaining', value: 100 - progressPercentage },
    ];

    const COLORS = [currentLevel.chartColor, '#334155']; // slate-700

    return (
        <div className="p-4 rounded-lg border border-slate-700 bg-slate-800 shadow-lg">
            <h3 className="text-xl font-bold text-slate-100 mb-2 text-center">{t('progressTitle')}</h3>
            <div className="relative w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius="70%"
                            outerRadius="100%"
                            startAngle={90}
                            endAngle={-270}
                            paddingAngle={0}
                            dataKey="value"
                            stroke="none"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    {isMaxLevel ? (
                        <>
                            <TrophyIcon className={`w-10 h-10 ${currentLevel.color}`} />
                            <p className={`font-bold text-lg mt-1 ${currentLevel.color}`}>
                                {currentLevel.name}
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-sm text-slate-400">{t('progressLevel').toUpperCase()}</p>
                            <p className={`font-bold text-2xl ${currentLevel.color}`}>{currentLevel.name}</p>
                        </>
                    )}
                </div>
            </div>
            <div className="text-center mt-2">
                <p className="text-sm text-slate-400">
                    {t('progressTotalXp')}: <span className="font-bold text-lg text-slate-200">{totalXp.toLocaleString()}</span>
                </p>
                {!isMaxLevel && nextLevel && (
                     <p className="text-xs text-slate-500 mt-1">
                        {t('progressNextLevel').replace('{xp}', (nextLevel.xpThreshold - totalXp).toLocaleString())}
                    </p>
                )}
                {isMaxLevel && (
                    <p className="text-xs text-amber-400 font-semibold mt-1">
                        {t('progressMaxLevel')}
                    </p>
                )}
            </div>
        </div>
    );
};

export default ProgressChart;
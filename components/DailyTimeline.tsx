
import React, { useState, useMemo } from 'react';
import type { ProgramStep, DayOfWeek } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

const timeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return 0;
    return hours * 60 + minutes;
};

const TimelineItem: React.FC<{ step: ProgramStep, timelineStartHour: number }> = ({ step, timelineStartHour }) => {
    if (!step.startTime || !step.endTime) return null;

    const startMinutes = timeToMinutes(step.startTime);
    const endMinutes = timeToMinutes(step.endTime);
    const duration = endMinutes - startMinutes;

    if (duration <= 0) return null;

    // The timeline is rendered from timelineStartHour to 24:00.
    // The total duration shown in the timeline view in minutes.
    const timelineVisibleMinutes = (24 - timelineStartHour) * 60;
    
    // Position of the item from the top of the timeline container.
    const topOffsetMinutes = startMinutes - (timelineStartHour * 60);

    // Calculate top and height as percentages of the container.
    const top = (topOffsetMinutes / timelineVisibleMinutes) * 100;
    const height = (duration / timelineVisibleMinutes) * 100;
  
    // Don't render items that are outside the visible time range.
    if (top < 0 || top > 100) return null;

    const bgColor = step.source === 'ai' ? 'bg-cyan-600/80' : 'bg-amber-600/80';
    const borderColor = step.source === 'ai' ? 'border-cyan-400' : 'border-amber-400';

    return (
        <div
            className={`absolute left-[3.5rem] right-0 ${bgColor} ${borderColor} border-l-4 rounded p-2 text-white overflow-hidden shadow-lg backdrop-blur-sm`}
            style={{ top: `${top}%`, height: `${Math.max(height, 2)}%` }} // min height for visibility
            title={`${step.title} (${step.startTime} - ${step.endTime})`}
        >
            <p className="font-bold text-xs truncate">{step.title}</p>
            <p className="text-xs opacity-80">{`${step.startTime} - ${step.endTime}`}</p>
        </div>
    );
};


interface DailyTimelineProps {
    scheduledStepsByDay: Record<number, ProgramStep[]>;
}


const DailyTimeline: React.FC<DailyTimelineProps> = ({ scheduledStepsByDay }) => {
    const { lang, t } = useLanguage();
    const [displayDate, setDisplayDate] = useState(new Date());

    const changeDay = (amount: number) => {
        setDisplayDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() + amount);
            return newDate;
        });
    };
    
    const scheduledSteps = useMemo(() => {
        const currentDay = displayDate.getDay();
        return scheduledStepsByDay[currentDay] || [];
    }, [displayDate, scheduledStepsByDay]);

    const timelineStartHour = 6;
    const hours = Array.from({ length: 24 - timelineStartHour }, (_, i) => i + timelineStartHour);
    
    const dateFormatter = useMemo(() => new Intl.DateTimeFormat(t('locale'), { month: 'long', day: 'numeric', weekday: 'short' }), [t]);

    return (
        <div className="p-4 rounded-lg border border-slate-700 bg-slate-800 shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeDay(-1)} className="p-1 text-slate-400 hover:text-white transition-colors rounded-full bg-slate-700 hover:bg-slate-600"><ChevronLeftIcon className="w-5 h-5" /></button>
                <h3 className="font-bold text-base text-center text-slate-200 tabular-nums">
                    {dateFormatter.format(displayDate)}
                </h3>
                <button onClick={() => changeDay(1)} className="p-1 text-slate-400 hover:text-white transition-colors rounded-full bg-slate-700 hover:bg-slate-600"><ChevronRightIcon className="w-5 h-5" /></button>
            </div>
            
            <div className="relative h-[28rem] overflow-y-auto pr-2">
                {/* Hour markers and lines */}
                <div className="relative">
                    {hours.map(hour => (
                        <div key={hour} className="relative" style={{ height: '3.5rem' }}>
                            <div className="flex items-start">
                                <span className="absolute -top-2 left-0 text-xs text-slate-500 font-mono">{`${String(hour).padStart(2, '0')}:00`}</span>
                                <div className="border-t border-dashed border-slate-700/80 ml-14 w-full mt-[1.75rem]"></div>
                            </div>
                        </div>
                    ))}
                    {hours.map((hour, index) => {
                       if(index === hours.length-1) return null;
                       return <div key={`${hour}-half`} className="absolute w-full border-t border-dotted border-slate-700/50" style={{top: `${(index * 3.5) + 1.75}rem`, left: '3.5rem'}}></div>
                    })}
                     
                    {/* Scheduled items */}
                    {scheduledSteps.map(step => (
                        <TimelineItem key={step.id} step={step} timelineStartHour={timelineStartHour} />
                    ))}
                </div>

                {scheduledSteps.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-500">
                        <CalendarIcon className="w-12 h-12 mb-2" />
                        <p className="font-semibold">{t('noEventsForThisDay')}</p>
                        <p className="text-xs">{t('noEventsForThisDaySubtext')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DailyTimeline;
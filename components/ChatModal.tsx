
import React, { useState, useEffect, useRef } from 'react';
import type { ProgramStep, ChatMessage } from '../types';
import { XIcon, PaperAirplaneIcon, RobotIcon, UserCircleIcon, LoadingIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    step: ProgramStep;
    chatHistory: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
}

const ChatModal: React.FC<ChatModalProps> = ({ isOpen, onClose, step, chatHistory, onSendMessage, isLoading }) => {
    const { t } = useLanguage();
    const [message, setMessage] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [chatHistory, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim() && !isLoading) {
            onSendMessage(message);
            setMessage('');
        }
    };
    
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 w-full max-w-2xl h-[80vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <header className="flex-shrink-0 p-4 border-b border-slate-700 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-cyan-400">{t('chatTitle')}</h3>
                        <p className="text-sm text-slate-400 truncate pr-4">{t('topic')}: {step.title}</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors"
                        aria-label={t('closeChat')}
                    >
                        <XIcon className="h-6 w-6" />
                    </button>
                </header>

                {/* Chat Area */}
                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                    {chatHistory.map((chat, index) => {
                        const isLastMessage = index === chatHistory.length - 1;
                        const isModelLoading = isLastMessage && chat.role === 'model' && isLoading;

                        return (
                            <div key={index} className={`flex items-start gap-3 ${chat.role === 'user' ? 'justify-end' : ''}`}>
                               {chat.role === 'model' && <RobotIcon className="w-8 h-8 flex-shrink-0 text-cyan-400 bg-slate-700 p-1 rounded-full" />}
                                <div className={`max-w-md lg:max-w-lg p-3 rounded-lg ${chat.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                                    {isModelLoading && chat.content === '' ? (
                                        <div className="flex items-center">
                                            <LoadingIcon className="w-5 h-5 animate-spin mr-2" />
                                            <span>{t('thinking')}</span>
                                        </div>
                                    ) : (
                                        <p className="whitespace-pre-wrap">{chat.content || ' '}</p>
                                    )}
                                </div>
                                {chat.role === 'user' && <UserCircleIcon className="w-8 h-8 flex-shrink-0 text-slate-400" />}
                            </div>
                        );
                    })}
                    <div ref={chatEndRef} />
                </div>
                
                {/* Input Form */}
                <footer className="flex-shrink-0 p-4 border-t border-slate-700">
                    <form onSubmit={handleSubmit} className="flex items-center gap-2">
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder={t('chatPlaceholder')}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500 placeholder-slate-500"
                            autoFocus
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={!message.trim() || isLoading}
                            className="p-2 bg-cyan-600 text-white rounded-lg transition-colors hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
                            aria-label={t('sendMessage')}
                        >
                            <PaperAirplaneIcon className="h-6 w-6" />
                        </button>
                    </form>
                </footer>
            </div>
        </div>
    );
};

export default ChatModal;

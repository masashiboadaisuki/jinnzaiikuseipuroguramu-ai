import React, { useState, useEffect } from 'react';
import { LoadingIcon } from './Icons';
import * as authService from '../services/authService';
import type { UserSession } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ContactFormProps {
    onClose: () => void;
}

const ContactForm: React.FC<ContactFormProps> = ({ onClose }) => {
    const { t } = useLanguage();
    const FEEDBACK_TYPES = [t('feedbackTypeOpinion'), t('feedbackTypeBug'), t('feedbackTypeSupport'), t('feedbackTypeOther')];
    const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mldllvkv';

    const [email, setEmail] = useState('');
    const [feedbackType, setFeedbackType] = useState(FEEDBACK_TYPES[0]);
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const currentUser: UserSession | null = authService.getCurrentUser();
        if (currentUser) {
            setEmail(currentUser.email);
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) {
            setError(t('errorEnterMessage'));
            return;
        }
        if (!FORMSPREE_ENDPOINT) {
            console.error("Formspree endpoint is not configured. Please set FORMSPREE_ENDPOINT environment variable.");
            setError(t('errorContactConfig'));
            return;
        }

        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(FORMSPREE_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    feedbackType: feedbackType,
                    message: message,
                }),
            });
            
            if (response.ok) {
                setIsSubmitting(false);
                setIsSubmitted(true);
                setTimeout(() => {
                    onClose();
                }, 2500);
            } else {
                const data = await response.json();
                if (Object.prototype.hasOwnProperty.call(data, 'errors')) {
                    throw new Error(data["errors"].map((err: any) => err["message"]).join(", "));
                } else {
                    throw new Error(t('errorUnknown'));
                }
            }
        } catch (err: any) {
            setError(err.message || t('errorUnknown'));
            setIsSubmitting(false);
        }
    };
    
    if (isSubmitted) {
        return (
            <div className="text-center">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">{t('contactSubmittedTitle')}</h3>
                <p className="text-slate-300">{t('contactSubmittedMessage')}</p>
                <p className="text-slate-400 text-sm mt-4">{t('contactSubmittedSubtext')}</p>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xl font-bold text-center text-cyan-400 mb-4">{t('contactTitle')}</h3>
            
            {error && <p className="text-red-400 text-sm text-center mb-2">{error}</p>}
            
            <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-300 mb-1">{t('contactEmailLabel')}</label>
                <input 
                    type="email" 
                    id="contact-email" 
                    name="email"
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    placeholder="user@example.com"
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500" 
                />
            </div>
            
             <div>
                <label htmlFor="feedback-type" className="block text-sm font-medium text-slate-300 mb-1">{t('contactTypeLabel')}</label>
                 <select 
                    id="feedback-type" 
                    name="feedbackType"
                    value={feedbackType} 
                    onChange={e => setFeedbackType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500"
                >
                    {FEEDBACK_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                 </select>
            </div>

            <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-300 mb-1">{t('contactMessageLabel')}</label>
                <textarea 
                    id="contact-message" 
                    name="message"
                    value={message} 
                    onChange={e => setMessage(e.target.value)} 
                    rows={5} 
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500"
                    placeholder={t('contactMessagePlaceholder')}
                    required 
                />
            </div>
            
            <div className="mt-6 flex justify-end gap-4">
                 <button 
                    type="button" 
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                >
                    {t('cancel')}
                </button>
                <button 
                    type="submit" 
                    className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 shadow-lg shadow-cyan-900/50 flex items-center gap-2 disabled:bg-slate-700 disabled:cursor-not-allowed"
                    disabled={isSubmitting || !message.trim()}
                >
                    {isSubmitting && <LoadingIcon className="w-5 h-5 animate-spin" />}
                    {isSubmitting ? t('submitting') : t('submit')}
                </button>
            </div>
        </form>
    );
};

export default ContactForm;
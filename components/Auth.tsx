
import React, { useState } from 'react';
import * as authService from '../services/authService';
import type { UserSession } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface AuthProps {
    onLoginSuccess: (userSession: UserSession) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
    const { t } = useLanguage();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        
        if (!isLogin && password !== confirmPassword) {
            setError(t('errorPasswordMismatch'));
            return;
        }

        setIsLoading(true);
        try {
            let session: UserSession;
            if (isLogin) {
                session = authService.login(email, password);
            } else {
                // Sign up and then automatically log in
                authService.signUp(email, password);
                session = authService.login(email, password);
            }
            onLoginSuccess(session);
        } catch (err: any) {
            const errorMessage = err.message || t('errorUnknown');
            if (errorMessage.includes("already in use") || errorMessage.includes("既に")) {
                setError(t('errorEmailInUse'));
            } else if (errorMessage.includes("Incorrect") || errorMessage.includes("正しくありません")) {
                setError(t('errorIncorrectCredentials'));
            } else {
                setError(errorMessage);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <h2 className="text-xl font-bold text-center text-slate-100 mb-2">
                {isLogin ? t('login') : t('signUp')}
            </h2>
            <p className="text-center text-slate-400 mb-4 text-sm">
                {isLogin ? t('loginPrompt') : t('signUpPrompt')}
            </p>

            {error && (
                <div className="bg-red-900/50 text-red-300 p-3 rounded-lg mb-4 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-cyan-400 mb-1">
                        {t('emailAddress')}
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-shadow duration-200"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-cyan-400 mb-1">
                        {t('password')}
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-shadow duration-200"
                        required
                    />
                </div>
                {!isLogin && (
                    <div>
                        <label htmlFor="confirm-password" className="block text-sm font-medium text-cyan-400 mb-1">
                            {t('confirmPassword')}
                        </label>
                        <input
                            id="confirm-password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-shadow duration-200"
                            required
                        />
                    </div>
                )}
                <button
                    type="submit"
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 shadow-md shadow-cyan-900/40 text-base disabled:bg-slate-700 disabled:cursor-not-allowed"
                    disabled={isLoading}
                >
                    {isLoading ? t('processing') : (isLogin ? t('login') : t('signUpAndLogin'))}
                </button>
            </form>

            <div className="mt-4 text-center">
                <button
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError(null);
                    }}
                    className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline"
                >
                    {isLogin ? t('toggleToSignUp') : t('toggleToLogin')}
                </button>
            </div>
        </div>
    );
};

export default Auth;

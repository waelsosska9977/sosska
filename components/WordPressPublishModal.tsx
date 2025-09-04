import React, { useState, FormEvent, useEffect } from 'react';
import { WordPressCredentials } from '../services/wordpressService';

interface WordPressPublishModalProps {
    isOpen: boolean;
    onClose: () => void;
    onPublish: (credentials: WordPressCredentials, postStatus: 'publish' | 'draft') => void;
    publishingState: 'idle' | 'publishing' | 'success' | 'error';
    error: string | null;
    publishedUrl: string;
}

export const WordPressPublishModal: React.FC<WordPressPublishModalProps> = ({ isOpen, onClose, onPublish, publishingState, error, publishedUrl }) => {
    const [credentials, setCredentials] = useState<WordPressCredentials>({
        siteUrl: '',
        username: '',
        applicationPassword: '',
    });
    const [postStatus, setPostStatus] = useState<'publish' | 'draft'>('draft');
    const [saveCredentials, setSaveCredentials] = useState<boolean>(false);

    useEffect(() => {
        if (isOpen) {
            const savedCreds = localStorage.getItem('wpCredentials');
            if (savedCreds) {
                try {
                    const parsedCreds: WordPressCredentials = JSON.parse(savedCreds);
                    setCredentials(parsedCreds);
                    setSaveCredentials(true);
                } catch (e) {
                    console.error("Failed to parse saved credentials", e);
                    localStorage.removeItem('wpCredentials');
                }
            }
        }
    }, [isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCredentials(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (saveCredentials) {
            localStorage.setItem('wpCredentials', JSON.stringify(credentials));
        } else {
            localStorage.removeItem('wpCredentials');
        }
        onPublish(credentials, postStatus);
    };

    if (!isOpen) return null;

    const renderContent = () => {
        switch (publishingState) {
            case 'publishing':
                return (
                    <div className="text-center p-8">
                        <svg className="animate-spin h-10 w-10 text-blue-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <p className="mt-4 font-semibold text-lg">جارٍ النشر على ووردبريس...</p>
                        <p className="text-sm text-slate-300">قد تستغرق هذه العملية دقيقة أو دقيقتين، خاصة عند رفع الصور.</p>
                    </div>
                );
            case 'success':
                return (
                     <div className="text-center p-8">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-500 mx-auto" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        <h3 className="text-2xl font-bold mt-4">تم النشر بنجاح!</h3>
                        <p className="mt-2 text-slate-300">تم نشر مقالك بنجاح على موقعك.</p>
                        <a href={publishedUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block w-full px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition">
                            عرض المقال في ووردبريس
                        </a>
                    </div>
                )
            case 'error':
                 return (
                    <div className="text-center p-8">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500 mx-auto" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                        <h3 className="text-2xl font-bold mt-4">فشل النشر</h3>
                        <p className="mt-2 text-red-400 bg-red-900/20 p-3 rounded-md">{error}</p>
                        <button onClick={onClose} className="mt-6 w-full px-4 py-3 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-700 transition">
                            إغلاق
                        </button>
                    </div>
                )
            case 'idle':
            default:
                return (
                     <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="siteUrl" className="block text-sm font-medium">رابط موقع ووردبريس</label>
                            <input type="url" name="siteUrl" id="siteUrl" value={credentials.siteUrl} onChange={handleChange} placeholder="https://example.com" required className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium">اسم المستخدم</label>
                            <input type="text" name="username" id="username" value={credentials.username} onChange={handleChange} required className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="applicationPassword" className="block text-sm font-medium">كلمة مرور التطبيق</label>
                            <input type="password" name="applicationPassword" id="applicationPassword" value={credentials.applicationPassword} onChange={handleChange} required className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                            <p className="mt-1 text-xs text-slate-300">
                                هذه ليست كلمة المرور الرئيسية لحسابك. <a href="https://wordpress.org/documentation/article/application-passwords/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">تعرّف على كيفية إنشائها</a>.
                            </p>
                        </div>
                         <div className="flex items-center gap-2 pt-2">
                           <input 
                               type="checkbox" 
                               id="saveCredentials" 
                               checked={saveCredentials} 
                               onChange={(e) => setSaveCredentials(e.target.checked)} 
                               className="h-4 w-4 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                           />
                           <label htmlFor="saveCredentials" className="text-sm font-medium text-slate-300">حفظ البيانات للاستخدام المستقبلي</label>
                        </div>
                        <div>
                            <label htmlFor="postStatus" className="block text-sm font-medium">حالة المقال</label>
                            <select id="postStatus" value={postStatus} onChange={(e) => setPostStatus(e.target.value as 'publish' | 'draft')} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:ring-blue-500 focus:border-blue-500">
                                <option value="draft">مسودة (مُستحسن)</option>
                                <option value="publish">نشر فوري</option>
                            </select>
                        </div>
                        <div className="text-xs p-3 bg-yellow-900/20 text-yellow-300 rounded-md">
                            <strong>ملاحظة هامة:</strong> قد تحتاج إلى تثبيت إضافة <a href="https://wordpress.org/plugins/wp-cors/" target="_blank" rel="noopener noreferrer" className="font-bold underline">WP-CORS</a> على موقعك وتفعيلها لكي تعمل هذه الميزة بشكل صحيح.
                        </div>
                        <div className="pt-4 flex justify-end gap-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-700 rounded-md hover:bg-slate-600 transition">إلغاء</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition">نشر الآن</button>
                        </div>
                    </form>
                );
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-md max-h-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold">النشر على ووردبريس</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="p-6">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};
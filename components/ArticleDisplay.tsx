import React, { useState, useCallback, useMemo } from 'react';

interface ArticleDisplayProps {
    articleHtml: string;
    featuredImageUrl: string;
    onPublishClick: () => void;
}

const ActionBar: React.FC<{ onCopy: () => void; onPreview: () => void; onPublish: () => void; copyStatus: 'idle' | 'copied'; wordCount: number }> = 
({ onCopy, onPreview, onPublish, copyStatus, wordCount }) => {
    return (
        <div className="sticky top-4 z-10 bg-slate-900/70 backdrop-blur-md p-3 rounded-xl shadow-md border border-slate-800 mb-6">
            <div className="flex justify-between items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                    <button onClick={onCopy} aria-label={copyStatus === 'copied' ? 'تم نسخ المحتوى' : 'نسخ المحتوى'} className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition duration-200 text-sm font-semibold">
                        {copyStatus === 'copied' ? (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                <span>تم النسخ!</span>
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                <span>نسخ</span>
                            </>
                        )}
                    </button>
                    <button onClick={onPreview} aria-label="معاينة المقال في تبويب جديد" className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition duration-200 text-sm font-semibold">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        <span>معاينة</span>
                    </button>
                     <button onClick={onPublish} aria-label="النشر على ووردبريس" className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200 text-sm font-semibold">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" /><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" /></svg>
                        <span>نشر</span>
                    </button>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 text-slate-300 text-sm font-semibold" aria-live="polite">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <span>{wordCount} كلمة</span>
                </div>
            </div>
        </div>
    );
};


export const ArticleDisplay: React.FC<ArticleDisplayProps> = ({ articleHtml, featuredImageUrl, onPublishClick }) => {
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

    const plainTextForWordCount = useMemo(() => {
        if (!articleHtml) return '';
        const div = document.createElement('div');
        div.innerHTML = articleHtml;
        return div.textContent || div.innerText || '';
    }, [articleHtml]);

    const wordCount = useMemo(() => {
        return plainTextForWordCount.trim().split(/\s+/).filter(Boolean).length;
    }, [plainTextForWordCount]);

    const handleCopy = useCallback(() => {
        if (!articleHtml) return;
        try {
            const type = "text/html";
            const blob = new Blob([articleHtml], { type });
            const data = [new ClipboardItem({ [type]: blob })];
            navigator.clipboard.write(data).then(() => {
                setCopyStatus('copied');
                setTimeout(() => setCopyStatus('idle'), 2000);
            }, () => { // Fallback
                navigator.clipboard.writeText(plainTextForWordCount).then(() => {
                    setCopyStatus('copied');
                    setTimeout(() => setCopyStatus('idle'), 2000);
                });
            });
        } catch (e) {
             navigator.clipboard.writeText(plainTextForWordCount).then(() => {
                setCopyStatus('copied');
                setTimeout(() => setCopyStatus('idle'), 2000);
            });
        }
    }, [articleHtml, plainTextForWordCount]);

    const handlePreview = useCallback(() => {
        const previewWindow = window.open('', '_blank');
        if (previewWindow) {
            previewWindow.document.write(`
            <!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>معاينة المقال</title><script src="https://cdn.tailwindcss.com"></script><script src="https://cdn.tailwindcss.com?plugins=typography"></script><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"><style>body { font-family: 'Cairo', sans-serif; }</style></head><body class="bg-gray-900 font-sans"><main class="container mx-auto px-4 py-8"><article class="prose prose-lg prose-invert max-w-4xl mx-auto">${articleHtml}</article></main></body></html>`);
            previewWindow.document.close();
        }
    }, [articleHtml]);

    return (
        <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800">
            <div className="p-6 md:p-8">
                 <ActionBar
                    onCopy={handleCopy}
                    onPreview={handlePreview}
                    onPublish={onPublishClick}
                    copyStatus={copyStatus}
                    wordCount={wordCount}
                />
                
                {featuredImageUrl && (
                    <div className="mb-8 border-b border-slate-800 pb-8">
                        <h3 className="text-lg font-bold text-slate-300 mb-3 uppercase tracking-wider">الصورة البارزة</h3>
                        <figure className="wp-block-image size-large">
                             <img src={featuredImageUrl} alt="الصورة البارزة للمقال" className="rounded-lg shadow-md w-full object-cover" />
                        </figure>
                    </div>
                )}

                <article 
                    className="prose prose-lg prose-invert max-w-none prose-h1:font-extrabold prose-h2:font-bold prose-h2:text-blue-400 rtl"
                    dangerouslySetInnerHTML={{ __html: articleHtml }}
                />
            </div>
        </div>
    );
};
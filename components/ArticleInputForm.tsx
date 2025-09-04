import React from 'react';

interface ArticleInputFormProps {
    // Idea Generator props
    mainTopic: string;
    setMainTopic: (topic: string) => void;
    onGenerateIdeas: () => void;
    isGeneratingIdeas: boolean;
    ideas: string[];
    onSelectIdea: (idea: string) => void;
    isExtractingKeywords: boolean;
    ideaError: string | null;

    // Content props
    topic: string;
    setTopic: (topic: string) => void;
    keywords: string;
    setKeywords: (keywords: string) => void;
    onSubmit: () => void;
    isLoading: boolean;
    contentType: 'article' | 'video';
    setContentType: (type: 'article' | 'video') => void;
    imageCount: number;
    setImageCount: (count: number) => void;
    imageDescription: string;
    setImageDescription: (description: string) => void;
}

export const ArticleInputForm: React.FC<ArticleInputFormProps> = ({
    mainTopic, setMainTopic, onGenerateIdeas, isGeneratingIdeas, ideas, onSelectIdea, isExtractingKeywords, ideaError,
    topic, setTopic, keywords, setKeywords, onSubmit, isLoading, contentType, setContentType, imageCount, setImageCount, imageDescription, setImageDescription
}) => {
    const handleIdeaSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerateIdeas();
    };

    const handleArticleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <div className="bg-slate-900 p-6 rounded-xl shadow-lg border border-slate-800 space-y-8">
            {/* Step 1: Idea Generator */}
            <div id="idea-generator">
                <div className="space-y-2 mb-6">
                    <h2 className="text-2xl font-bold text-white">الخطوة 1: ابحث عن فكرة</h2>
                    <p className="text-slate-300">
                        أدخل موضوعًا عامًا وسيقوم الذكاء الاصطناعي باقتراح أفكار مقالات لك.
                    </p>
                </div>
                <form onSubmit={handleIdeaSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="main-topic" className="block text-md font-medium text-slate-300 mb-2">
                            الموضوع الرئيسي
                        </label>
                        <input
                            type="text"
                            id="main-topic"
                            value={mainTopic}
                            onChange={(e) => setMainTopic(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-white"
                            placeholder="مثال: التسويق الرقمي، السفر الاقتصادي"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isGeneratingIdeas}
                        className="w-full bg-slate-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-slate-600 transition duration-300 disabled:bg-slate-800 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isGeneratingIdeas ? 'جاري توليد الأفكار...' : 'توليد أفكار'}
                    </button>
                </form>

                {isGeneratingIdeas && <div className="text-center py-4 text-slate-400">جاري البحث عن أفكار...</div>}
                {ideaError && <div className="text-red-400 bg-red-900/20 p-3 rounded-md mt-4">{ideaError}</div>}
                {ideas.length > 0 && (
                    <div className="mt-6 space-y-3">
                        <h3 className="font-bold text-slate-200">الأفكار المقترحة:</h3>
                        <ul className="space-y-2">
                            {ideas.map((idea, index) => (
                                <li key={index} className="bg-slate-800 p-3 rounded-lg flex justify-between items-center gap-2">
                                    <span className="text-slate-300 flex-1">{idea}</span>
                                    <button
                                        onClick={() => onSelectIdea(idea)}
                                        className="text-sm bg-blue-600 text-white font-semibold py-1 px-3 rounded-md hover:bg-blue-700 transition-colors shrink-0"
                                    >
                                        استخدم هذه الفكرة
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <hr className="border-slate-700" />

            {/* Step 2: Content Creator */}
            <div id="content-creator">
                <div className="space-y-2 mb-6">
                    <h2 className="text-2xl font-bold text-white">الخطوة 2: إنشاء المحتوى</h2>
                    <p className="text-slate-300">
                        اختر نوع المحتوى، ثم استخدم الفكرة المختارة أو أدخل موضوعًا مخصصًا.
                    </p>
                </div>
                <form onSubmit={handleArticleSubmit} className="space-y-6">
                     <div className="space-y-2">
                        <label className="block text-md font-medium text-slate-300 mb-2">نوع المحتوى</label>
                        <div className="flex gap-4 p-2 bg-slate-800 rounded-lg border border-slate-700">
                            <label className="flex-1 text-center items-center gap-2 cursor-pointer p-2 rounded-md transition-colors" style={{backgroundColor: contentType === 'article' ? '#0f172a' : 'transparent'}}>
                                <input
                                    type="radio"
                                    name="contentType"
                                    value="article"
                                    checked={contentType === 'article'}
                                    onChange={() => setContentType('article')}
                                    className="sr-only"
                                />
                                <span className="text-slate-300 font-semibold">مقال مع صور</span>
                            </label>
                            <label className="flex-1 text-center items-center gap-2 cursor-pointer p-2 rounded-md transition-colors" style={{backgroundColor: contentType === 'video' ? '#0f172a' : 'transparent'}}>
                                <input
                                    type="radio"
                                    name="contentType"
                                    value="video"
                                    checked={contentType === 'video'}
                                    onChange={() => setContentType('video')}
                                    className="sr-only"
                                />
                                <span className="text-slate-300 font-semibold">فيديو</span>
                            </label>
                        </div>
                    </div>
                    
                    <div>
                        <label htmlFor="topic" className="block text-md font-medium text-slate-300 mb-2">
                            موضوع المحتوى
                        </label>
                        <input
                            type="text"
                            id="topic"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-white"
                            required
                            placeholder="اختر فكرة من الأعلى أو اكتب موضوعك هنا"
                        />
                    </div>

                     <div>
                        <label htmlFor="keywords" className="flex items-center gap-2 text-md font-medium text-slate-300 mb-2">
                            <span>الكلمات المفتاحية (افصل بينها بفاصلة)</span>
                            {isExtractingKeywords && <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>}
                        </label>
                        <textarea
                            id="keywords"
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-white"
                            rows={3}
                            placeholder="سيتم توليدها تلقائيًا عند اختيار فكرة..."
                        />
                    </div>
                    
                    {contentType === 'article' && (
                        <div>
                            <label htmlFor="image-count" className="block text-md font-medium text-slate-300 mb-2">
                                عدد الصور
                            </label>
                            <select
                                id="image-count"
                                value={imageCount}
                                onChange={(e) => setImageCount(Number(e.target.value))}
                                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 appearance-none bg-no-repeat text-white"
                                style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'left 0.75rem center', backgroundSize: '1.5em 1.5em' }}
                            >
                                <option value={0}>بدون صور</option>
                                <option value={1}>1 صورة</option>
                                <option value={2}>2 صورتان</option>
                                <option value={3}>3 صور</option>
                                <option value={4}>4 صور</option>
                                <option value={5}>5 صور</option>
                                <option value={6}>6 صور</option>
                                <option value={7}>7 صور</option>
                                <option value={8}>8 صور</option>
                            </select>
                        </div>
                    )}

                    <div>
                        <label htmlFor="image-description" className="block text-md font-medium text-slate-300 mb-2">
                           وصف مرئي (اختياري)
                        </label>
                        <textarea
                            id="image-description"
                            value={imageDescription}
                            onChange={(e) => setImageDescription(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-white"
                            rows={3}
                            placeholder="صف المشهد الذي تريده في الصور أو الفيديو لنتائج أفضل. مثال: رجل أعمال يعمل على حاسوبه في مقهى عصري."
                            aria-describedby="image-description-helper"
                        />
                         <p id="image-description-helper" className="mt-1 text-xs text-slate-400">إذا تركته فارغًا، سيقوم الذكاء الاصطناعي بتوليد وصف تلقائي بناءً على موضوع المحتوى.</p>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !topic}
                        className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-300 disabled:bg-blue-800/50 disabled:text-slate-300 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>جارٍ الإنشاء...</span>
                            </>
                        ) : (
                            contentType === 'article' ? 'أنشئ المقال' : 'أنشئ الفيديو'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

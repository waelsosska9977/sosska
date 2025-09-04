import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ArticleInputForm } from './components/ArticleInputForm';
import { ArticleDisplay } from './components/ArticleDisplay';
import { Loader } from './components/Loader';
import { ErrorMessage } from './components/ErrorMessage';
import { generateArticle, generateImageForArticle, generateArticleIdeas, extractKeywords, generateVideo, getVideosOperation } from './services/geminiService';
import { WordPressPublishModal } from './components/WordPressPublishModal';
import { publishToWordPress, WordPressCredentials } from './services/wordpressService';
import { VideoDisplay } from './components/VideoDisplay';

// New component for handling image generation errors specifically
interface ImageGenerationErrorProps {
    message: string;
    imageDescription: string;
    setImageDescription: (description: string) => void;
    onRetry: () => void;
    isLoading: boolean;
}

const ImageGenerationError: React.FC<ImageGenerationErrorProps> = ({ message, imageDescription, setImageDescription, onRetry, isLoading }) => {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onRetry();
    };

    return (
        <div className="bg-yellow-900/20 border-l-4 border-yellow-500 text-yellow-300 p-4 my-6 rounded-md shadow-md" role="alert">
            <div className="flex items-start gap-3">
                <svg className="h-6 w-6 text-yellow-500 mt-1 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                    <p className="font-bold">مشكلة في إنشاء الصور</p>
                    <p className="text-sm">{message}</p>
                    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                        <div>
                           <label htmlFor="retry-image-description" className="block text-sm font-medium text-yellow-200 mb-1">
                                جرب وصفًا مرئيًا مختلفًا (اختياري)
                            </label>
                             <textarea
                                id="retry-image-description"
                                value={imageDescription}
                                onChange={(e) => setImageDescription(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition duration-200 text-white"
                                rows={2}
                                placeholder="صف المشهد الذي تريده بدقة أكبر..."
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full sm:w-auto bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-yellow-700 transition duration-300 disabled:bg-yellow-800/50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                             {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>جاري المحاولة...</span>
                                </>
                            ) : (
                               'إعادة محاولة إنشاء الصور'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};


const App: React.FC = () => {
    // Idea Generator State
    const [mainTopic, setMainTopic] = useState<string>('المنح الدراسية');
    const [ideas, setIdeas] = useState<string[]>([]);
    const [isGeneratingIdeas, setIsGeneratingIdeas] = useState<boolean>(false);
    const [ideaError, setIdeaError] = useState<string | null>(null);
    const [isExtractingKeywords, setIsExtractingKeywords] = useState<boolean>(false);

    // Content State
    const [topic, setTopic] = useState<string>('');
    const [keywords, setKeywords] = useState<string>('');
    const [contentType, setContentType] = useState<'article' | 'video'>('article');
    const [article, setArticle] = useState<string>('');
    const [videoUrl, setVideoUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [featuredImageUrl, setFeaturedImageUrl] = useState<string>('');
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [imageCount, setImageCount] = useState<number>(4);
    const [imageDescription, setImageDescription] = useState<string>('');
    const [videoGenerationOperation, setVideoGenerationOperation] = useState<any | null>(null);
    
    // State for image-specific errors and retries
    const [isImageError, setIsImageError] = useState<boolean>(false);
    const [isRetryingImages, setIsRetryingImages] = useState<boolean>(false);


    // WordPress Modal State
    const [isWpModalOpen, setIsWpModalOpen] = useState<boolean>(false);
    const [publishingState, setPublishingState] = useState<'idle' | 'publishing' | 'success' | 'error'>('idle');
    const [publishingError, setPublishingError] = useState<string | null>(null);
    const [publishedPostUrl, setPublishedPostUrl] = useState<string>('');
    
    const handleGenerateIdeas = useCallback(async () => {
        if (!mainTopic.trim()) {
            setIdeaError('الرجاء إدخال موضوع رئيسي للبحث عن أفكار.');
            return;
        }
        setIsGeneratingIdeas(true);
        setIdeaError(null);
        setIdeas([]);
        try {
            const generatedIdeas = await generateArticleIdeas(mainTopic);
            setIdeas(generatedIdeas);
        } catch (err) {
            console.error(err);
            setIdeaError(err instanceof Error ? err.message : 'حدث خطأ أثناء توليد الأفكار.');
        } finally {
            setIsGeneratingIdeas(false);
        }
    }, [mainTopic]);

    const handleSelectIdea = useCallback(async (selectedIdea: string) => {
        setTopic(selectedIdea);
        setKeywords(''); // Clear previous keywords
        setIsExtractingKeywords(true);
        try {
            const extracted = await extractKeywords(selectedIdea);
            setKeywords(extracted);
        } catch (err) {
            console.error("Failed to extract keywords", err);
            setKeywords(''); // reset on failure
        } finally {
            setIsExtractingKeywords(false);
        }
    }, []);

    const handleGenerateContent = useCallback(async () => {
        if (!topic.trim()) {
            setError('الرجاء إدخال موضوع للمحتوى.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setArticle('');
        setImageUrls([]);
        setFeaturedImageUrl('');
        setVideoUrl('');
        setVideoGenerationOperation(null);
        setIsImageError(false); // Reset image error state

        if (contentType === 'article') {
            try {
                const articlePromise = generateArticle(topic, keywords);
                
                const totalImagesToGenerate = imageCount > 0 ? imageCount + 1 : 0;
                const imagePromise = totalImagesToGenerate > 0 
                    ? generateImageForArticle(topic, keywords, imageDescription, totalImagesToGenerate) 
                    : Promise.resolve([]);
                
                const [articleResult, imageResult] = await Promise.allSettled([articlePromise, imagePromise]);
                
                if (articleResult.status === 'fulfilled') {
                    setArticle(articleResult.value);
                } else {
                    console.error(articleResult.reason);
                    throw new Error('فشل في إنشاء نص المقال. الرجاء المحاولة مرة أخرى.');
                }
        
                if (imageResult.status === 'fulfilled') {
                    if (imageResult.value.length > 0) {
                        const allImages = imageResult.value.map(img => `data:image/jpeg;base64,${img}`);
                        setFeaturedImageUrl(allImages[0]); 
                        setImageUrls(allImages.slice(1));
                    } else if (imageCount > 0) {
                        setError("تم إنشاء المقال بنجاح، ولكن لم نتمكن من إنشاء الصور. قد يكون الموضوع غير متوافق مع سياسات إنشاء الصور. جرب تعديل الموضوع.");
                        setIsImageError(true);
                    }
                } else {
                    console.error("Image generation failed:", imageResult.reason);
                    setError("تم إنشاء المقال بنجاح، ولكن حدث خطأ فني أثناء إنشاء الصور. يرجى المحاولة مرة أخرى لاحقًا.");
                    setIsImageError(true);
                }
        
            } catch (err) {
                console.error(err);
                setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء المحتوى. الرجاء المحاولة مرة أخرى.');
                setIsImageError(false); // This is a general error, not a specific image one.
            } finally {
                setIsLoading(false);
            }
        } else { // contentType === 'video'
            try {
                const operation = await generateVideo(topic, keywords, imageDescription);
                setVideoGenerationOperation(operation);
            } catch (err) {
                console.error(err);
                setError(err instanceof Error ? err.message : 'حدث خطأ أثناء بدء عملية إنشاء الفيديو.');
                setIsLoading(false);
            }
        }
    }, [topic, keywords, imageCount, imageDescription, contentType]);
    
    const handleRegenerateImages = useCallback(async () => {
        setIsRetryingImages(true);
        setIsImageError(false);
        setError(null);

        try {
            const totalImagesToGenerate = imageCount > 0 ? imageCount + 1 : 0;
            if (totalImagesToGenerate === 0) {
                 setError("لا يمكن إنشاء صور عندما يكون العدد المطلوب 0.");
                 setIsImageError(true);
                 setIsRetryingImages(false); // End loading state
                 return;
            }

            const newImages = await generateImageForArticle(topic, keywords, imageDescription, totalImagesToGenerate);
            if (newImages.length > 0) {
                const allImages = newImages.map(img => `data:image/jpeg;base64,${img}`);
                setFeaturedImageUrl(allImages[0]);
                setImageUrls(allImages.slice(1));
            } else {
                setError("فشلت محاولة إعادة إنشاء الصور. قد يكون الموضوع لا يزال غير متوافق مع سياسات إنشاء الصور. جرب تغيير الوصف المرئي أو الموضوع.");
                setIsImageError(true);
            }
        } catch (err) {
            console.error("Image regeneration failed:", err);
            setError(err instanceof Error ? err.message : "حدث خطأ فني أثناء إعادة إنشاء الصور. يرجى المحاولة مرة أخرى لاحقًا.");
            setIsImageError(true);
        } finally {
            setIsRetryingImages(false);
        }
    }, [topic, keywords, imageDescription, imageCount]);

     useEffect(() => {
        if (!videoGenerationOperation || videoGenerationOperation.done) {
            return;
        }

        const intervalId = setInterval(async () => {
            try {
                const updatedOp = await getVideosOperation(videoGenerationOperation);
                
                if (updatedOp.done) {
                    clearInterval(intervalId);
                    const downloadLink = updatedOp.response?.generatedVideos?.[0]?.video?.uri;
                    if (downloadLink && process.env.API_KEY) {
                        const finalUrl = `${downloadLink}&key=${process.env.API_KEY}`;
                        const response = await fetch(finalUrl);
                         if (!response.ok) {
                            throw new Error('Failed to download the generated video.');
                        }
                        const videoBlob = await response.blob();
                        const objectUrl = URL.createObjectURL(videoBlob);
                        setVideoUrl(objectUrl);
                    } else {
                         setError('اكتملت عملية إنشاء الفيديو ولكن لم يتم العثور على رابط. الرجاء المحاولة مرة أخرى.');
                    }
                    setVideoGenerationOperation(null);
                    setIsLoading(false);
                } else {
                    setVideoGenerationOperation(updatedOp);
                }
            } catch (err) {
                console.error("Error polling video status:", err);
                setError('حدث خطأ أثناء متابعة حالة إنشاء الفيديو.');
                clearInterval(intervalId);
                setVideoGenerationOperation(null);
                setIsLoading(false);
            }
        }, 10000);

        return () => clearInterval(intervalId);
    }, [videoGenerationOperation]);

     useEffect(() => {
        return () => {
            if (videoUrl && videoUrl.startsWith('blob:')) {
                URL.revokeObjectURL(videoUrl);
            }
        };
    }, [videoUrl]);

    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            // This will be triggered when the user tries to refresh, close the tab, or navigate away.
            // We check if there's any content that would be lost.
            if (article || videoUrl || topic.trim() !== '') {
                // Standard way to show the browser's native confirmation prompt.
                // Custom messages are largely ignored by modern browsers for security reasons,
                // but `preventDefault` is the key.
                event.preventDefault();
                event.returnValue = ''; // Required for legacy browsers.
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        // Cleanup: remove the listener when the component is unmounted.
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [article, videoUrl, topic]); // Dependencies ensure the listener has access to the current state.
    
    const finalArticleHtml = useMemo(() => {
        if (!article) return '';

        const imageHtmlSnippets = imageUrls.map((url, index) =>
            `<figure class="wp-block-image size-large"><img src="${url}" alt="صورة متعلقة بالمقال ${index + 1}"/></figure>`
        );
        
        if (imageHtmlSnippets.length === 0) {
            return article;
        }

        const doc = new DOMParser().parseFromString(article, 'text/html');
        const paragraphs = Array.from(doc.querySelectorAll('p'));
        const numParagraphs = paragraphs.length;
        
        // Edge case: not enough paragraphs for meaningful distribution. Append all images at the end.
        if (numParagraphs < 2) {
            doc.body.insertAdjacentHTML('beforeend', imageHtmlSnippets.join(''));
            return doc.body.innerHTML;
        }

        // New logic to distribute images evenly.
        const numImages = imageHtmlSnippets.length;
        
        // Create a map to hold which images go after which paragraph index.
        const insertionMap = new Map<number, string[]>();
        
        for (let i = 0; i < numImages; i++) {
            // Calculate the ideal fraction of the way through the article to place this image.
            const fraction = (i + 1) / (numImages + 1);
            // Convert that fraction to a paragraph index. We can insert after any paragraph from 0 to numParagraphs-2
            // to avoid placing an image after the very last paragraph.
            const targetParaIndex = Math.floor(fraction * (numParagraphs - 1));
            
            if (!insertionMap.has(targetParaIndex)) {
                insertionMap.set(targetParaIndex, []);
            }
            insertionMap.get(targetParaIndex)!.push(imageHtmlSnippets[i]);
        }

        // Insert images by iterating through the paragraphs backwards to not mess up the DOM structure for subsequent insertions.
        const sortedIndices = Array.from(insertionMap.keys()).sort((a,b) => b - a);
        
        for (const index of sortedIndices) {
            const htmlToInsert = insertionMap.get(index)!.join('');
            paragraphs[index].insertAdjacentHTML('afterend', htmlToInsert);
        }
        
        return doc.body.innerHTML;
    }, [article, imageUrls]);

    const handlePublish = async (credentials: WordPressCredentials, postStatus: 'publish' | 'draft') => {
        if (!finalArticleHtml) return;
        setPublishingState('publishing');
        setPublishingError(null);
        setPublishedPostUrl('');
        try {
            const result = await publishToWordPress(credentials, finalArticleHtml, postStatus, featuredImageUrl);
            setPublishingState('success');
            setPublishedPostUrl(result.link);
        } catch (err) {
            setPublishingState('error');
            setPublishingError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء النشر.');
        }
    };
    
    const handleOpenWpModal = () => {
        if (imageCount > 0 && !featuredImageUrl) {
            const proceedWithoutImages = window.confirm(
                "لقد طلبت إنشاء صور لهذا المقال، ولكن لم يتم إنشاء أي صور. هل ترغب في المتابعة والنشر بدون صور؟"
            );
            if (!proceedWithoutImages) {
                return;
            }
        }
        setPublishingState('idle');
        setPublishingError(null);
        setPublishedPostUrl('');
        setIsWpModalOpen(true);
    };

    return (
        <div className="min-h-screen text-slate-200 font-sans">
            <main className="container mx-auto px-4 py-8">
                 <div className="mb-10">
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.536L16.732 3.732z" />
                        </svg>
                        منشئ مقالات ووردبريس بالذكاء الاصطناعي
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                     <div className="lg:col-span-3">
                        {isLoading && <Loader contentType={contentType} />}
                        
                        {isImageError && error && article && (
                            <ImageGenerationError
                                message={error}
                                imageDescription={imageDescription}
                                setImageDescription={setImageDescription}
                                onRetry={handleRegenerateImages}
                                isLoading={isRetryingImages}
                            />
                        )}

                        {error && !isImageError && <ErrorMessage message={error} />}
                        
                        {!isLoading && article && (
                            <ArticleDisplay
                                articleHtml={finalArticleHtml}
                                featuredImageUrl={featuredImageUrl}
                                onPublishClick={handleOpenWpModal}
                            />
                        )}
                        {!isLoading && videoUrl && (
                            <VideoDisplay videoUrl={videoUrl} topic={topic} />
                        )}

                         {!isLoading && !article && !videoUrl && !error && (
                            <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-slate-900 rounded-xl border border-dashed border-slate-700 p-8 text-center">
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="text-xl font-bold text-slate-300">المحتوى الخاص بك سيظهر هنا</h3>
                                <p className="text-slate-300 mt-2">املأ النموذج على اليسار لإنشاء مقال احترافي أو فيديو مذهل.</p>
                            </div>
                        )}
                    </div>
                
                    <div className="lg:col-span-2 lg:sticky lg:top-8">
                        <ArticleInputForm
                            mainTopic={mainTopic}
                            setMainTopic={setMainTopic}
                            onGenerateIdeas={handleGenerateIdeas}
                            isGeneratingIdeas={isGeneratingIdeas}
                            ideas={ideas}
                            onSelectIdea={handleSelectIdea}
                            isExtractingKeywords={isExtractingKeywords}
                            ideaError={ideaError}
                            topic={topic}
                            setTopic={setTopic}
                            keywords={keywords}
                            setKeywords={setKeywords}
                            onSubmit={handleGenerateContent}
                            isLoading={isLoading}
                            contentType={contentType}
                            setContentType={setContentType}
                            imageCount={imageCount}
                            setImageCount={setImageCount}
                            imageDescription={imageDescription}
                            setImageDescription={setImageDescription}
                        />
                    </div>
                </div>
            </main>
            {isWpModalOpen && (
                <WordPressPublishModal
                    isOpen={isWpModalOpen}
                    onClose={() => setIsWpModalOpen(false)}
                    onPublish={handlePublish}
                    publishingState={publishingState}
                    error={publishingError}
                    publishedUrl={publishedPostUrl}
                />
            )}
            <footer className="text-center py-6 text-slate-300 text-sm">
                <p>تم التطوير بواسطة الذكاء الاصطناعي</p>
            </footer>
        </div>
    );
};

export default App;
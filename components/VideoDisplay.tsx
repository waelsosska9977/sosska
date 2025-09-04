import React from 'react';

interface VideoDisplayProps {
    videoUrl: string;
    topic: string;
}

export const VideoDisplay: React.FC<VideoDisplayProps> = ({ videoUrl, topic }) => {
    return (
        <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 p-6 md:p-8">
            <h2 className="text-2xl font-bold text-white mb-4">الفيديو الخاص بك جاهز!</h2>
            <p className="text-slate-300 mb-6">تم إنشاء فيديو بناءً على موضوع: "{topic}"</p>

            <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-md mb-6 border border-slate-800">
                <video
                    key={videoUrl}
                    controls
                    className="w-full h-full"
                    preload="metadata"
                >
                    <source src={videoUrl} type="video/mp4" />
                    متصفحك لا يدعم عرض الفيديوهات.
                </video>
            </div>
            
            <div className="flex justify-end">
                 <a
                    href={videoUrl}
                    download={`${topic.replace(/\s/g, '_')}.mp4`}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-200"
                    aria-label="تحميل الفيديو"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    <span>تحميل الفيديو</span>
                </a>
            </div>
        </div>
    );
};

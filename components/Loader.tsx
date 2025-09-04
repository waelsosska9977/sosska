import React, { useState, useEffect } from 'react';

interface LoaderProps {
    contentType?: 'article' | 'video';
}

const articleMessages = [
    "الذكاء الاصطناعي يكتب الآن...",
    "جارٍ تحليل الموضوع...",
    "جارٍ صياغة المقدمة...",
    "جارٍ البحث عن صور ذات صلة...",
    "جارٍ كتابة الفقرات الأساسية...",
    "وضع اللمسات الأخيرة على المقال...",
];

const videoMessages = [
    "الذكاء الاصطناعي يجهز كاميراته...",
    "جارٍ بناء المشهد الرئيسي...",
    "عملية إنشاء الفيديو تتطلب وقتاً أطول من المعتاد...",
    "جارٍ تصيير الإطارات الأولى...",
    "نقدّر صبرك، الفيديو قيد الإنشاء...",
    "وضع اللمسات السينمائية الأخيرة...",
];


export const Loader: React.FC<LoaderProps> = ({ contentType = 'article' }) => {
    const messages = contentType === 'video' ? videoMessages : articleMessages;
    const [message, setMessage] = useState(messages[0]);

    useEffect(() => {
        let index = 0;
        const intervalId = setInterval(() => {
            index = (index + 1) % messages.length;
            setMessage(messages[index]);
        }, 3500); // Change message every 3.5 seconds

        return () => clearInterval(intervalId);
    }, [messages]);

    useEffect(() => {
        setMessage(messages[0]);
    }, [messages]);

    return (
        <div className="flex flex-col items-center justify-center my-10 p-8 bg-slate-900 rounded-xl shadow-lg border border-slate-800">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-lg text-center text-slate-300 transition-opacity duration-500">
                {message}
            </p>
            <p className="mt-2 text-sm text-slate-400">قد يستغرق هذا بضع دقائق.</p>
        </div>
    );
};

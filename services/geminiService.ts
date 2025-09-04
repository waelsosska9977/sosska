import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const buildPrompt = (topic: string, keywords: string): string => {
    return `
تقمص دور كاتب محتوى خبير ومدون متخصص في الموضوع المحدد. هدفك هو كتابة مقال باللغة العربية يتسم بالعمق والجودة العالية، ويكون جذابًا للقارئ ومتوافقًا تمامًا مع معايير محركات البحث (SEO).

الموضوع: ${topic}
الكلمات المفتاحية: ${keywords}

## تعليمات صارمة للكتابة:

### 1. الشخصية والأسلوب:
- **الأسلوب**: اكتب بأسلوب شخصي وودي وحواري. تخيل أنك تشرح الموضوع لصديق. استخدم ضمائر مثل "أنا" و"أنت" لخلق تواصل مباشر مع القارئ.
- **المصداقية**: تحدث كخبير في المجال. يمكنك مشاركة نصائح عملية، أو أمثلة من تجارب (حقيقية أو افتراضية) لجعل المحتوى أكثر واقعية ومصداقية.
- **اللغة**: استخدم اللغة العربية الفصحى المبسطة والواضحة. تجنب المصطلحات المعقدة دون شرحها.

### 2. الهيكل والتنظيم:
- **العنوان الرئيسي (H1)**: ابدأ بعنوان رئيسي جذاب ومبتكر بصيغة \`<h1>\`. يجب أن يتضمن الكلمة المفتاحية الرئيسية إن أمكن.
- **المقدمة**: يجب أن تكون المقدمة قوية ومشوقة. ابدأ بـ "خطاف" (Hook) يجذب انتباه القارئ فورًا (سؤال، إحصائية مفاجئة، قصة قصيرة). وضح في نهاية المقدمة ما سيتعلمه القارئ من المقال.
- **جسم المقال**:
    - **العناوين الفرعية (H2, H3)**: قسم المقال إلى أجزاء منطقية باستخدام عناوين فرعية \`<h2>\` و \`<h3>\`. استخدم الكلمات المفتاحية بشكل طبيعي في هذه العناوين.
    - **الفقرات**: اجعل الفقرات قصيرة وسهلة القراءة (لا تزيد عن 3-4 جمل).
    - **التدفق المنطقي**: تأكد من وجود تسلسل منطقي للأفكار وانتقال سلس بين الفقرات والأقسام.
    - **التنسيق**: استخدم القوائم النقطية (\`<ul><li>...\`) أو الرقمية (\`<ol><li>...\`) لتبسيط المعلومات المعقدة أو عرض الخطوات. استخدم **\`<strong>\`** لتأكيد النقاط الهامة.
- **الخاتمة**: لخص النقاط الرئيسية للمقال في الخاتمة. أنهِ المقال بسؤال يحفز القارئ على التفكير أو ترك تعليق، أو بدعوة لاتخاذ إجراء معين (Call to Action).

### 3. تحسين محركات البحث (SEO):
- **دمج الكلمات المفتاحية**: قم بتوزيع الكلمات المفتاحية المقدمة بشكل طبيعي ومتوازن في العنوان، المقدمة، العناوين الفرعية، وفي جميع أنحاء المحتوى. تجنب الحشو الزائد للكلمات المفتاحية.
- **المحتوى القيّم**: يجب أن يقدم المقال قيمة حقيقية للقارئ، ويجيب على تساؤلاته بشكل شامل.

### 4. المتطلبات الفنية:
- **التنسيق**: استخدم HTML فقط للتنسيق. لا تقم بتضمين \`<html>\`، \`<body>\`، أو \`<head>\`.
- **الطول**: يجب أن يكون المقال مفصلاً وشاملاً، بحيث لا يقل طوله عن 1000 كلمة لضمان تغطية الموضوع بعمق.

### 5. المراجعة النهائية:
- قبل إخراج النص النهائي، قم بمراجعته بعناية للتأكد من خلوه من الأخطاء الإملائية والنحوية، وللتأكد من أن الأسلوب متسق والأفكار واضحة ومنظمة.
`;
};

export const generateArticle = async (topic: string, keywords: string): Promise<string> => {
    try {
        const prompt = buildPrompt(topic, keywords);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate article from Gemini API.");
    }
};

export const generateArticleIdeas = async (mainTopic: string): Promise<string[]> => {
    const prompt = `بناءً على الموضوع الرئيسي التالي: "${mainTopic}"، قم بتوليد 5 أفكار لمقالات جذابة ومناسبة لمحركات البحث (SEO) باللغة العربية. يجب أن تكون الأفكار على شكل عناوين مقالات. قدمها كقائمة بسيطة، كل فكرة في سطر جديد، بدون ترقيم أو علامات.`
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const ideasText = response.text;
        return ideasText.split('\n').filter(idea => idea.trim() !== '');
    } catch (error) {
        console.error("Error generating article ideas:", error);
        throw new Error("Failed to generate article ideas from Gemini API.");
    }
};

export const extractKeywords = async (topic: string): Promise<string> => {
    const prompt = `استنادًا إلى عنوان المقال التالي: "${topic}"، قم باستخراج 5-7 كلمات مفتاحية رئيسية (Keywords) relevante ومناسبة لتحسين محركات البحث (SEO). يجب أن تكون الكلمات باللغة العربية. قدمها كقائمة مفصولة بفاصلات، بدون أي نص إضافي.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error extracting keywords:", error);
        throw new Error("Failed to extract keywords from Gemini API.");
    }
};

/**
 * Generates a safe and descriptive visual prompt in English for the image model.
 * It prioritizes the user's custom description if provided.
 */
const createVisualPrompt = async (topic: string, keywords: string, userDescription?: string): Promise<string> => {
    // If the user provides a specific description, prioritize it.
    // We'll still pass the topic and keywords for context, but instruct the model to base the prompt on the user's description.
    if (userDescription && userDescription.trim() !== '') {
        const prompt = `Based on the user's desired image description below, refine it into a concise, descriptive, and safe-for-work visual prompt in English for an AI image generator. Ensure the final prompt is directly inspired by the user's input. The original article topic and keywords are provided for context only.

User Description: "${userDescription}"
Article Topic: "${topic}"
Article Keywords: "${keywords}"

Generate only the refined English prompt.`;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            return response.text.trim();
        } catch (error) {
            console.error("Error refining user's visual prompt:", error);
            // Fallback to the user's description directly if refinement fails
            return userDescription;
        }
    }

    // Original logic if no user description is provided
    const prompt = `Based on the following Arabic article topic and keywords, generate a concise, descriptive, and safe-for-work visual prompt in English for an AI image generator. The prompt should describe a scene or concept, avoiding any text or complex abstract ideas that might be hard to visualize.

Topic: "${topic}"
Keywords: "${keywords}"

Example:
Topic: "أفضل وجهات السفر الاقتصادية في آسيا" (Best budget travel destinations in Asia)
Keywords: "سفر اقتصادي, آسيا, رحلات رخيصة" (budget travel, Asia, cheap trips)
Prompt Output: A stunning, vibrant photo of a beautiful, serene temple in Southeast Asia, with lush green mountains in the background, representing an affordable and beautiful travel destination.

Your turn. Generate only the English prompt.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating visual prompt:", error);
        // Fallback to a simpler prompt if the visual prompt generation fails
        return `A high-quality, visually appealing image related to the topic: ${topic}`;
    }
};


export const generateImageForArticle = async (topic: string, keywords: string, userDescription: string, numberOfImages: number = 1): Promise<string[]> => {
    if (numberOfImages <= 0) {
        return [];
    }

    try {
        // First, generate a more reliable visual prompt in English, considering the user's description.
        const visualPrompt = await createVisualPrompt(topic, keywords, userDescription);

        // Then, use this refined prompt for image generation.
        const imagePrompt = `Professional, photorealistic, high-resolution image for a blog article. Cinematic lighting, vibrant colors. Subject: ${visualPrompt}. The image should be visually appealing and directly relevant to the topic. Absolutely no text, letters, or words should appear in the image.`;

        console.log(`Generating image with refined prompt: ${imagePrompt}`);

        const MAX_IMAGES_PER_REQUEST = 4;
        let imagesToGenerate = numberOfImages;
        const allGeneratedImages: string[] = [];
        const apiCallPromises = [];

        while (imagesToGenerate > 0) {
            const currentBatchSize = Math.min(imagesToGenerate, MAX_IMAGES_PER_REQUEST);
            
            const requestPromise = ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: imagePrompt,
                config: {
                  numberOfImages: currentBatchSize,
                  outputMimeType: 'image/jpeg',
                  aspectRatio: '16:9',
                },
            });
            apiCallPromises.push(requestPromise);
            
            imagesToGenerate -= currentBatchSize;
        }
        
        const responses = await Promise.all(apiCallPromises);

        for (const response of responses) {
            if (response.generatedImages && response.generatedImages.length > 0) {
                const batchImages = response.generatedImages.map(img => img.image.imageBytes);
                allGeneratedImages.push(...batchImages);
            } else {
                 console.warn("An image generation batch returned no images. This might be due to safety policies or an uninterpretable prompt.", {prompt: imagePrompt});
            }
        }

        if (allGeneratedImages.length > 0) {
            return allGeneratedImages;
        } else {
            console.warn("Image generation returned no images overall. This might be due to safety policies or an uninterpretable prompt.", {prompt: imagePrompt});
            return [];
        }

    } catch (error) {
        console.error("Error calling the image generation API:", error);
        // We return an empty array to allow the article text generation to proceed.
        return [];
    }
};


export const generateVideo = async (topic: string, keywords: string, userDescription: string): Promise<any> => {
    try {
        const visualPrompt = await createVisualPrompt(topic, keywords, userDescription);
        const videoPrompt = `Cinematic, photorealistic, high-resolution video. Subject: ${visualPrompt}. The video should be visually appealing and directly relevant to the topic.`;
        
        console.log(`Generating video with refined prompt: ${videoPrompt}`);

        const operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: videoPrompt,
            config: {
                numberOfVideos: 1,
            }
        });
        return operation;

    } catch (error) {
        console.error("Error starting video generation:", error);
        throw new Error("Failed to start video generation process.");
    }
};

export const getVideosOperation = async (operation: any): Promise<any> => {
    try {
        const updatedOperation = await ai.operations.getVideosOperation({ operation: operation });
        return updatedOperation;
    } catch (error) {
        console.error("Error fetching video operation status:", error);
        throw new Error("Failed to get video generation status.");
    }
};
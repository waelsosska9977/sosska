
export interface WordPressCredentials {
    siteUrl: string;
    username: string;
    applicationPassword: string;
}

interface WpPostResponse {
    link: string;
}

interface WpMediaResponse {
    id: number;
    source_url: string;
}

const extractTitleAndContent = (htmlContent: string): { title: string, content: string } => {
    const doc = new DOMParser().parseFromString(htmlContent, 'text/html');
    const h1 = doc.querySelector('h1');
    const title = h1 ? h1.innerText : 'مقالة من إنشاء الذكاء الاصطناعي';
    if (h1) {
        h1.remove();
    }
    const content = doc.body.innerHTML;
    return { title, content };
}

const dataURLtoBlob = (dataurl: string): Blob => {
    const arr = dataurl.split(','), mime = (arr[0].match(/:(.*?);/) as any)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], {type:mime});
}

const handleWpApiError = async (response: Response, actionDescription: string): Promise<never> => {
    let message = response.statusText;
    try {
        const errorData = await response.json();
        message = errorData.message || message;
    } catch (e) {
        // Ignore if body is not JSON or empty
    }
    
    const isPermissionError = /allowed|permission|forbidden|authorization/i.test(message) || response.status === 401 || response.status === 403;

    if (isPermissionError) {
        throw new Error(`مشكلة في الصلاحيات: "${message}". تأكد من أن المستخدم لديه دور "محرر" أو "مسؤول" في ووردبريس، وأن لديه صلاحية رفع الملفات ونشر المقالات.`);
    }

    throw new Error(`${actionDescription}: ${message || 'حدث خطأ غير معروف'}`);
};


export const publishToWordPress = async (
    credentials: WordPressCredentials,
    articleHtml: string,
    postStatus: 'publish' | 'draft',
    featuredImageDataUrl?: string
): Promise<WpPostResponse> => {
    let { siteUrl, username, applicationPassword } = credentials;

    if (!siteUrl.startsWith('http')) {
        siteUrl = 'https://' + siteUrl;
    }
    const sanitizedUrl = siteUrl.replace(/\/$/, "");
    const restApiBase = `${sanitizedUrl}/wp-json/wp/v2`;

    const authHeader = 'Basic ' + btoa(`${username}:${applicationPassword}`);
    
    let { title, content } = extractTitleAndContent(articleHtml);
    let featuredMediaId: number | null = null;

    try {
        // --- 1. Upload Featured Image (if provided) ---
        if (featuredImageDataUrl) {
            const blob = dataURLtoBlob(featuredImageDataUrl);
            const formData = new FormData();
            formData.append('file', blob, 'featured-image-from-ai.jpg');
            
            const response = await fetch(`${restApiBase}/media`, {
                method: 'POST',
                headers: { 'Authorization': authHeader },
                body: formData,
            });

            if (!response.ok) {
                await handleWpApiError(response, 'فشل رفع الصورة البارزة');
            }
            
            const media: WpMediaResponse = await response.json();
            featuredMediaId = media.id;
        }

        // --- 2. Upload In-Content Images ---
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        
        const images = Array.from(tempDiv.getElementsByTagName('img'));
        const base64Images = images.filter(img => img.src.startsWith('data:image'));

        if (base64Images.length > 0) {
            const uploadPromises = base64Images.map(async (img) => {
                const blob = dataURLtoBlob(img.src);
                const formData = new FormData();
                formData.append('file', blob, `article-image-${Date.now()}.jpg`); 
                
                const response = await fetch(`${restApiBase}/media`, {
                    method: 'POST',
                    headers: { 'Authorization': authHeader },
                    body: formData,
                });

                if (!response.ok) {
                    await handleWpApiError(response, 'فشل رفع صورة داخل المقال');
                }
                const media: WpMediaResponse = await response.json();
                img.src = media.source_url;
            });
            await Promise.all(uploadPromises);
            content = tempDiv.innerHTML;
        }
        
        // --- 3. Post Publishing ---
        const postData: {
            title: string;
            content: string;
            status: 'publish' | 'draft';
            featured_media?: number;
        } = {
            title,
            content,
            status: postStatus,
        };

        if (featuredMediaId) {
            postData.featured_media = featuredMediaId;
        }

        const postResponse = await fetch(`${restApiBase}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authHeader,
            },
            body: JSON.stringify(postData),
        });

        if (!postResponse.ok) {
            await handleWpApiError(postResponse, 'فشل نشر المقال');
        }

        return await postResponse.json() as WpPostResponse;

    } catch(error) {
        console.error("WordPress publishing error:", error);
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
             throw new Error('فشل الاتصال بالموقع. قد يكون السبب مشكلة في CORS. الرجاء التأكد من تثبيت وتفعيل إضافة WP-CORS على موقعك.');
        }
        throw error;
    }
};

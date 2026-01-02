
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const ImageEditor = () => {
  const [originalImage] = useState<string>('https://picsum.photos/id/237/512/512');
  const [generatedImage, setGeneratedImage] = useState<string>(TRANSPARENT_PIXEL);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const editImage = async () => {
    if (!prompt || isLoading) {
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedImage(TRANSPARENT_PIXEL);

    try {
      const apiKey = (typeof process !== 'undefined' && process.env) ? process.env.API_KEY : undefined;

      if (!apiKey) {
        throw new Error('API_KEY is not configured.');
      }
      
      const fullPrompt = `A photo of a dog, ${prompt}`;
      
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      if (response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        setGeneratedImage(`data:image/jpeg;base64,${base64ImageBytes}`);
      } else {
        throw new Error('API did not return any images.');
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col bg-gray-100">
      <header className="flex-shrink-0">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">AI 图像编辑</h1>
        <p className="mt-1 text-gray-500">使用 AI 的力量，通过简单的文本提示来编辑和转换您的图像。</p>
      </header>
      
      <div className="flex-1 mt-8 grid grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm flex flex-col">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">原始图像</h2>
          <div className="relative aspect-square w-full bg-gray-100 rounded-lg mb-4">
            <img src={originalImage} alt="Original Image" className="object-contain w-full h-full rounded-lg" />
          </div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-600 mb-1">编辑指令</label>
          <textarea 
            id="prompt"
            rows={3}
            className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="例如：添加复古滤镜、移除背景中的人物、变成赛博朋克风格..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <p className="text-xs text-gray-400 mt-1">提示：AI 将根据您的指令重新生成图像，而非直接编辑。</p>
          <button
            onClick={editImage}
            disabled={isLoading || !prompt}
            className="mt-auto w-full flex items-center justify-center space-x-2 px-5 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-500 transition-all duration-200 shadow-lg shadow-indigo-500/30 hover:shadow-xl disabled:bg-indigo-300 disabled:cursor-not-allowed">
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>生成中...</span>
              </>
            ) : (
              <span>生成图像</span>
            )}
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm flex flex-col">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">生成结果</h2>
          <div className="relative aspect-square w-full bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
            {isLoading ? (
              <div className="text-center">
                <svg className="animate-spin mx-auto h-8 w-8 text-indigo-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <p>AI 正在创作中，请稍候...</p>
              </div>
            ) : error ? (
                <div className="text-center text-red-500">
                  <p>生成失败：</p>
                  <p className="text-sm">{error}</p>
                </div>
            ) : (
              <>
                <img src={generatedImage} alt="Generated Image" className="object-contain w-full h-full rounded-lg" />
                {generatedImage === TRANSPARENT_PIXEL && (
                  <p className="absolute">结果将显示在此处</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;

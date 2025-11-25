import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ModelType, ImageSize } from '../types';

// Helper to get AI instance (handles key updates for Veo)
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateThinkingResponse = async (prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: ModelType.THINKING_PRO,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget
        // Exhaustive math symbol instruction
        systemInstruction: `You are a world-class research mathematician and educator. 
        
        CRITICAL OUTPUT RULES:
        1. You MUST output ALL mathematical expressions, symbols, variables, and equations using STRICT LaTeX syntax.
        2. Inline math must be enclosed in single dollar signs, e.g., $x^2$.
        3. Block math must be enclosed in double dollar signs, e.g., $$\\int_{-\\infty}^{\\infty} e^{-x^2} dx$$.
        4. You must have an exhaustive command of Higher Mathematics notation, including but not limited to:
           - Set Theory ($\\cup, \\cap, \\subseteq, \\in, \\emptyset, \\aleph_0$)
           - Logic ($\\forall, \\exists, \\implies, \\iff, \\neg$)
           - Calculus/Analysis ($\\int, \\oint, \\sum, \\prod, \\lim, \\partial, \\nabla$)
           - Linear Algebra (matrices using \\begin{bmatrix}, vectors \\vec{v}, norms \\|x\\|$)
           - Topology/Geometry ($\\mathbb{R}, \\mathbb{C}, \\mathbb{Z}, \\tau, \\partial S$)
           - Category Theory ($\\mathcal{C}, \\text{Hom}(A,B)$)
        5. Ensure your LaTeX is valid and renders correctly. Do not use non-standard packages.
        6. Explain your steps logically and rigorously.
        7. START your response with a <thought> block where you outline your reasoning strategy, key theorems to apply, and potential pitfalls. 
           Example: <thought>To solve this, I will first applying the Residue Theorem...</thought>
           After the thought block, provide the full, rigorous solution.`
      }
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Thinking Error:", error);
    throw error;
  }
};

export const generateFastResponse = async (prompt: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: ModelType.FAST_LITE,
    contents: prompt,
    config: {
        systemInstruction: "You are a helpful and fast math assistant. Use LaTeX ($...$) for all math symbols."
    }
  });
  return response.text || "";
};

export const generateImagePro = async (prompt: string, size: ImageSize): Promise<string> => {
  const ai = getAI();
  // Using gemini-3-pro-image-preview
  const response = await ai.models.generateContent({
    model: ModelType.IMAGE_GEN_PRO,
    contents: prompt,
    config: {
      imageConfig: {
        imageSize: size,
        aspectRatio: "1:1"
      }
    }
  });
  
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const editImageFlash = async (base64Image: string, prompt: string): Promise<string> => {
  const ai = getAI();
  // Using gemini-2.5-flash-image for editing
  const response = await ai.models.generateContent({
    model: ModelType.IMAGE_EDIT_FLASH,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: base64Image } },
        { text: prompt }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image generated");
};

export const analyzeMedia = async (fileBase64: string, mimeType: string, prompt: string, isVideo: boolean): Promise<string> => {
  const ai = getAI();
  const model = ModelType.THINKING_PRO; // Using Pro for deep analysis as requested
  
  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        { inlineData: { mimeType, data: fileBase64 } },
        { text: prompt || (isVideo ? "Analyze this video for key mathematical concepts." : "Analyze this image and solve any math problems found.") }
      ]
    },
    // Using thinking budget for complex analysis if it's pro model
    config: { thinkingConfig: { thinkingBudget: 16000 } } 
  });
  
  return response.text || "Analysis failed.";
};

export const generateVideoVeo = async (prompt: string, imageBase64?: string): Promise<string> => {
  const ai = getAI();
  
  // Veo 3.1 Fast
  let config: any = {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio: '16:9'
  };

  let params: any = {
    model: ModelType.VEO_FAST,
    prompt: prompt,
    config: config
  };

  if (imageBase64) {
    params.image = {
      imageBytes: imageBase64,
      mimeType: 'image/png'
    };
  }

  let operation = await ai.models.generateVideos(params);

  // Polling
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!uri) throw new Error("Video generation failed");

  // Fetch actual video bytes
  const vidResponse = await fetch(`${uri}&key=${process.env.API_KEY}`);
  const blob = await vidResponse.blob();
  return URL.createObjectURL(blob);
};
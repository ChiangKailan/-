export enum ModelType {
  THINKING_PRO = 'gemini-3-pro-preview',
  FAST_LITE = 'gemini-2.5-flash-lite',
  IMAGE_GEN_PRO = 'gemini-3-pro-image-preview',
  IMAGE_EDIT_FLASH = 'gemini-2.5-flash-image',
  VEO_FAST = 'veo-3.1-fast-generate-preview'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  modelUsed?: ModelType;
  image?: string; // base64
  isThinking?: boolean;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastModified: number;
}

export enum Tab {
  SOLVER = 'solver',
  VISUALIZER = 'visualizer',
  ANIMATOR = 'animator'
}

export type ImageSize = '1K' | '2K' | '4K';
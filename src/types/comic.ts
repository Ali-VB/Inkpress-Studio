export type Language = 'en' | 'fa';

export type ComicStyleId = string;

export type ComicToneId = string;

export type BubbleType = 'speech' | 'thought' | 'shout';

export type BubblePosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type PageLayoutId = '2x2' | '3-row' | 'hero-top';

export interface SpeechBubble {
  id: string;
  speaker: string;
  text: string;
  type: BubbleType;
  position: BubblePosition;
}

export interface ComicPanel {
  id: string;
  panelNumber: number;
  shotType: string;
  scenePrompt: string;
  caption?: string;
  captionPosition?: 'top' | 'bottom';
  bubbles: SpeechBubble[];
  imageDataUrl?: string;
  isGenerating?: boolean;
  error?: string;
}

export interface ComicPage {
  id: string;
  pageNumber: number;
  layout: PageLayoutId;
  panels: ComicPanel[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  visualDescription: string;
}

export interface ComicProject {
  id: string;
  title: string;
  subtitle: string;
  subject: string;
  language: Language;
  styleId: ComicStyleId;
  customStylePrompt?: string;
  toneId: ComicToneId;
  pageCount: number;
  panelsPerPage: number;
  synopsis: string;
  characters: CharacterProfile[];
  pages: ComicPage[];
  coverImageDataUrl?: string;
}

export type StudioStep = 'setup' | 'script' | 'studio' | 'preview';

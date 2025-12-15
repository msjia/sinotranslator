export enum TranslationStatus {
  IDLE = 'IDLE',
  PENDING = 'PENDING',
  TRANSLATING = 'TRANSLATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface FileData {
  name: string;
  content: string;
  size: number;
}

export interface TranslationItem {
  id: string;
  file: FileData;
  status: TranslationStatus;
  translatedContent: string;
  errorMessage?: string;
}

export interface ApiError {
  message: string;
}
/** Raw parsed CSV row — keys are original column names */
export type RawEmail = Record<string, string>;

export type EmailCategory = 'demolice' | 'elektro' | 'bazeny';

/** Unified format across all 3 CSV sources */
export interface NormalizedEmail {
  id: string;
  category: EmailCategory;
  timestamp: Date;
  name: string;
  email: string;
  phone: string;
  message: string;
  /** Original file attachment URL (elektrorevize only) */
  file?: string;
  /** Pool-specific structured fields */
  dimensions?: {
    height?: number;
    width?: number;
    length?: number;
    poolType?: string;
  };
  /** All original fields preserved */
  rawFields: Record<string, string>;
}

export interface SpamResult {
  classification: 'spam' | 'not-spam' | 'uncertain';
  confidence: number;
  method: 'rules' | 'gpt';
  reasons: string[];
}

export interface ExtractedData {
  category: EmailCategory;
  serviceType: string;
  dimensions?: {
    height?: number;
    width?: number;
    length?: number;
  };
  location?: string;
  urgency: 'low' | 'medium' | 'high';
  contactPreference: string;
  rawFields: Record<string, string>;
}

export interface SuggestedResponse {
  type: 'yes' | 'no' | 'custom';
  shortInput?: string;
  generatedText: string;
}

export interface PipelineResult {
  email: NormalizedEmail;
  spam: SpamResult;
  extraction?: ExtractedData;
  response?: SuggestedResponse;
}

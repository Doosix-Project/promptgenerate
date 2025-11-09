import { config } from 'dotenv';
config();

import '@/ai/flows/generate-prompt-from-keywords.ts';
import '@/ai/flows/generate-image-from-prompt.ts';
import '@/ai/flows/analyze-prompt.ts';
import '@/ai/flows/generate-video-from-prompt.ts';

'use server';

/**
 * @fileOverview A flow to generate a comprehensive, context-rich prompt from user-provided keywords.
 *
 * - generatePromptFromKeywords - A function that generates a prompt from keywords.
 * - GeneratePromptFromKeywordsInput - The input type for the generatePromptFromKeywords function.
 * - GeneratePromptFromKeywordsOutput - The return type for the generatePromptFromKeywords function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePromptFromKeywordsInputSchema = z.object({
  keywords: z
    .string()
    .describe('Keywords related to the desired AI model output.'),
});
export type GeneratePromptFromKeywordsInput = z.infer<
  typeof GeneratePromptFromKeywordsInputSchema
>;

const GeneratePromptFromKeywordsOutputSchema = z.object({
  prompt: z.string().describe('A comprehensive, context-rich prompt.'),
});
export type GeneratePromptFromKeywordsOutput = z.infer<
  typeof GeneratePromptFromKeywordsOutputSchema
>;

export async function generatePromptFromKeywords(
  input: GeneratePromptFromKeywordsInput
): Promise<GeneratePromptFromKeywordsOutput> {
  return generatePromptFromKeywordsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePromptFromKeywordsPrompt',
  input: {schema: GeneratePromptFromKeywordsInputSchema},
  output: {schema: GeneratePromptFromKeywordsOutputSchema},
  prompt: `You are an AI prompt generator. Please generate a comprehensive and context-rich prompt based on the following keywords: {{{keywords}}}. The prompt should be clear, concise, and effective for various AI models.`,
});

const generatePromptFromKeywordsFlow = ai.defineFlow(
  {
    name: 'generatePromptFromKeywordsFlow',
    inputSchema: GeneratePromptFromKeywordsInputSchema,
    outputSchema: GeneratePromptFromKeywordsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

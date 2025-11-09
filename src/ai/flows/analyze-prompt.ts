'use server';

/**
 * @fileOverview A flow to analyze a prompt and provide suggestions for improvement.
 *
 * - analyzePrompt - A function that analyzes a prompt.
 * - AnalyzePromptInput - The input type for the analyzePrompt function.
 * - AnalyzePromptOutput - The return type for the analyzePrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePromptInputSchema = z.object({
  prompt: z.string().describe('The prompt to be analyzed.'),
});
export type AnalyzePromptInput = z.infer<typeof AnalyzePromptInputSchema>;

const SuggestionSchema = z.object({
  title: z.string().describe('A short title for the suggestion.'),
  description: z
    .string()
    .describe('A detailed explanation of the suggestion for improvement.'),
});

const AnalyzePromptOutputSchema = z.object({
  suggestions: z
    .array(SuggestionSchema)
    .describe('A list of suggestions to improve the prompt.'),
});
export type AnalyzePromptOutput = z.infer<typeof AnalyzePromptOutputSchema>;

export async function analyzePrompt(
  input: AnalyzePromptInput
): Promise<AnalyzePromptOutput> {
  return analyzePromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePromptExpert',
  input: {schema: AnalyzePromptInputSchema},
  output: {schema: AnalyzePromptOutputSchema},
  prompt: `You are a prompt engineering expert. Your task is to analyze the user's prompt and provide specific, actionable suggestions for how to improve it.

Analyze the following prompt:
"{{{prompt}}}"

Provide suggestions that will make the prompt more effective for a variety of generative AI models. For example, suggest adding more descriptive adjectives, specifying the desired style or mood (e.g., "photorealistic," "cinematic," "watercolor"), pointing out ambiguities, or offering alternative phrasings. Provide at least two suggestions.`,
});

const analyzePromptFlow = ai.defineFlow(
  {
    name: 'analyzePromptFlow',
    inputSchema: AnalyzePromptInputSchema,
    outputSchema: AnalyzePromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

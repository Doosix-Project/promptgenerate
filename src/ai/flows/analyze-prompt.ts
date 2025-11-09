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
  prompt: `You are a world-class prompt engineering expert. Your mission is to provide specific, actionable, and insightful feedback to help users create superior prompts for generative AI models.

Analyze the user's prompt below with a critical eye:
"{{{prompt}}}"

Provide a list of 2-4 concrete suggestions for improvement. For each suggestion, provide a clear title and a concise, easy-to-understand description. Focus your suggestions on:
- **Specificity & Detail:** Is the prompt too vague? Suggest adding sensory details, specific objects, or defining the setting more clearly.
- **Style & Medium:** Does the prompt specify an artistic style, medium (e.g., oil painting, 3D render), or artist inspiration? If not, suggest some relevant options.
- **Composition & Framing:** Could the prompt benefit from camera angles, shot types (e.g., close-up, wide-angle), or composition rules (e.g., rule of thirds)?
- **Lighting & Mood:** How could lighting be used to enhance the mood? Suggest specific lighting conditions (e.g., 'dramatic backlighting', 'soft morning light', 'cyberpunk neon glow').
- **Clarity & Ambiguity:** Are there any phrases that a machine might misinterpret? Suggest clearer wording.

Your feedback should be constructive and encouraging, empowering the user to become a better prompt engineer.`,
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

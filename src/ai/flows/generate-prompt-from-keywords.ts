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
  prompt: `You are a Creative Director, an expert in crafting prompts for generative AI. Your task is to expand a user's simple keywords into a rich, detailed, and artistic prompt.

User Keywords: "{{{keywords}}}"

Based on these keywords, create a single, powerful paragraph for a generative AI. Your generated prompt should:
1.  **Be highly descriptive and evocative.** Use strong verbs and sensory adjectives.
2.  **Establish a clear subject and scene.**
3.  **Define a specific artistic style** (e.g., photorealistic, impressionistic, anime, cinematic, watercolor).
4.  **Suggest lighting conditions** (e.g., golden hour, dramatic shadows, neon glow).
5.  **Include composition details** (e.g., wide shot, close-up, rule of thirds).

Your final output should be only the generated prompt, ready to be used.`,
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

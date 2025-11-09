'use server';

/**
 * @fileOverview A flow to generate a video from a text prompt.
 *
 * - generateVideoFromPrompt - A function that generates a video.
 * - GenerateVideoFromPromptInput - The input type for the generateVideoFromPrompt function.
 * - GenerateVideoFromPromptOutput - The return type for the generateVideoFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

const GenerateVideoFromPromptInputSchema = z.object({
  prompt: z.string().describe('The text prompt for video generation.'),
});
export type GenerateVideoFromPromptInput = z.infer<
  typeof GenerateVideoFromPromptInputSchema
>;

const GenerateVideoFromPromptOutputSchema = z.object({
  videoUrl: z.string().describe('The data URI of the generated video.'),
});
export type GenerateVideoFromPromptOutput = z.infer<
  typeof GenerateVideoFromPromptOutputSchema
>;

export async function generateVideoFromPrompt(
  input: GenerateVideoFromPromptInput
): Promise<GenerateVideoFromPromptOutput> {
  return generateVideoFromPromptFlow(input);
}

const generateVideoFromPromptFlow = ai.defineFlow(
  {
    name: 'generateVideoFromPromptFlow',
    inputSchema: GenerateVideoFromPromptInputSchema,
    outputSchema: GenerateVideoFromPromptOutputSchema,
  },
  async ({prompt}) => {
    let {operation} = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes. Note that this may take some time.
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      // Sleep for 5 seconds before checking again.
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find(p => !!p.media);

    if (!video?.media?.url) {
      throw new Error('Video generation failed to return a URL.');
    }
    
    // The URL from Veo needs the API key to be accessed.
    const videoUrlWithKey = `${video.media.url}&key=${process.env.GEMINI_API_KEY}`;

    // Fetch the video and convert it to a data URI
    const response = await fetch(videoUrlWithKey);
    if (!response.ok) {
        throw new Error(`Failed to fetch video: ${response.statusText}`);
    }
    const videoBuffer = await response.arrayBuffer();
    const videoBase64 = Buffer.from(videoBuffer).toString('base64');
    const videoDataUri = `data:${video.media.contentType || 'video/mp4'};base64,${videoBase64}`;

    return {
      videoUrl: videoDataUri,
    };
  }
);

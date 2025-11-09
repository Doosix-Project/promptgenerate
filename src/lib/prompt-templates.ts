export type PromptTemplate = {
  title: string;
  description: string;
  template: string;
};

export const promptTemplates: PromptTemplate[] = [
  {
    title: 'Marketing Copy',
    description: 'Generate compelling marketing copy for a product or service.',
    template: 'Generate marketing copy for a product named [Product Name]. The target audience is [Target Audience]. The key features are [Feature 1], [Feature 2], and [Feature 3]. The desired tone is [Tone (e.g., professional, witty, friendly)]. The copy should highlight [Unique Selling Proposition].',
  },
  {
    title: 'Creative Writing',
    description: 'Get a story starter for your next creative writing project.',
    template: 'Write a short story opening in the [Genre (e.g., fantasy, sci-fi, mystery)] genre. The story should be about a [Protagonist Description] who discovers a [Mysterious Object or Place]. The setting is a [Setting Description]. The initial mood should be [Mood (e.g., suspenseful, wondrous, eerie)].',
  },
  {
    title: 'Technical Questions',
    description: 'Formulate a precise technical question for a programming problem.',
    template: 'I am working on a [Programming Language/Framework] project. I am trying to implement [Specific Feature]. I have the following code: \n\n```\n[Your Code Snippet Here]\n```\n\nThe expected behavior is [Expected Behavior], but instead I am getting [Actual Behavior or Error Message]. What am I doing wrong and how can I fix it?',
  },
];

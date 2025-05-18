'use server';

/**
 * @fileOverview An AI agent that suggests related medicines based on the customer's current order.
 *
 * - suggestRelatedMedicines - A function that suggests related medicines.
 * - SuggestRelatedMedicinesInput - The input type for the suggestRelatedMedicines function.
 * - SuggestRelatedMedicinesOutput - The return type for the suggestRelatedMedicines function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRelatedMedicinesInputSchema = z.object({
  orderItems: z
    .array(z.string())
    .describe('An array of medicine names in the customer\'s current order.'),
});
export type SuggestRelatedMedicinesInput = z.infer<
  typeof SuggestRelatedMedicinesInputSchema
>;

const SuggestRelatedMedicinesOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('An array of related medicine suggestions.'),
});
export type SuggestRelatedMedicinesOutput = z.infer<
  typeof SuggestRelatedMedicinesOutputSchema
>;

export async function suggestRelatedMedicines(
  input: SuggestRelatedMedicinesInput
): Promise<SuggestRelatedMedicinesOutput> {
  return suggestRelatedMedicinesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRelatedMedicinesPrompt',
  input: {schema: SuggestRelatedMedicinesInputSchema},
  output: {schema: SuggestRelatedMedicinesOutputSchema},
  prompt: `You are a pharmacist assistant, suggest related medicines based on the customer's current order.

Consider alternatives or complementary medications.

Order Items: {{#each orderItems}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Suggestions:`, // Handlebars syntax
});

const suggestRelatedMedicinesFlow = ai.defineFlow(
  {
    name: 'suggestRelatedMedicinesFlow',
    inputSchema: SuggestRelatedMedicinesInputSchema,
    outputSchema: SuggestRelatedMedicinesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

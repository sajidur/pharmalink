"use client";

import React, { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { suggestRelatedMedicines, type SuggestRelatedMedicinesInput, type SuggestRelatedMedicinesOutput } from '@/ai/flows/suggest-related-medicines';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, Lightbulb, Pill, Loader2, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const suggestionFormSchema = z.object({
  currentMedications: z.string().min(3, { message: "Please enter at least one medication." }),
});

type SuggestionFormValues = z.infer<typeof suggestionFormSchema>;

export default function MedicationSuggestionsPage() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<SuggestionFormValues>({
    resolver: zodResolver(suggestionFormSchema),
    defaultValues: {
      currentMedications: "",
    },
  });

  const onSubmit: SubmitHandler<SuggestionFormValues> = async (data) => {
    setIsLoading(true);
    setError(null);
    setSuggestions([]);

    const inputMedications = data.currentMedications.split(',').map(med => med.trim()).filter(med => med.length > 0);

    if (inputMedications.length === 0) {
      setError("Please enter valid medication names, separated by commas.");
      setIsLoading(false);
      return;
    }

    const aiInput: SuggestRelatedMedicinesInput = {
      orderItems: inputMedications,
    };

    try {
      const result: SuggestRelatedMedicinesOutput = await suggestRelatedMedicines(aiInput);
      if (result && result.suggestions) {
        setSuggestions(result.suggestions);
        toast({
          title: "Suggestions Received",
          description: `Found ${result.suggestions.length} related medication suggestions.`,
        });
      } else {
        setError("No suggestions found or unexpected response from AI.");
        toast({
          title: "No Suggestions",
          description: "The AI could not find any suggestions for the provided medications.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error fetching suggestions:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(`Failed to fetch suggestions: ${errorMessage}`);
      toast({
        title: "Error Fetching Suggestions",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <BrainCircuit className="mr-3 h-8 w-8" /> Medication Suggestions
        </h1>
        <p className="text-muted-foreground">
          Enter current medications to get AI-powered suggestions for related or complementary items.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Get Suggestions</CardTitle>
            <CardDescription>
              Enter the medications currently in an order (comma-separated) to receive suggestions.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="currentMedications"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="currentMedications">Current Medications</FormLabel>
                      <FormControl>
                        <Textarea
                          id="currentMedications"
                          placeholder="e.g., Paracetamol 500mg, Amoxicillin 250mg"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter medication names, separated by commas.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Lightbulb className="mr-2 h-4 w-4" />
                  )}
                  Get Suggestions
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Pill className="mr-2 h-5 w-5 text-primary" /> Suggested Medications
            </CardTitle>
            <CardDescription>
              Here are AI-generated suggestions based on your input.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                <p>Loading suggestions...</p>
              </div>
            )}
            {!isLoading && error && (
              <div className="flex flex-col items-center justify-center h-40 text-destructive">
                <AlertTriangle className="h-8 w-8 mb-2" />
                <p className="font-semibold">Error</p>
                <p className="text-sm text-center">{error}</p>
              </div>
            )}
            {!isLoading && !error && suggestions.length === 0 && (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                 <Lightbulb className="h-8 w-8 mb-2 text-primary" />
                <p>No suggestions to display. Enter medications to get started.</p>
              </div>
            )}
            {!isLoading && !error && suggestions.length > 0 && (
              <ul className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <li key={index} className="p-3 border rounded-md bg-accent/10 flex items-center">
                    <Pill className="h-5 w-5 mr-3 text-accent flex-shrink-0" />
                    <span className="text-sm">{suggestion}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

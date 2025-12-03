"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { feedbackSchema } from "./schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Send } from "lucide-react";
import { useFirestore, useUser, addDocumentNonBlocking, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";

type FeedbackFormValues = z.infer<typeof feedbackSchema>;

const defaultValues: Partial<FeedbackFormValues> = {
  subject: "",
  message: "",
};

export default function FeedbackPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const feedbackRef = useMemoFirebase(() => collection(firestore, 'feedback'), [firestore]);

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues,
    mode: "onChange",
  });

  function onSubmit(data: FeedbackFormValues) {
    if (!user) {
        toast({ variant: "destructive", title: "Error", description: "You must be logged in to submit feedback." });
        return;
    }

    addDocumentNonBlocking(feedbackRef, {
        ...data,
        userId: user.uid,
        submittedAt: new Date().toISOString()
    });

    toast({
      title: "Feedback Submitted!",
      description: "Thank you for your valuable feedback.",
    });
    form.reset();
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>Feedback Portal</CardTitle>
            <CardDescription>We value your opinion. Share your feedback to help us improve.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category to give feedback on" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="course">Course / Faculty</SelectItem>
                          <SelectItem value="campus-service">Campus Service</SelectItem>
                          <SelectItem value="hostel">Hostel</SelectItem>
                          <SelectItem value="library">Library</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Choose the most relevant category for your feedback.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 'Suggestion for library hours'" {...field} />
                      </FormControl>
                      <FormDescription>
                        A brief title for your feedback.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us more... Please be as detailed as possible."
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                       <FormDescription>
                        Your detailed feedback or suggestion.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">
                  <Send className="mr-2 h-4 w-4" />
                  Submit Feedback
                </Button>
              </form>
            </Form>
        </CardContent>
    </Card>
  );
}

import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Interview } from '@/types';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { CustomBreadCrumb } from '@/components/CustomBreadCrumb';
import { Headings } from '@/components/Headings';
import { Button } from '@/components/ui/button';
import { Loader, Trash2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { chatSession } from '@/lib/GeminiClient';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase.config";
import { toast } from 'sonner';

interface FormMockInterviewsProps {
  initialData: Interview | null;
}

const formSchema = z.object({
  position: z.string().min(1, "Position is required").max(100, "Position must be 100 characters or less"),
  description: z.string().min(10, "Description is required"),
  experience: z.number().min(0, "Experience cannot be empty or negative"),
  techStack: z.string().min(1, "Tech stack must be at least a character"),
});

type FormData = z.infer<typeof formSchema>;

export const FormMockInterviews = ({ initialData }: FormMockInterviewsProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
      ? {
          position: initialData.position || "",
          description: initialData.description || "",
          experience: Number(initialData.experience) || 0,
          techStack: initialData.techStack || "",
        }
      : { position: "", description: "", experience: 0, techStack: "" },
  });

  // Sync defaults if initialData comes later (edit mode with async fetch)
  useEffect(() => {
    if (initialData) {
      form.reset({
        position: initialData.position || "",
        description: initialData.description || "",
        experience: Number(initialData.experience) || 0,
        techStack: initialData.techStack || "",
      });
    }
  }, [initialData, form]);

  const { userId } = useAuth();
  const navigate = useNavigate();
  const { isValid, isSubmitting } = form.formState;
  const [isLoading, setIsLoading] = useState(false);

  const title = initialData ? initialData.position : "Create a mock interview";
  const breadCrumbPage = initialData ? initialData.position : "Create";
  const actions = initialData ? "Save Changes" : "Create";
  
  const toastMessage = initialData
    ? { title: "Updated...!", description: "Changes saved successfully..." }
    : { title: "Created...!", description: "New Mock interview created..." };

  // Generate AI questions
  const generateAiResult = async (data: FormData) => {
    const prompt = `
      As an experienced prompt engineer, generate a JSON array containing exactly 5 technical interview questions along with detailed answers based on the following job information.
      Each object in the array must have "question" and "answer" fields.
      
      Job Information:
        - Job Position: ${data.position}
        - Job Description: ${data.description}
        - Years of Experience Required: ${data.experience}
        - Tech Stacks: ${data.techStack}
      
      The questions should assess skills in ${data.techStack} development, best practices, problem-solving, and handling complex requirements.
        
      Strict rules:
        - Respond ONLY with the JSON array.
        - No extra text, no markdown, no backticks, no explanations.
    `;

    const response = await chatSession.sendMessage(prompt);

    let text = response.text?.trim() || '';

    text = text
      .replace(/^```json\s*/i, '')
      .replace(/^```/, '')
      .replace(/```$/, '')
      .trim();

    try {
      const parsed = JSON.parse(text);
      return parsed;
    } catch (error) {
      console.error("AI did not return valid JSON:", text);
      return null;
    }
  };

  // Submit handler (create or update)
  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);

      if (initialData) {
        // Update existing interview
        await updateDoc(doc(db, "interviews", initialData.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        // Create new interview
        if (isValid) {
          const aiResult = await generateAiResult(data);

          const InterviewRef = await addDoc(collection(db, "interviews"), {
            ...data,
            userId,
            questions: aiResult,
            createdAt: serverTimestamp(),
          });

          const id = InterviewRef.id;

          await updateDoc(doc(db, "interviews", id), {
            id,
            updatedAt: serverTimestamp(),
          });
        }
      }

      toast(toastMessage.title, { description: toastMessage.description });
      navigate('/generate', { replace: true });
    } catch (_error) {
      console.error(_error);
      toast.error("Error...", {
        description: `Something went wrong. Please try again later`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Delete handler
  const onDelete = async () => {
    if (!initialData) return;
    try {
      await deleteDoc(doc(db, "interviews", initialData.id));
      toast("Deleted...!", { description: "Mock interview removed." });
      navigate('/generate', { replace: true });
    } catch (_error) {
      console.error(_error);
      toast.error("Error deleting interview");
    }
  };

  return (
    <div className="w-full flex-col space-y-4">
      <CustomBreadCrumb
        breadCrumbPage={breadCrumbPage}
        breadCrumbItems={[{ label: "Mock Interviews", link: "/generate" }]}
      />

      <div className="mt-4 flex items-center justify-between w-full">
        <Headings title={title} isSubHeading />
        {initialData && (
          <Button size="sm" variant="ghost" onClick={onDelete}>
            <Trash2 className="text-red-500 min-w-4 min-h-4" />
          </Button>
        )}
      </div>

      <Separator className="my-4" />

      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full p-8 rounded-lg flex-col flex items-start justify-start gap-6 shadow-md"
        >
          {/* Position */}
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel> Job Role / Job Position </FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Input className="h-12" disabled={isLoading} placeholder="eg:- Full Stack Developer" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel> Job Description </FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Textarea className="h-12" disabled={isLoading} placeholder="eg:- description of your job role" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Experience */}
          <FormField
            control={form.control}
            name="experience"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel> Years of Experience</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Input type="number" className="h-12" disabled={isLoading} placeholder="eg:- 5 Years" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Tech Stack */}
          <FormField
            control={form.control}
            name="techStack"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel> Tech Stacks</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Textarea className="h-12" disabled={isLoading} placeholder="eg:- React, TypeScript...." {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Actions */}
          <div className='w-full flex items-center justify-end gap-6'>
            <Button type='reset' size={"sm"} variant={"outline"} disabled={isSubmitting || isLoading}> Reset </Button>
            <Button type='submit' size={"sm"} disabled={isSubmitting || !isValid || isLoading}>
              {isLoading ? (
                <Loader className='text-gray-50 animate-spin'/>
              ) : (
                actions
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AtmosphereStatus } from "@/components/atmosphere-status";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  location: z.string().min(1, "Location is required"),
  permit_number: z.string().min(1, "Permit number is required"),
  issue_time: z.string().min(1, "Issue time is required"),
  work_to_be_done: z.string().min(1, "Work to be done is required"),
  applicant_name: z.string().min(1, "Applicant name is required"),
  req_date: z.string().min(1, "Request date is required"),
  cutting: z.boolean(),
  pipe_remove: z.boolean(),
  welding: z.boolean(),
  machinery_remove: z.boolean(),
  others_activity: z.boolean(),
  // Atmosphere Status - Temperature
  w_t_pre: z.string().optional(),
  w_t_1: z.string().optional(),
  w_t_2: z.string().optional(),
  w_t_3: z.string().optional(),
  ad1_t_pre: z.string().optional(),
  ad1_t_1: z.string().optional(),
  ad1_t_2: z.string().optional(),
  ad1_t_3: z.string().optional(),
  ad2_t_pre: z.string().optional(),
  ad2_t_1: z.string().optional(),
  ad2_t_2: z.string().optional(),
  ad2_t_3: z.string().optional(),
  // Atmosphere Status - O2
  w_o2_pre: z.string().optional(),
  w_o2_1: z.string().optional(),
  w_o2_2: z.string().optional(),
  w_o2_3: z.string().optional(),
  ad1_o2_pre: z.string().optional(),
  ad1_o2_1: z.string().optional(),
  ad1_o2_2: z.string().optional(),
  ad1_o2_3: z.string().optional(),
  ad2_o2_pre: z.string().optional(),
  ad2_o2_1: z.string().optional(),
  ad2_o2_2: z.string().optional(),
  ad2_o2_3: z.string().optional(),
  // Atmosphere Status - LEL
  w_lel_pre: z.string().optional(),
  w_lel_1: z.string().optional(),
  w_lel_2: z.string().optional(),
  w_lel_3: z.string().optional(),
  ad1_lel_pre: z.string().optional(),
  ad1_lel_1: z.string().optional(),
  ad1_lel_2: z.string().optional(),
  ad1_lel_3: z.string().optional(),
  ad2_lel_pre: z.string().optional(),
  ad2_lel_1: z.string().optional(),
  ad2_lel_2: z.string().optional(),
  ad2_lel_3: z.string().optional(),
  // Atmosphere Status - CO
  w_co_pre: z.string().optional(),
  w_co_1: z.string().optional(),
  w_co_2: z.string().optional(),
  w_co_3: z.string().optional(),
  ad1_co_pre: z.string().optional(),
  ad1_co_1: z.string().optional(),
  ad1_co_2: z.string().optional(),
  ad1_co_3: z.string().optional(),
  ad2_co_pre: z.string().optional(),
  ad2_co_1: z.string().optional(),
  ad2_co_2: z.string().optional(),
  ad2_co_3: z.string().optional(),
  // Atmosphere Status - H2S
  w_h2s_pre: z.string().optional(),
  w_h2s_1: z.string().optional(),
  w_h2s_2: z.string().optional(),
  w_h2s_3: z.string().optional(),
  ad1_h2s_pre: z.string().optional(),
  ad1_h2s_1: z.string().optional(),
  ad1_h2s_2: z.string().optional(),
  ad1_h2s_3: z.string().optional(),
  ad2_h2s_pre: z.string().optional(),
  ad2_h2s_1: z.string().optional(),
  ad2_h2s_2: z.string().optional(),
  ad2_h2s_3: z.string().optional(),
  // Atmosphere Status - Others
  w_others_pre: z.string().optional(),
  w_others_1: z.string().optional(),
  w_others_2: z.string().optional(),
  w_others_3: z.string().optional(),
  ad1_others_pre: z.string().optional(),
  ad1_others_1: z.string().optional(),
  ad1_others_2: z.string().optional(),
  ad1_others_3: z.string().optional(),
  ad2_others_pre: z.string().optional(),
  ad2_others_1: z.string().optional(),
  ad2_others_2: z.string().optional(),
  ad2_others_3: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const formatTime = (date: Date) => {
    return date.toTimeString().slice(0, 8); // Get HH:MM:SS from time string
  };

  const now = new Date();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      company_name: "ACME Corp.",
      location: "New York",
      permit_number: "12345",
      issue_time: formatTime(now),
      work_to_be_done: "Fixture installation",
      applicant_name: "John Doe",
      req_date: new Date().toLocaleDateString(),
      cutting: false,
      pipe_remove: true,
      welding: false,
      machinery_remove: false,
      others_activity: true,
    },
  });

  const [isGeneratingDocx, setIsGeneratingDocx] = React.useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("pre-reading");

  const generateDocument = async (data: FormValues, format: "docx" | "pdf") => {
    const setLoading =
      format === "docx" ? setIsGeneratingDocx : setIsGeneratingPdf;

    setLoading(true);
    try {
      // Filter out boolean fields that might not be in the template
      // Only send string fields to avoid template errors
      const templateData = Object.entries(data).reduce((acc, [key, value]) => {
        // Only include string fields (exclude booleans)
        if (typeof value === "string") {
          acc[key] = value;
        }
        return acc;
      }, {} as Record<string, string>);

      const endpoint =
        format === "docx" ? "/api/generate-document" : "/api/generate-pdf";
      const fileName = format === "docx" ? "output.docx" : "output.pdf";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...templateData,
          mode: activeTab === "final-reading" ? "final" : "pre-reading",
        }),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        console.error(`Failed to generate ${format.toUpperCase()}:`, errorData);
        alert(
          `Failed to generate ${format.toUpperCase()}: ${
            errorData.error || response.statusText
          }`
        );
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Error generating ${format.toUpperCase()}:`, error);
      alert(
        `An unexpected error occurred while generating the ${format.toUpperCase()}.`
      );
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    await generateDocument(data, "docx");
  };

  const onGeneratePdf = async () => {
    const data = form.getValues();
    await generateDocument(data, "pdf");
  };

  return (
    <div className="flex min-h-screen items-center justify-center font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-start py-12 px-8 bg-white dark:bg-black">
        <div className="w-full space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
              Enclosed/Confined Space Entry Permit
            </h1>
            <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              Fill in the form below to generate a DOCX file based on the
              template.
            </p>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="pre-reading">Pre-reading</TabsTrigger>
              <TabsTrigger value="final-reading">Final Reading</TabsTrigger>
            </TabsList>

            <Form {...form}>
              <TabsContent value="pre-reading" className="mt-6">
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="company_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter company name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter location" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="permit_number"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Permit Number</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter permit number"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="issue_time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Issue Time</FormLabel>
                          <FormControl>
                            <Input
                              type="time"
                              id="time-picker"
                              placeholder={"Enter issue time"}
                              step="1"
                              className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="applicant_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Applicant Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter applicant name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="req_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Request Date</FormLabel>
                          <FormControl>
                            <DatePicker
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Pick request date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="work_to_be_done"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Work to be Done</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter work to be done"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Activity Options</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="cutting"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Cutting</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="pipe_remove"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Pipe Remove</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="welding"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Welding</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="machinery_remove"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Machinery Remove</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="others_activity"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Others Activity</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <AtmosphereStatus form={form} />

                  <div className="flex flex-col md:flex-row gap-4">
                    <Button
                      type="submit"
                      className="w-full md:w-auto"
                      disabled={isGeneratingDocx || isGeneratingPdf}
                    >
                      {isGeneratingDocx
                        ? "Generating DOCX..."
                        : "Generate DOCX"}
                    </Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent value="final-reading" className="mt-6">
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <div className="p-4 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      Final Reading mode: Fill in only the Atmosphere Status
                      data for the transparent template.
                    </p>
                  </div>

                  <AtmosphereStatus form={form} />

                  <div className="flex flex-col md:flex-row gap-4">
                    <Button
                      type="submit"
                      className="w-full md:w-auto"
                      disabled={isGeneratingDocx || isGeneratingPdf}
                    >
                      {isGeneratingDocx
                        ? "Generating DOCX..."
                        : "Generate DOCX"}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Form>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

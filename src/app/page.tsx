"use client";
import {Button} from "@/components/ui/button";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {Checkbox} from "@/components/ui/checkbox";
import {DatePicker} from "@/components/ui/date-picker";
import {AtmosphereStatus} from "@/components/atmosphere-status";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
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
  wa_pre_time: z.string().min(1, "WA pre time is required"),
  ad_pre_time: z.string().min(1, "AD pre time is required"),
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
      wa_pre_time: formatTime(now),
      ad_pre_time: formatTime(now),
      pipe_remove: true,
      welding: false,
      machinery_remove: false,
      others_activity: true,
      // Temperature defaults (°C)
      w_t_pre: "25", w_t_1: "26", w_t_2: "25", w_t_3: "27",
      ad1_t_pre: "24", ad1_t_1: "25", ad1_t_2: "24", ad1_t_3: "26",
      ad2_t_pre: "23", ad2_t_1: "24", ad2_t_2: "23", ad2_t_3: "25",
      // O2 defaults (%)
      w_o2_pre: "20.9", w_o2_1: "20.8", w_o2_2: "20.9", w_o2_3: "20.7",
      ad1_o2_pre: "20.8", ad1_o2_1: "20.9", ad1_o2_2: "20.8", ad1_o2_3: "20.9",
      ad2_o2_pre: "20.7", ad2_o2_1: "20.8", ad2_o2_2: "20.7", ad2_o2_3: "20.8",
      // LEL defaults (%)
      w_lel_pre: "0", w_lel_1: "0", w_lel_2: "0", w_lel_3: "0",
      ad1_lel_pre: "0", ad1_lel_1: "0", ad1_lel_2: "0", ad1_lel_3: "0",
      ad2_lel_pre: "0", ad2_lel_1: "0", ad2_lel_2: "0", ad2_lel_3: "0",
      // CO defaults (ppm)
      w_co_pre: "2", w_co_1: "3", w_co_2: "2", w_co_3: "3",
      ad1_co_pre: "1", ad1_co_1: "2", ad1_co_2: "1", ad1_co_3: "2",
      ad2_co_pre: "1", ad2_co_1: "1", ad2_co_2: "1", ad2_co_3: "2",
      // H2S defaults (ppm)
      w_h2s_pre: "0", w_h2s_1: "0", w_h2s_2: "0", w_h2s_3: "0",
      ad1_h2s_pre: "0", ad1_h2s_1: "0", ad1_h2s_2: "0", ad1_h2s_3: "0",
      ad2_h2s_pre: "0", ad2_h2s_1: "0", ad2_h2s_2: "0", ad2_h2s_3: "0",
      // Others defaults
      w_others_pre: "N/A", w_others_1: "N/A", w_others_2: "N/A", w_others_3: "N/A",
      ad1_others_pre: "N/A", ad1_others_1: "N/A", ad1_others_2: "N/A", ad1_others_3: "N/A",
      ad2_others_pre: "N/A", ad2_others_1: "N/A", ad2_others_2: "N/A", ad2_others_3: "N/A",
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      // Filter out boolean fields that might not be in the template
      // Only send string fields to avoid template errors
      const templateData = Object.entries(data).reduce((acc, [key, value]) => {
        // Only include string fields (exclude booleans)
        if (typeof value === 'string') {
          acc[key] = value;
        }
        return acc;
      }, {} as Record<string, string>);

      const response = await fetch('/api/generate-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('Failed to generate document:', errorData);
        alert(`Failed to generate document: ${errorData.error || response.statusText}`);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'output.docx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error generating document:', error);
      alert('An unexpected error occurred while generating the document.');
    }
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
              Fill in the form below to generate a DOCX file based on the template.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="company_name"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter company name" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter location" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="permit_number"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Permit Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter permit number" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="issue_time"
                  render={({field}) => (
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
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="applicant_name"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Applicant Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter applicant name" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="req_date"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Request Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Pick request date"
                        />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="wa_pre_time"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Workng Area Pre Entry Time</FormLabel>
                      <FormControl>
                         <Input
                          type="time"
                          id="time-picker"
                          placeholder={"Enter Working Area Pre Entry Time"}
                          step="1"
                          className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ad_pre_time"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Adjoining Area-1 Pre Entry Time</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter AD pre time" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="work_to_be_done"
                render={({field}) => (
                  <FormItem>
                    <FormLabel>Work to be Done</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter work to be done" {...field} />
                    </FormControl>
                    <FormMessage/>
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Activity Options</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="cutting"
                    render={({field}) => (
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
                    render={({field}) => (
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
                    render={({field}) => (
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
                    render={({field}) => (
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
                    render={({field}) => (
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

              <Button type="submit" className="w-full md:w-auto">
                Generate Document
              </Button>
            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}

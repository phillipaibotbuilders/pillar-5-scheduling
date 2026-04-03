import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateScheduleEntry, getListScheduleEntriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarIcon, ArrowLeft } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useOnboarding } from "@/lib/use-onboarding";

const formSchema = z.object({
  jobReference: z.string().min(1, "Job reference is required"),
  scheduledDate: z.date({
    required_error: "A date is required.",
  }),
  timeWindow: z.enum(["morning", "midday", "afternoon", "all_day", "early_morning", "late_afternoon"]),
  workerId: z.string().optional(),
  notes: z.string().optional(),
});

export default function NewEntry() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { markScheduled } = useOnboarding();

  const createEntry = useCreateScheduleEntry();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      jobReference: "",
      timeWindow: "morning",
      workerId: "",
      notes: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createEntry.mutate(
      {
        data: {
          jobReference: values.jobReference,
          scheduledDate: format(values.scheduledDate, "yyyy-MM-dd"),
          timeWindow: values.timeWindow,
          workerId: values.workerId || null,
          notes: values.notes || null,
          scheduleStatus: "planned",
        },
      },
      {
        onSuccess: () => {
          markScheduled();
          queryClient.invalidateQueries({ queryKey: getListScheduleEntriesQueryKey() });
          toast({
            title: "Work placed",
            description: "The schedule entry has been created.",
          });
          setLocation("/");
        },
        onError: () => {
          toast({
            title: "Failed to place work",
            description: "There was a problem creating the entry.",
            variant: "destructive",
          });
        },
      }
    );
  }

  return (
    <div className="min-h-[100dvh] max-w-2xl mx-auto px-4 py-12 md:py-20">
      <div className="mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="text-muted-foreground hover:text-foreground -ml-3 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Time Control
        </Button>
        <h1 className="text-3xl font-serif tracking-tight text-foreground">Place Work</h1>
      </div>

      <div className="bg-card border border-border p-6 sm:p-8 rounded-lg">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="jobReference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Job Reference</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. J-10042" className="bg-background" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="scheduledDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-foreground/80">Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal bg-background",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timeWindow"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80">Time Window</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Select window" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-card border-border">
                        <SelectItem value="early_morning">Early Morning</SelectItem>
                        <SelectItem value="morning">Morning</SelectItem>
                        <SelectItem value="midday">Midday</SelectItem>
                        <SelectItem value="afternoon">Afternoon</SelectItem>
                        <SelectItem value="late_afternoon">Late Afternoon</SelectItem>
                        <SelectItem value="all_day">All Day</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="workerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Worker (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Alex T." className="bg-background" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any specific placement details..."
                      className="resize-none bg-background min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={createEntry.isPending} size="lg" className="w-full sm:w-auto">
                {createEntry.isPending ? "Placing..." : "Place Work"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

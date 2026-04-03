import { useRoute, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useGetScheduleEntry, 
  getGetScheduleEntryQueryKey,
  useUpdateScheduleEntry,
  useDeleteScheduleEntry,
  getListScheduleEntriesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { CalendarIcon, ArrowLeft, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useOnboarding } from "@/lib/use-onboarding";

const formSchema = z.object({
  scheduledDate: z.date({
    required_error: "A date is required.",
  }),
  timeWindow: z.enum(["morning", "midday", "afternoon", "all_day", "early_morning", "late_afternoon"]),
  workerId: z.string().optional(),
  scheduleStatus: z.enum(["planned", "confirmed", "completed", "cancelled"]),
  notes: z.string().optional(),
});

export default function EntryDetail() {
  const [, params] = useRoute("/entry/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { markConfirmed, markCompleted } = useOnboarding();

  const { data: entry, isLoading } = useGetScheduleEntry(id, {
    query: {
      enabled: !!id,
      queryKey: getGetScheduleEntryQueryKey(id),
    },
  });

  const updateEntry = useUpdateScheduleEntry();
  const deleteEntry = useDeleteScheduleEntry();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      scheduledDate: new Date(),
      timeWindow: "morning",
      workerId: "",
      scheduleStatus: "planned",
      notes: "",
    },
  });

  const initializedForId = useRef<number | null>(null);

  useEffect(() => {
    if (entry && initializedForId.current !== id) {
      initializedForId.current = id;
      form.reset({
        scheduledDate: parseISO(entry.scheduledDate),
        timeWindow: entry.timeWindow,
        workerId: entry.workerId || "",
        scheduleStatus: entry.scheduleStatus,
        notes: entry.notes || "",
      });
    }
  }, [entry, id, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    updateEntry.mutate(
      {
        id,
        data: {
          scheduledDate: format(values.scheduledDate, "yyyy-MM-dd"),
          timeWindow: values.timeWindow,
          workerId: values.workerId || null,
          scheduleStatus: values.scheduleStatus,
          notes: values.notes || null,
        },
      },
      {
        onSuccess: (updatedEntry) => {
          if (updatedEntry.scheduleStatus === "confirmed") markConfirmed();
          if (updatedEntry.scheduleStatus === "completed") markCompleted();

          queryClient.invalidateQueries({ queryKey: getListScheduleEntriesQueryKey() });
          queryClient.setQueryData(getGetScheduleEntryQueryKey(id), updatedEntry);
          toast({
            title: "Entry updated",
            description: "The schedule entry has been updated.",
          });
          setLocation("/");
        },
        onError: () => {
          toast({
            title: "Failed to update",
            description: "There was a problem updating the entry.",
            variant: "destructive",
          });
        },
      }
    );
  }

  function onDelete() {
    deleteEntry.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListScheduleEntriesQueryKey() });
          toast({
            title: "Entry deleted",
            description: "The schedule entry has been removed.",
          });
          setLocation("/");
        },
        onError: () => {
          toast({
            title: "Failed to delete",
            description: "There was a problem deleting the entry.",
            variant: "destructive",
          });
        },
      }
    );
  }

  if (isLoading || !entry) {
    return (
      <div className="min-h-[100dvh] max-w-2xl mx-auto px-4 py-12 flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full">
          <div className="h-10 bg-muted rounded w-1/3" />
          <div className="h-64 bg-card rounded border border-border" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] max-w-2xl mx-auto px-4 py-12 md:py-20">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="text-muted-foreground hover:text-foreground -ml-3 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Time Control
          </Button>
          <h1 className="text-3xl font-serif tracking-tight text-foreground">
            {entry.jobReference || `Job #${entry.jobId}`}
          </h1>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
              <Trash2 className="w-5 h-5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-card border-border">
            <AlertDialogHeader>
              <AlertDialogTitle>Remove from time?</AlertDialogTitle>
              <AlertDialogDescription>
                This will delete the schedule entry. It will not delete the underlying job, but the job will no longer have a place in time.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-transparent border-border">Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="bg-card border border-border p-6 sm:p-8 rounded-lg">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <FormField
              control={form.control}
              name="scheduleStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className={cn("bg-background", 
                        field.value === "confirmed" && "text-primary border-primary/50",
                        field.value === "cancelled" && "text-destructive border-destructive/50"
                      )}>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="planned">Planned</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-border/50 pt-8">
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
                    <Select onValueChange={field.onChange} value={field.value}>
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
                  <FormLabel className="text-foreground/80">Worker</FormLabel>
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
                  <FormLabel className="text-foreground/80">Notes</FormLabel>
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

            <div className="pt-4 flex justify-end gap-4">
              <Button type="submit" disabled={updateEntry.isPending} size="lg" className="w-full sm:w-auto">
                {updateEntry.isPending ? "Updating..." : "Update Entry"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

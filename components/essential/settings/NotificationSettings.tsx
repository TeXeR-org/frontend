"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "@/lib/toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";
import { settingsAPI } from "@/lib/api";

const notificationsFormSchema = z.object({
  notifyLowCredits: z.boolean(),
  emailNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  securityAlerts: z.boolean(),
});

type NotificationsFormValues = z.infer<typeof notificationsFormSchema>;

/** Settings, Notifications: each switch saves as it is turned. Security alerts cannot be turned off. */
export function NotificationSettings() {
  const { isAuthenticated } = useAuth();
  // Notifications form
  const notificationsForm = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsFormSchema),
    defaultValues: {
      notifyLowCredits: true,
      emailNotifications: true,
      marketingEmails: false,
      securityAlerts: true,
    },
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    settingsAPI.getNotificationSettings().then((data) => {
      notificationsForm.reset({
        notifyLowCredits: data.notifyLowCredits,
        emailNotifications: data.emailNotifications,
        marketingEmails: data.marketingEmails,
        securityAlerts: data.securityAlerts,
      });
    });
  }, [isAuthenticated, notificationsForm]);

  async function onNotificationsSubmit(data: NotificationsFormValues) {
    if (!isAuthenticated) return;
    try {
      await settingsAPI.updateNotificationSettings(data);
      toast.success("Notification settings saved");
    } catch (error) {
      toast.error("Failed to save settings");
    }
  }

  return (
    <Form {...notificationsForm}>
      <form
        onSubmit={notificationsForm.handleSubmit(
          onNotificationsSubmit,
        )}
        className="space-y-4"
      >
        <Card>
          <CardHeader>
            <CardTitle>App notifications</CardTitle>
            <CardDescription>
              Configure alerts for your account activity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={notificationsForm.control}
              name="notifyLowCredits"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Low credits
                    </FormLabel>
                    <FormDescription>
                      Alert when credits are running low
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(value) => {
                        field.onChange(value);
                        notificationsForm.handleSubmit(
                          onNotificationsSubmit,
                        )();
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Email notifications</CardTitle>
            <CardDescription>
              Manage what emails you receive from us
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={notificationsForm.control}
              name="emailNotifications"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Email notifications
                    </FormLabel>
                    <FormDescription>
                      Receive important updates via email
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(value) => {
                        field.onChange(value);
                        notificationsForm.handleSubmit(
                          onNotificationsSubmit,
                        )();
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Separator />
            <FormField
              control={notificationsForm.control}
              name="marketingEmails"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Marketing emails
                    </FormLabel>
                    <FormDescription>
                      News, tips, and product updates
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(value) => {
                        field.onChange(value);
                        notificationsForm.handleSubmit(
                          onNotificationsSubmit,
                        )();
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Separator />
            <FormField
              control={notificationsForm.control}
              name="securityAlerts"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Security alerts
                    </FormLabel>
                    <FormDescription>
                      Critical security notifications
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(value) => {
                        field.onChange(value);
                        notificationsForm.handleSubmit(
                          onNotificationsSubmit,
                        )();
                      }}
                      disabled
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

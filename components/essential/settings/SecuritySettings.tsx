"use client";

import { useEffect, useState } from "react";
import { toast } from "@/lib/toast";
import { QRCodeCanvas } from "qrcode.react";
import { CheckCircle2, Circle, Copy, Eye, EyeOff, Globe, Monitor, Shield, ShieldCheck, ShieldOff, Smartphone, Trash2 } from "@/components/icons";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth-context";
import { settingsAPI } from "@/lib/api";
import { countryName } from "@/components/admin/format";
import { DataTable, type DataTableColumn } from "@razzui/ui/data-display/DataTable";
import { asTime } from "@/lib/utils";
import { RelativeTime } from "@razzui/ui/data-display/RelativeTime";

const getDeviceIcon = (deviceType: string) => {
  switch (deviceType.toLowerCase()) {
    case "mobile":
      return Smartphone;
    case "tablet":
      return Smartphone;
    case "desktop":
      return Monitor;
    default:
      return Globe;
  }
};

/** Settings, Security: two-factor sign-in (set up with a QR code and a code that has to verify, turned off only with a code) and the devices the account is signed in on, each of which can be signed out. */
export function SecuritySettings() {
  const { isAuthenticated } = useAuth();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  // 2FA dialog state
  // 2FA dialog state
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState("");
  const [twoFactorUrl, setTwoFactorUrl] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [enabling2FA, setEnabling2FA] = useState(false);
  const [disabling2FA, setDisabling2FA] = useState(false);
  const [showDisable2FAConfirm, setShowDisable2FAConfirm] = useState(false);
  const [disable2FACode, setDisable2FACode] = useState("");

  useEffect(() => {
    if (!isAuthenticated) return;
    settingsAPI.getSessions().then((res) => {
      setSessions(res.data);
      setLoadingSessions(false);
    });
    settingsAPI.getTwoFactorStatus().then((data) => {
      setTwoFactorEnabled(data.enabled);
    });
  }, [isAuthenticated]);

  // 2FA handlers
  async function handleEnableTwoFactor() {
    if (!isAuthenticated) return;
    try {
      const data = await settingsAPI.setupTwoFactor();
      setTwoFactorSecret(data.secret);
      setTwoFactorUrl(data.otpauthUrl);
      setOtpCode("");
      setShowSecret(false);
      setShow2FADialog(true);
    } catch (error) {
      toast.error("Failed to initialize 2FA setup");
    }
  }

  async function confirmEnableTwoFactor() {
    if (!isAuthenticated) return;
    if (otpCode.length !== 6) {
      toast.error("Please enter the 6-digit code");
      return;
    }

    setEnabling2FA(true);
    try {
      await settingsAPI.enableTwoFactor(twoFactorSecret, otpCode);
      setTwoFactorEnabled(true);
      setShow2FADialog(false);
      setTwoFactorSecret("");
      setTwoFactorUrl("");
      setOtpCode("");
      toast.success("Two-factor authentication enabled");
    } catch (error) {
      toast.error("Invalid code. Please try again.");
    } finally {
      setEnabling2FA(false);
    }
  }

  async function handleDisableTwoFactor() {
    if (!isAuthenticated) return;
    if (disable2FACode.length !== 6) {
      toast.error("Please enter the 6-digit code from your authenticator app");
      return;
    }
    setDisabling2FA(true);
    try {
      await settingsAPI.disableTwoFactor(disable2FACode);
      setTwoFactorEnabled(false);
      setShowDisable2FAConfirm(false);
      setDisable2FACode("");
      toast.success("Two-factor authentication disabled");
    } catch (error) {
      toast.error("Invalid code. Please try again.");
    } finally {
      setDisabling2FA(false);
    }
  }

  async function handleDisconnectDevice(sessionId: number) {
    if (!isAuthenticated) return;
    try {
      await settingsAPI.deleteSession(sessionId);
      setSessions(sessions.filter((s) => s.id !== sessionId));
      toast.success("Device disconnected successfully");
    } catch (error) {
      toast.error("Failed to disconnect device");
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Two-Factor Authentication */}
      <div className="flex items-center justify-between rounded-lg border p-4 bg-card">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
            <Shield className="h-5 w-5 text-foreground" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="font-medium">Two-factor authentication</p>
              {twoFactorEnabled ? (
                <Badge variant="default" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Enabled
                </Badge>
              ) : (
                <Badge variant="secondary" className="gap-1">
                  <Circle className="h-3 w-3" />
                  Disabled
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Add an extra layer of security with authenticator apps
            </p>
          </div>
        </div>
        {twoFactorEnabled ? (
          <Button
            variant="outline"
            onClick={() => setShowDisable2FAConfirm(true)}
          >
            <ShieldOff className="h-4 w-4 me-2" />
            Disable
          </Button>
        ) : (
          <Button variant="default" onClick={handleEnableTwoFactor}>
            <ShieldCheck className="h-4 w-4 me-2" />
            Enable
          </Button>
        )}
      </div>

      {/* Connected Devices */}
      <Card>
        <CardHeader>
          <CardTitle>Active sessions</CardTitle>
          <CardDescription>
            Manage devices where you&apos;re currently signed in
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(
            <DataTable searchable={false} toolbar={false}
              label="Active sessions"
              state={loadingSessions ? "loading" : "ready"}
              emptyTitle="No other devices are signed in."
              framed={false}
              className="rounded-[var(--radius-card)] border border-line"
              rows={sessions}
              rowId={(session) => String(session.id)}
              defaultSort={{ column: "lastActive", direction: "desc" }}
              columns={[
                {
                  id: "device",
                  header: "Device",
                  value: (session) => `${session.current ? 0 : 1} ${session.deviceType}`,
                  cell: (session) => {
                    const DeviceIcon = getDeviceIcon(session.deviceType);
                    return (
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 items-center justify-center rounded-full bg-surface">
                          <DeviceIcon className="size-4" />
                        </div>
                        <span className="font-medium capitalize">{session.deviceType}</span>
                        {session.current === true && <Badge variant="outline">Current</Badge>}
                      </div>
                    );
                  },
                },
                { id: "browser", header: "Browser", value: (session) => session.browser, cell: (session) => <span className="text-muted-foreground">{session.browser}</span> },
                { id: "os", header: "System", value: (session) => session.os, cell: (session) => <span className="text-muted-foreground">{session.os}</span> },
                { id: "location", header: "Country", value: (session) => countryName(session.location), cell: (session) => <span className="text-muted-foreground">{countryName(session.location)}</span> },
                { id: "lastActive", header: "Last active", firstDirection: "desc", value: (session) => asTime(session.lastActive), cell: (session) => <RelativeTime value={session.lastActive} className="text-muted-foreground" /> },
                {
                  id: "actions",
                  header: "Sign out",
                  hideHeader: true,
                  sortable: false,
                  align: "end",
                  cell: (session) =>
                    session.current !== true && (
                      <Button variant="ghost" size="icon-sm" aria-label="Sign out this device" onClick={() => handleDisconnectDevice(session.id)}>
                        <Trash2 className="size-4" />
                      </Button>
                    ),
                },
              ] satisfies DataTableColumn<any>[]}
            />
          )}
        </CardContent>
      </Card>

      {/* Enable 2FA Dialog */}
      {/* Enable 2FA Dialog */}
      <Dialog open={show2FADialog} onOpenChange={setShow2FADialog}>
        <DialogContent className="@min-[40rem]:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-foreground" />
              Enable two-factor authentication
            </DialogTitle>
            <DialogDescription>
              Scan the QR code with your authenticator app (e.g. Google
              Authenticator, Authy), then enter the 6-digit code below.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center justify-center py-4 space-y-6">
            {/* QR Code */}
            <div className="p-4 bg-paper rounded-xl border shadow-sm">
              {twoFactorUrl && (
                <QRCodeCanvas
                  value={twoFactorUrl}
                  size={180}
                  level={"H"}
                  includeMargin={true}
                />
              )}
            </div>

            {/* Secret Key Reveal */}
            <div className="w-full space-y-2">
              <div className="flex items-center justify-between">
                <Label className="type-base font-medium">
                  Setup key
                </Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSecret(!showSecret)}
                >
                  {showSecret ? <EyeOff /> : <Eye />}
                  {showSecret ? "Hide" : "Reveal"}
                </Button>
              </div>

              {showSecret ? (
                <div className="flex items-center gap-2 p-3 bg-surface rounded-lg border transition-all animate-in fade-in slide-in-from-top-1">
                  <code className="flex-1 text-sm font-mono break-all select-all text-center tracking-widest text-foreground">
                    {twoFactorSecret}
                  </code>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    className="shrink-0"
                    aria-label="Copy the setup key"
                    onClick={() => copyToClipboard(twoFactorSecret)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="p-3 bg-surface/50 rounded-lg border border-dashed flex items-center justify-center">
                  <span className="text-sm text-muted-foreground italic">
                    Click reveal to see the secret key
                  </span>
                </div>
              )}
            </div>

            <Separator />

            {/* OTP Input */}
            <div className="space-y-3 w-full flex flex-col items-center">
              <Label>Verify code</Label>
              <InputOTP
                maxLength={6}
                value={otpCode}
                onChange={(val) => setOtpCode(val)}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
              <p className="text-xs text-muted-foreground text-center">
                Enter the 6-digit code from your app to confirm setup.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShow2FADialog(false);
                setTwoFactorSecret("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmEnableTwoFactor}
              disabled={enabling2FA || otpCode.length !== 6}
            >
              {enabling2FA ? "Verifying..." : "Enable 2FA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disable 2FA Confirmation */}
      <AlertDialog
        open={showDisable2FAConfirm}
        onOpenChange={(open) => {
          setShowDisable2FAConfirm(open);
          if (!open) setDisable2FACode("");
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Turn off two-factor authentication?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Enter the 6-digit code from your authenticator app to confirm
              disabling 2FA.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col items-center py-4 space-y-3">
            <Label>Authentication code</Label>
            <InputOTP
              maxLength={6}
              value={disable2FACode}
              onChange={(val) => setDisable2FACode(val)}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisableTwoFactor}
              disabled={disabling2FA || disable2FACode.length !== 6}
              className="bg-danger text-on-danger hover:bg-danger/90"
            >
              {disabling2FA ? "Disabling..." : "Disable 2FA"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

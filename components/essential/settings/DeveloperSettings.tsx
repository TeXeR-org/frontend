"use client";

import { useEffect, useState } from "react";
import { toast } from "@/lib/toast";
import { Copy, Edit, Key, Plus, Trash } from "@/components/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth-context";
import { apiKeysAPI } from "@/lib/api";
import { ConnectedApps } from "@/components/essential/settings/ConnectedApps";
import { DataTable, type DataTableColumn } from "@razzui/ui/data-display/DataTable";
import { asTime } from "@/lib/utils";
import { RelativeTime } from "@razzui/ui/data-display/RelativeTime";

/** Settings, API and apps: the account's API keys (made, renamed, and deleted here, each shown in full once when it is made) and the AI tools connected to the account over MCP. */
export function DeveloperSettings() {
  const { isAuthenticated } = useAuth();
  // API Keys state
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [loadingApiKeys, setLoadingApiKeys] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newApiKeyName, setNewApiKeyName] = useState("");
  const [createdApiKey, setCreatedApiKey] = useState<string | null>(null);
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  const [editingKeyId, setEditingKeyId] = useState<number | null>(null);
  const [editingKeyName, setEditingKeyName] = useState("");
  const [deletingKeyId, setDeletingKeyId] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    apiKeysAPI
      .getApiKeys()
      .then((res) => {
        setApiKeys(res.data);
        setLoadingApiKeys(false);
      })
      .catch(() => setLoadingApiKeys(false));
  }, [isAuthenticated]);

  // API Key handlers
  async function handleCreateApiKey() {
    if (!isAuthenticated || !newApiKeyName.trim()) {
      toast.error("Please enter a name for the API key");
      return;
    }
    try {
      const result = await apiKeysAPI.createApiKey(newApiKeyName.trim());
      setCreatedApiKey(result.apiKey);
      setShowCreateDialog(false);
      setShowApiKeyDialog(true);
      setNewApiKeyName("");
      // Refresh API keys list
      const res = await apiKeysAPI.getApiKeys();
      setApiKeys(res.data);
      toast.success("API key created successfully");
    } catch (error) {
      toast.error("Failed to create API key");
    }
  }

  async function handleUpdateApiKeyName() {
    if (!isAuthenticated || !editingKeyId || !editingKeyName.trim()) {
      toast.error("Please enter a valid name");
      return;
    }
    try {
      await apiKeysAPI.updateApiKeyName(editingKeyId,
        editingKeyName.trim(),
      );
      setApiKeys(
        apiKeys.map((k) =>
          k.id === editingKeyId ? { ...k, name: editingKeyName.trim() } : k,
        ),
      );
      setEditingKeyId(null);
      setEditingKeyName("");
      toast.success("API key name updated");
    } catch (error) {
      toast.error("Failed to update API key name");
    }
  }

  async function handleDeleteApiKey(keyId: number) {
    if (!isAuthenticated) return;
    try {
      await apiKeysAPI.deleteApiKey(keyId);
      setApiKeys(apiKeys.filter((k) => k.id !== keyId));
      setDeletingKeyId(null);
      toast.success("API key deleted successfully");
    } catch (error) {
      toast.error("Failed to delete API key");
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  return (
    <div className="flex flex-col gap-6">
      {/* API Keys */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>API keys</CardTitle>
              <CardDescription>
                Manage API keys for programmatic access
              </CardDescription>
            </div>
            <Dialog
              open={showCreateDialog}
              onOpenChange={setShowCreateDialog}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 me-2" />
                  Create API key
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create an API key</DialogTitle>
                  <DialogDescription>
                    Give your API key a descriptive name to help you
                    remember its purpose.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="keyName">Name</Label>
                    <Input
                      id="keyName"
                      placeholder="e.g., Production Server"
                      value={newApiKeyName}
                      onChange={(e) => setNewApiKeyName(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateDialog(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleCreateApiKey}>
                    Create key
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {(
            <DataTable searchable={false} toolbar={false}
              label="API keys"
              state={loadingApiKeys ? "loading" : "ready"}
              emptyTitle="No API keys yet. Create one to use TeXeR from your own scripts."
              framed={false}
              className="rounded-[var(--radius-card)] border border-line"
              rows={apiKeys}
              rowId={(key) => String(key.id)}
              defaultSort={{ column: "created", direction: "desc" }}
              columns={[
                {
                  id: "name",
                  header: "Name",
                  value: (key) => key.name,
                  cell: (key) =>
                    editingKeyId === key.id ? (
                      <div className="flex items-center gap-2">
                        <Input value={editingKeyName} onChange={(e) => setEditingKeyName(e.target.value)} className="max-w-xs" aria-label="Key name" />
                        <Button onClick={handleUpdateApiKeyName}>Save</Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setEditingKeyId(null);
                            setEditingKeyName("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Key className="size-4 text-muted-foreground" />
                        <span className="font-medium">{key.name}</span>
                      </div>
                    ),
                },
                { id: "key", header: "Key", value: (key) => key.keyPrefix, cell: (key) => <code className="rounded-[var(--radius-inset)] bg-surface px-2 py-1 font-mono type-small">{key.keyPrefix}…</code> },
                { id: "lastUsed", header: "Last used", firstDirection: "desc", value: (key) => asTime(key.lastUsedAt), cell: (key) => <RelativeTime value={key.lastUsedAt} fallback="Never" className="text-muted-foreground" /> },
                { id: "created", header: "Created", firstDirection: "desc", value: (key) => asTime(key.createdAt), cell: (key) => <RelativeTime value={key.createdAt} className="text-muted-foreground" /> },
                {
                  id: "actions",
                  header: "Actions",
                  hideHeader: true,
                  sortable: false,
                  align: "end",
                  cell: (key) => (
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Rename ${key.name}`}
                        onClick={() => {
                          setEditingKeyId(key.id);
                          setEditingKeyName(key.name);
                        }}
                      >
                        <Edit className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Delete ${key.name}`} onClick={() => setDeletingKeyId(key.id)}>
                        <Trash className="size-4 text-danger" />
                      </Button>
                    </div>
                  ),
                },
              ] satisfies DataTableColumn<any>[]}
            />
          )}
        </CardContent>
      </Card>

      {/* AI tools, connected over MCP */}
      <ConnectedApps />

      {/* API Key Display Dialog */}
      <Dialog open={showApiKeyDialog} onOpenChange={setShowApiKeyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>API Key Created</DialogTitle>
            <DialogDescription>
              Save this API key now. You won&apos;t be able to see it again!
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2 p-3 bg-surface rounded-md">
              <code className="flex-1 text-sm break-all">
                {createdApiKey}
              </code>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label="Copy the API key"
                onClick={() =>
                  createdApiKey && copyToClipboard(createdApiKey)
                }
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Make sure to copy your API key now. For security reasons, it
              won&apos;t be shown again.
            </p>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setShowApiKeyDialog(false);
                setCreatedApiKey(null);
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete API Key Confirmation */}
      <AlertDialog
        open={deletingKeyId !== null}
        onOpenChange={(open) => !open && setDeletingKeyId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              API key and any integrations using it will stop working
              immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deletingKeyId && handleDeleteApiKey(deletingKeyId)
              }
              className="bg-danger text-on-danger hover:bg-danger/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

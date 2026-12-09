"use client";

import { useState, type ReactNode } from "react";
import { toast } from "@/lib/toast";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DataTable, type DataTableColumn } from "@razzui/ui/data-display/DataTable";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RelativeTime } from "@razzui/ui/data-display/RelativeTime";
import { Plus } from "@/components/icons";
import { adminAPI, type CompilerClientRow } from "@/lib/api/admin";
import { useAdminMe } from "./AdminShell";
import { count, ms } from "./format";
import { Pill } from "./parts";

type Dialog = { kind: "issue" } | { kind: "edit"; client: CompilerClientRow } | { kind: "rotate"; client: CompilerClientRow } | { kind: "revoke"; client: CompilerClientRow } | { kind: "key"; name: string; key: string; rotated: boolean };

const NAME = /^[a-z0-9_-]{1,32}$/;
const RESERVED = new Set(["texer", "anonymous", "unrecognized", "api"]);

/**
 * Other projects allowed to use the compiler, each with its own key and limit. Issuing a key shows it once (the API keeps only its hash), rotating gives a new one and stops the old within seconds, and revoking stops the client while keeping its history. Only the root administrator can do any of the three; everyone can see the list and how each client uses the compiler.
 */
export function CompilerClients({ clients, days, onChanged }: { clients: CompilerClientRow[]; days: number; onChanged: () => void | Promise<void> }) {
  const me = useAdminMe();
  const root = !!me?.root;
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [limit, setLimit] = useState("60");
  const [note, setNote] = useState("");

  const open = (next: Dialog) => {
    if (next.kind === "issue") {
      setName("");
      setLimit("60");
      setNote("");
    } else if (next.kind === "edit") {
      setLimit(String(next.client.rateLimit));
      setNote(next.client.note ?? "");
    }
    setDialog(next);
  };

  async function run<T>(task: () => Promise<T>, then: (result: T) => void) {
    setBusy(true);
    try {
      const result = await task();
      then(result);
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not do this. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const limitNumber = Number(limit);
  const limitOk = Number.isInteger(limitNumber) && limitNumber >= 1 && limitNumber <= 10000;
  const nameProblem = !name ? null : !NAME.test(name) ? "Lowercase letters, digits, - and _, up to 32 characters." : RESERVED.has(name) ? "The compiler uses this name itself." : clients.some((c) => c.name === name && !c.revokedAt) ? "A client has this name already." : null;

  const columns: DataTableColumn<CompilerClientRow>[] = [
    {
      id: "name",
      header: "Client",
      value: (c) => c.name,
      cell: (c) => (
        <span className="flex flex-col py-1.5 leading-tight">
          <span className="flex items-center gap-2 font-medium">
            {c.name}
            {c.revokedAt ? <Pill tone="bad">Revoked</Pill> : <Pill tone="good">Live</Pill>}
          </span>
          {c.note && <span className="type-small text-muted-foreground">{c.note}</span>}
        </span>
      ),
    },
    { id: "key", header: "Key", value: (c) => c.keyPrefix, cell: (c) => <code className="font-mono type-small text-muted-foreground">{c.keyPrefix}…</code> },
    { id: "limit", header: "Limit", align: "end", firstDirection: "desc", value: (c) => c.rateLimit, cell: (c) => `${count(c.rateLimit)}/min` },
    { id: "day", header: "Last 24 hours", align: "end", firstDirection: "desc", value: (c) => c.compiles24h, cell: (c) => count(c.compiles24h) },
    { id: "range", header: `${days} days`, align: "end", firstDirection: "desc", value: (c) => c.compilesRange, cell: (c) => count(c.compilesRange) },
    { id: "avg", header: "Average", align: "end", firstDirection: "desc", value: (c) => c.avgMs ?? -1, cell: (c) => (c.avgMs ? ms(c.avgMs) : <span className="text-muted-foreground">None</span>) },
    { id: "used", header: "Last used", firstDirection: "desc", value: (c) => (c.lastUsedAt ? new Date(c.lastUsedAt) : null), cell: (c) => <RelativeTime value={c.lastUsedAt} fallback="Never" className="text-muted-foreground" /> },
    { id: "issued", header: "Key issued", firstDirection: "desc", value: (c) => new Date(c.rotatedAt ?? c.createdAt), cell: (c) => <RelativeTime value={c.rotatedAt ?? c.createdAt} className="text-muted-foreground" /> },
    {
      id: "actions",
      header: "",
      align: "end",
      cell: (c) =>
        root && !c.revokedAt ? (
          <span className="flex justify-end gap-1.5">
            <Button size="sm" variant="ghost" onClick={() => open({ kind: "edit", client: c })}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => open({ kind: "rotate", client: c })}>
              Rotate key
            </Button>
            <Button size="sm" variant="ghost" className="text-danger hover:text-danger" onClick={() => open({ kind: "revoke", client: c })}>
              Revoke
            </Button>
          </span>
        ) : null,
    },
  ];

  return (
    <section aria-labelledby="compiler-clients" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="compiler-clients" className="text-lg font-semibold">
            Clients
          </h2>
          <p className="mt-1 type-base text-muted-foreground">Other projects that compile with their own key and limit. {root ? "A key is shown once, when it is issued." : "Only the root administrator can issue, rotate, or revoke keys."}</p>
        </div>
        {root && (
          <Button onClick={() => open({ kind: "issue" })}>
            <Plus aria-hidden />
            Issue a key
          </Button>
        )}
      </div>
      <DataTable searchable={false} label="Compiler clients" columns={columns} rows={clients} rowId={(c) => String(c.id)} emptyTitle="No client has a key yet. TeXeR's own compiles need none." />

      <AlertDialog open={dialog !== null} onOpenChange={(next) => !next && !busy && setDialog(null)}>
        <AlertDialogContent>
          {dialog?.kind === "issue" && (
            <Form
              title="Issue a compiler key"
              confirm="Issue key"
              busy={busy}
              disabled={!name || !!nameProblem || !limitOk}
              onCancel={() => setDialog(null)}
              onConfirm={() => run(() => adminAPI.createCompilerClient({ name, rateLimit: limitNumber, note: note.trim() || undefined }), (r) => setDialog({ kind: "key", name: r.client.name, key: r.key, rotated: false }))}
              description="The project sends the key in the X-Compiler-Key header. It works within seconds, with no restart."
            >
              <Field id="client-name" label="Name" hint={nameProblem ?? "As it appears in logs and here: lowercase letters, digits, - and _."} error={!!nameProblem}>
                <Input id="client-name" value={name} onChange={(e) => setName(e.target.value.toLowerCase())} placeholder="axya" autoFocus autoComplete="off" />
              </Field>
              <Field id="client-limit" label="Compiles a minute" hint={limitOk ? "From 1 to 10,000." : "A whole number from 1 to 10,000."} error={!limitOk}>
                <Input id="client-limit" type="number" min={1} max={10000} value={limit} onChange={(e) => setLimit(e.target.value)} />
              </Field>
              <Field id="client-note" label="Note" hint="Optional: who it is for, where it runs.">
                <Input id="client-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
              </Field>
            </Form>
          )}
          {dialog?.kind === "edit" && (
            <Form
              title={`Edit ${dialog.client.name}`}
              confirm="Save"
              busy={busy}
              disabled={!limitOk}
              onCancel={() => setDialog(null)}
              onConfirm={() =>
                run(() => adminAPI.updateCompilerClient(dialog.client.id, { rateLimit: limitNumber, note: note.trim() || null }), () => {
                  toast.success(`${dialog.client.name} is saved.`);
                  setDialog(null);
                })
              }
              description="A new limit applies within seconds. The key does not change."
            >
              <Field id="edit-limit" label="Compiles a minute" hint={limitOk ? "From 1 to 10,000." : "A whole number from 1 to 10,000."} error={!limitOk}>
                <Input id="edit-limit" type="number" min={1} max={10000} value={limit} onChange={(e) => setLimit(e.target.value)} autoFocus />
              </Field>
              <Field id="edit-note" label="Note">
                <Input id="edit-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
              </Field>
            </Form>
          )}
          {dialog?.kind === "rotate" && (
            <Form
              title={`Rotate ${dialog.client.name}'s key?`}
              confirm="Rotate key"
              busy={busy}
              onCancel={() => setDialog(null)}
              onConfirm={() => run(() => adminAPI.rotateCompilerClient(dialog.client.id), (r) => setDialog({ kind: "key", name: r.client.name, key: r.key, rotated: true }))}
              description={`A new key is issued and shown once. The current one (${dialog.client.keyPrefix}…) stops working within seconds, so give the project its new key right away.`}
            />
          )}
          {dialog?.kind === "revoke" && (
            <Form
              title={`Revoke ${dialog.client.name}?`}
              confirm="Revoke"
              danger
              busy={busy}
              onCancel={() => setDialog(null)}
              onConfirm={() =>
                run(() => adminAPI.revokeCompilerClient(dialog.client.id), () => {
                  toast.success(`${dialog.client.name}'s key is revoked.`);
                  setDialog(null);
                })
              }
              description="Its key stops working within seconds: its compiles become anonymous and get the anonymous limit. Its history stays, and the name can be issued a new key later."
            />
          )}
          {dialog?.kind === "key" && (
            <div className="flex flex-col gap-5">
              <AlertDialogHeader>
                <AlertDialogTitle>{dialog.rotated ? `${dialog.name}'s new key` : `${dialog.name}'s key`}</AlertDialogTitle>
                <AlertDialogDescription className="type-base">Copy it now: it is not stored and cannot be shown again. The project sends it in the X-Compiler-Key header.</AlertDialogDescription>
              </AlertDialogHeader>
              <div className="field flex items-center gap-2 py-1.5 ps-3 pe-1.5">
                <code className="min-w-0 flex-1 truncate font-mono type-small">{dialog.key}</code>
                <CopyButton text={dialog.key} label="Copy key" />
              </div>
              <AlertDialogFooter>
                <Button onClick={() => setDialog(null)}>Done</Button>
              </AlertDialogFooter>
            </div>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function Field({ id, label, hint, error = false, children }: { id: string; label: string; hint?: string; error?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className={error ? "type-small text-danger" : "type-small text-muted-foreground"}>{hint}</p>}
    </div>
  );
}

function Form({ title, description, children, confirm, danger = false, disabled = false, busy, onConfirm, onCancel }: { title: string; description: string; children?: ReactNode; confirm: string; danger?: boolean; disabled?: boolean; busy: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled && !busy) onConfirm();
      }}
    >
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription className="type-base">{description}</AlertDialogDescription>
      </AlertDialogHeader>
      {children}
      <AlertDialogFooter>
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant={danger ? "destructive" : "default"} disabled={disabled || busy}>
          {busy ? "Working" : confirm}
        </Button>
      </AlertDialogFooter>
    </form>
  );
}

"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import { LoaderCircle, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEvent } from "@/service/event.service";

export default function CreateEventDialog({ onCreated }: { onCreated: () => void }) {
  const nameId = useId();
  const submitting = useRef(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    if (submitting.current) return;
    setOpen(nextOpen);
    if (nextOpen) {
      setName("");
      setError("");
      setCreated(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const eventName = name.trim();
    if (!eventName || submitting.current) return;

    submitting.current = true;
    setIsSubmitting(true);
    setError("");

    try {
      await createEvent(eventName);
    } catch {
      setError("Unable to create the event. Please try again.");
      return;
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }

    setOpen(false);
    setCreated(true);
    onCreated();
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {created && <p role="status" className="text-sm text-muted-foreground">Event created successfully.</p>}
      <Dialog.Root open={open} onOpenChange={handleOpenChange}>
        <Dialog.Trigger asChild>
          <Button className="bg-brand-purple text-white shadow-sm hover:bg-brand-purple/90">
            <Plus aria-hidden="true" />
            Create event
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xl focus:outline-none">
            <Dialog.Title className="pr-8 text-xl font-semibold tracking-tight">Create event</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-muted-foreground">
              Enter a name for your new event.
            </Dialog.Description>
            <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="mt-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor={nameId}>Event name</Label>
                <Input
                  id={nameId}
                  name="eventName"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. BSSC Gathering"
                  required
                  disabled={isSubmitting}
                  className="h-10"
                />
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <div className="flex justify-end gap-3 pt-1">
                <Dialog.Close asChild>
                  <Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button>
                </Dialog.Close>
                <Button type="submit" disabled={!name.trim() || isSubmitting} className="bg-brand-purple text-white hover:bg-brand-purple/90">
                  {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
                  {isSubmitting ? "Creating..." : "Create event"}
                </Button>
              </div>
            </form>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close" disabled={isSubmitting} className="absolute top-4 right-4">
                <X aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

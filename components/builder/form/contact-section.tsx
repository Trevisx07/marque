"use client";

import { X } from "lucide-react";
import { useResumeStore } from "@/lib/store/resume";
import { isEmailish, isUrlish } from "@/lib/resume/derive";
import { FormSection, AddItemButton } from "./form-section";
import { TextField, inputClass } from "./field";

export function ContactSection() {
  const contact = useResumeStore((s) => s.data.contact);
  const setContact = useResumeStore((s) => s.setContact);
  const addLink = useResumeStore((s) => s.addLink);
  const updateLink = useResumeStore((s) => s.updateLink);
  const removeLink = useResumeStore((s) => s.removeLink);

  const emailError =
    contact.email.trim() && !isEmailish(contact.email)
      ? "Doesn't look like an email"
      : undefined;

  return (
    <FormSection title="Contact" id="contact">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Full name"
          value={contact.fullName}
          onChange={(fullName) => setContact({ fullName })}
          placeholder="Priya Sharma"
          className="col-span-2"
        />
        <TextField
          label="Title"
          value={contact.title}
          onChange={(title) => setContact({ title })}
          placeholder="Senior Product Designer"
          className="col-span-2"
        />
        <TextField
          label="Email"
          type="email"
          value={contact.email}
          onChange={(email) => setContact({ email })}
          placeholder="priya.sharma@example.com"
          error={emailError}
        />
        <TextField
          label="Phone"
          type="tel"
          value={contact.phone}
          onChange={(phone) => setContact({ phone })}
          placeholder="+91 98450 12345"
        />
        <TextField
          label="Location"
          value={contact.location}
          onChange={(location) => setContact({ location })}
          placeholder="Bengaluru, Karnataka"
          className="col-span-2"
        />
      </div>

      {/* Links */}
      <div className="mt-5 space-y-3">
        {contact.links.map((link) => {
          const urlError =
            link.url.trim() && !isUrlish(link.url)
              ? "Doesn't look like a URL"
              : undefined;
          return (
            <div key={link.id} className="flex items-start gap-2">
              <div className="w-28 shrink-0">
                <input
                  value={link.label}
                  onChange={(e) => updateLink(link.id, { label: e.target.value })}
                  placeholder="Portfolio"
                  aria-label="Link label"
                  spellCheck={false}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0 flex-1">
                <input
                  value={link.url}
                  onChange={(e) => updateLink(link.id, { url: e.target.value })}
                  placeholder="priyasharma.design"
                  aria-label="Link URL"
                  spellCheck={false}
                  className={inputClass}
                />
                {urlError && (
                  <p className="mt-1.5 font-mono tracking-wide text-danger">
                    {urlError}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Remove link"
                onClick={() => removeLink(link.id)}
                className="mt-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          );
        })}
        <AddItemButton label="Add link" onClick={addLink} />
      </div>
    </FormSection>
  );
}

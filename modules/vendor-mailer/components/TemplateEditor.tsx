'use client';

import { useState } from 'react';
import { Save, RotateCcw, Eye, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import type { EmailTemplate } from '@/modules/vendor-mailer/types/booking';

type Props = {
  templates: EmailTemplate[];
  onUpdate: (template: EmailTemplate) => void;
  onReset: () => void;
};

export function TemplateEditor({ templates, onUpdate, onReset }: Props) {
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? '');
  const [editSubject, setEditSubject] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editing, setEditing] = useState(false);

  const selected = templates.find((t) => t.id === selectedId);

  function startEdit() {
    if (!selected) return;
    setEditSubject(selected.subject);
    setEditBody(selected.body);
    setEditing(true);
  }

  function saveEdit() {
    if (!selected) return;
    onUpdate({ ...selected, subject: editSubject, body: editBody });
    setEditing(false);
    toast.success('Template saved');
  }

  function cancelEdit() {
    setEditing(false);
  }

  // Preview: replace placeholders with sample data
  function preview(text: string): string {
    return text
      .replace(/\{\{partnerName\}\}/g, 'Blue Dart')
      .replace(/\{\{docketCount\}\}/g, '5')
      .replace(/\{\{docketList\}\}/g, '1. Docket No: 1002154\n   Partner AWB: 58173590230\n   Route: Pune → Patna\n   EDD: 2026-11-14\n   Delay: 48h\n\n2. Docket No: 1002155\n   Partner AWB: 58173590231\n   Route: Mumbai → Delhi\n   EDD: 2026-11-13\n   Delay: 72h')
      .replace(/\{\{docketTable\}\}/g, '| # | Docket No | AWB | Route | EDD | Delay | Status |\n|---|---|---|---|---|---|---|\n| 1 | 1002154 | 58173590230 | Pune→Patna | 2026-11-14 | 48h | In Transit |')
      .replace(/\{\{date\}\}/g, new Date().toLocaleDateString('en-IN'))
      .replace(/\{\{delayBucket\}\}/g, '48h Delay')
      .replace(/\{\{docketStatus\}\}/g, 'In Transit');
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Template selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-0">
          <label htmlFor="template-select" className="text-xs font-medium text-muted-foreground">Select Template</label>
          <select
            id="template-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setEditing(false);
            }}
            className="mt-1 w-full rounded-md border bg-card px-3 py-2 text-sm"
          >
            <optgroup label="By Docket Status">
              {templates.filter((t) => t.groupBy === 'docketStatus').map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </optgroup>
            <optgroup label="By Delay Bucket">
              {templates.filter((t) => t.groupBy === 'delayBucket').map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </optgroup>
          </select>
        </div>
        <div className="flex items-center gap-2 pt-5">
          {!editing ? (
            <Button variant="outline" size="sm" onClick={startEdit} className="gap-1.5">
              <Edit3 className="size-3.5" /> Edit
            </Button>
          ) : (
            <>
              <Button variant="default" size="sm" onClick={saveEdit} className="gap-1.5">
                <Save className="size-3.5" /> Save
              </Button>
              <Button variant="ghost" size="sm" onClick={cancelEdit}>
                Cancel
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onReset();
              setEditing(false);
              toast.success('Templates reset to defaults');
            }}
            className="gap-1.5 text-muted-foreground"
          >
            <RotateCcw className="size-3.5" /> Reset All
          </Button>
        </div>
      </div>

      {/* Placeholders help */}
      <div className="rounded-md border border-dashed border-border/60 bg-muted/30 px-3 py-2">
        <p className="text-xs font-medium text-muted-foreground mb-1">Available placeholders:</p>
        <div className="flex flex-wrap gap-1.5">
          {['{{partnerName}}', '{{docketCount}}', '{{docketList}}', '{{docketTable}}', '{{date}}', '{{delayBucket}}', '{{docketStatus}}'].map((p) => (
            <code key={p} className="rounded bg-muted px-1.5 py-0.5 text-xs">{p}</code>
          ))}
        </div>
      </div>

      {selected && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Editor / Source */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Edit3 className="size-4" /> {editing ? 'Editing' : 'Source'}
            </h3>
            <div>
              <label htmlFor="template-subject" className="text-xs text-muted-foreground">Subject</label>
              {editing ? (
                <Input
                  id="template-subject"
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="mt-1"
                />
              ) : (
                <p className="mt-1 rounded-md border bg-muted/30 px-3 py-2 text-sm">{selected.subject}</p>
              )}
            </div>
            <div className="flex-1">
              <label htmlFor="template-body" className="text-xs text-muted-foreground">Body</label>
              {editing ? (
                <textarea
                  id="template-body"
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  rows={14}
                  className="mt-1 w-full rounded-md border bg-card px-3 py-2 text-sm font-mono leading-relaxed resize-y"
                />
              ) : (
                <pre className="mt-1 max-h-80 overflow-y-auto rounded-md border bg-muted/30 px-3 py-2 text-sm whitespace-pre-wrap leading-relaxed">
                  {selected.body}
                </pre>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Eye className="size-4" /> Preview
            </h3>
            <div>
              <label className="text-xs text-muted-foreground">Subject</label>
              <p className="mt-1 rounded-md border bg-primary/5 px-3 py-2 text-sm font-medium">
                {preview(editing ? editSubject : selected.subject)}
              </p>
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted-foreground">Body</label>
              <pre className="mt-1 max-h-80 overflow-y-auto rounded-md border bg-primary/5 px-3 py-2 text-sm whitespace-pre-wrap leading-relaxed">
                {preview(editing ? editBody : selected.body)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


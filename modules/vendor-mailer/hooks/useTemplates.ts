'use client';

import { useState, useCallback } from 'react';
import type { EmailTemplate } from '@/modules/vendor-mailer/types/booking';
import { loadTemplates, updateTemplate, resetTemplatesToDefaults } from '@/modules/vendor-mailer/lib/emailTemplates';

export function useTemplates() {
  const [templates, setTemplates] = useState<EmailTemplate[]>(() => loadTemplates());

  const update = useCallback((updated: EmailTemplate) => {
    setTemplates((prev) => updateTemplate(prev, updated));
  }, []);

  const reset = useCallback(() => {
    setTemplates(resetTemplatesToDefaults());
  }, []);

  return { templates, update, reset };
}


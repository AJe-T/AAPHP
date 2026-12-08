'use client';

import { useState, useCallback } from 'react';
import type { Booking } from '@/modules/vendor-mailer/types/booking';
import { processQuery, type ChatMessage } from '@/modules/vendor-mailer/lib/chatEngine';

let msgId = 0;
function nextId() {
  return `msg-${++msgId}-${Date.now()}`;
}

export function useChat(bookings: Booking[]) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hi! I can answer questions about your booking data. Try asking:\n\n- "How many dockets are delayed by 72+ hours?"\n- "Which partner has the most delays?"\n- "Show me all Gati dockets"\n- "What\'s the delay bucket summary?"',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');

  const send = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      const userMsg: ChatMessage = {
        id: nextId(),
        role: 'user',
        content: text.trim(),
        timestamp: new Date().toISOString(),
      };

      const result = processQuery(text, bookings);

      let responseContent = result.text;
      if (result.data && result.data.length > 0) {
        const table = result.data
          .slice(0, 15)
          .map(
            (b, i) =>
              `${i + 1}. **${b.bookingId}** | ${b.partnerName || '-'} | ${b.fromCity || '-'} → ${b.toCity || '-'} | ${b.docketStatus || '-'} | ${b.delayBucket || '-'}`,
          )
          .join('\n');
        responseContent += `\n\n${table}`;
        if (result.data.length > 15) {
          responseContent += `\n\n_...and ${result.data.length - 15} more_`;
        }
      }

      const assistantMsg: ChatMessage = {
        id: nextId(),
        role: 'assistant',
        content: responseContent,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setInput('');
    },
    [bookings],
  );

  return { messages, input, setInput, send };
}


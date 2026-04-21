'use client';

import { useEffect, useCallback, useRef, useState } from 'react';

interface UseScannerOptions {
  onScan: (barcode: string) => void;
  minLength?: number;
  maxDelay?: number; // Max delay between keystrokes (ms)
  enabled?: boolean;
}

/**
 * Hook to detect barcode scanner input via keyboard events.
 *
 * Barcode scanners simulate rapid keystrokes followed by Enter.
 * This hook differentiates scanner input from normal typing by
 * measuring the speed of input.
 */
export function useScanner({
  onScan,
  minLength = 4,
  maxDelay = 50,
  enabled = true,
}: UseScannerOptions) {
  const bufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [lastScanned, setLastScanned] = useState<string | null>(null);

  const resetBuffer = useCallback(() => {
    bufferRef.current = '';
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Skip if focused on an input, textarea, or contenteditable
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      // Allow scanner to work even in certain input fields
      // but skip if it's a password field or non-barcode input
      if (isInput) {
        const inputEl = target as HTMLInputElement;
        if (inputEl.type === 'password' || inputEl.dataset.noScan === 'true') {
          return;
        }
      }

      const now = Date.now();
      const timeSinceLastKey = now - lastKeyTimeRef.current;
      lastKeyTimeRef.current = now;

      // If too much time passed, reset buffer
      if (timeSinceLastKey > maxDelay && bufferRef.current.length > 0) {
        resetBuffer();
      }

      if (event.key === 'Enter') {
        // Check if buffer has enough characters for a valid barcode
        if (bufferRef.current.length >= minLength) {
          const barcode = bufferRef.current.trim();
          setLastScanned(barcode);
          onScan(barcode);

          // Prevent the Enter from submitting forms
          event.preventDefault();
          event.stopPropagation();
        }
        resetBuffer();
        return;
      }

      // Only accept printable characters
      if (event.key.length === 1) {
        bufferRef.current += event.key;

        // Clear buffer after a timeout (no Enter received)
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(resetBuffer, 200);
      }
    },
    [enabled, maxDelay, minLength, onScan, resetBuffer]
  );

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [handleKeyDown, enabled]);

  return { lastScanned };
}

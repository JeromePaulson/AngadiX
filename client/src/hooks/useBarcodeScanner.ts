import { useEffect, useRef, useCallback } from 'react';

/**
 * Hook to listen for POS hardware barcode scanners.
 * Scanners act like keyboards that type very fast and send an 'Enter' key at the end.
 * @param onScan Callback triggered when a valid barcode is scanned
 * @param isListening Boolean controlling whether the hook is active (e.g., disable when a modal is open)
 */
export function useBarcodeScanner(onScan: (barcode: string) => void, isListening: boolean = true) {
  const barcodeBuffer = useRef<string>('');
  const lastKeyTime = useRef<number>(0);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isListening) return;

    // Ignore if user is explicitly typing into an input field
    if (
      e.target instanceof HTMLInputElement || 
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    const currentTime = new Date().getTime();
    const timeDelta = currentTime - lastKeyTime.current;

    // Typical keystroke from a scanner happens extremely fast (< 30ms between characters)
    // If the gap is larger than 100ms, we assume it's human typing and reset the buffer.
    if (timeDelta > 100) {
      barcodeBuffer.current = '';
    }

    // Capture the Enter key as the submission event
    if (e.key === 'Enter') {
      if (barcodeBuffer.current.length > 2) {
        onScan(barcodeBuffer.current);
        e.preventDefault(); // Prevent accidental form submissions
      }
      barcodeBuffer.current = '';
    } 
    // Only capture readable characters
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      barcodeBuffer.current += e.key;
    }

    lastKeyTime.current = currentTime;
  }, [isListening, onScan]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

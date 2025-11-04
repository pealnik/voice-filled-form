import React, {useEffect, useRef, useState, useCallback} from 'react';
import {Mic, MicOff} from 'lucide-react'
import {Button} from '@/components/ui/button'

type Props = {
  onTranscript?: (text: string) => void;
  onEntry?: (entry: { text: string; time: string }) => void;
  lang?: string;
};

type Entry = { text: string; time: string }

export default function VoiceInput({ onTranscript, onEntry, lang = 'en-US' }: Props) {
  const [listening, setListening] = useState(false);
  const [finalEntries, setFinalEntries] = useState<Entry[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const listeningRef = useRef(listening);
  // buffer for the current listening session (collect final fragments)
  const sessionBufferRef = useRef<string>('');
  // flag to indicate the stop was requested by user (not an automatic onend)
  const stopRequestedRef = useRef(false);
  // guard to ensure we finalize exactly once per session
  const finalizedRef = useRef(false);
  // keep a ref copy of finalEntries so closures see the latest
  const finalEntriesRef = useRef<Entry[]>([]);
  // remember last finalized full text to avoid duplicates across races
  const lastFinalTextRef = useRef<string>('');
  // fallback timer ref for stopListening finalization
  const fallbackTimerRef = useRef<number | null>(null);
  // debounce timer for auto-finalizing after a short silence
  const finalizeDebounceRef = useRef<number | null>(null);
  // track the speech engine's last seen full final transcript so we can compute the delta
  const engineTranscriptRef = useRef<string>('');

  // Keep ref in sync so callbacks can read latest listening state
  useEffect(() => {
    listeningRef.current = listening;
  }, [listening]);

  // keep finalEntriesRef up to date whenever state changes
  useEffect(() => {
    finalEntriesRef.current = finalEntries;
  }, [finalEntries]);

  // helper to finalize the current session buffer exactly once
  const finalizeSession = useCallback(() => {
     if (finalizedRef.current) return;
     finalizedRef.current = true;

     const text = sessionBufferRef.current.trim();
     if (!text) {
       // nothing to finalize; reset buffers
       sessionBufferRef.current = '';
       setInterimTranscript('');
       return;
     }

     // Avoid adding duplicate identical final text (race/fallback protection)
     if (lastFinalTextRef.current && lastFinalTextRef.current === text) {
       sessionBufferRef.current = '';
       setInterimTranscript('');
       return;
     }

     // store as last finalized
     lastFinalTextRef.current = text;

     const time = new Date().toLocaleTimeString();
     const entry = { text, time };

     // update state and ref
     setFinalEntries((prev) => {
       const next = [...prev, entry];
       finalEntriesRef.current = next;
       return next;
     });

     // callbacks
    try { onEntry?.(entry); } catch { /* ignore callback errors */ }

     // build combined plain-text output from current final entries
     const out = [...finalEntriesRef.current.map(e => e.text), text].join(' ').trim();
     if (out) {
      try { onTranscript?.(out); } catch { /* ignore */ }
     }

     // clear session buffer and interim
     sessionBufferRef.current = '';
     setInterimTranscript('');
  }, [onEntry, onTranscript]);

  useEffect(() => {
    // Typed constructor shape for SpeechRecognition on window
    const win = window as unknown as {
      SpeechRecognition?: { new(): SpeechRecognition; prototype: SpeechRecognition };
      webkitSpeechRecognition?: { new(): SpeechRecognition; prototype: SpeechRecognition };
    };

    const SpeechRecognitionCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      console.warn('Speech recognition not supported in this browser.');
      recognitionRef.current = null;
      return;
    }

    const rec = new SpeechRecognitionCtor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onresult = (evt: SpeechRecognitionEvent) => {
      // Process only new results (evt.resultIndex) to avoid re-processing older results
      let interim = '';
      const newFinalParts: string[] = [];

      for (let i = evt.resultIndex; i < evt.results.length; i++) {
        const res = evt.results[i] as SpeechRecognitionResult;
        const transcriptPiece = res[0]?.transcript || '';
        if (res.isFinal) {
          newFinalParts.push(transcriptPiece);
        } else {
          interim += transcriptPiece;
        }
      }

      const newFinal = newFinalParts.join(' ').trim();

      // Append any new final parts to the session buffer (we finalize later)
      if (newFinal) {
        sessionBufferRef.current = (sessionBufferRef.current + ' ' + newFinal).trim();

        // Reset and start debounce finalizer: if no new final arrives within 700ms, finalize session
        if (finalizeDebounceRef.current) { clearTimeout(finalizeDebounceRef.current); }
        finalizeDebounceRef.current = window.setTimeout(() => {
          finalizeSession();
          finalizeDebounceRef.current = null;
        }, 700);
      }

      setInterimTranscript(interim.trim());
    };

    rec.onend = () => {
      // If stop was requested by user, finalize the session buffer as a single entry;
      // otherwise this was an automatic end (speech engine restart), so restart if still listening.
      if (stopRequestedRef.current) {
        // clear fallback timer and debounce if we had them
        if (fallbackTimerRef.current) { clearTimeout(fallbackTimerRef.current); fallbackTimerRef.current = null; }
        if (finalizeDebounceRef.current) { clearTimeout(finalizeDebounceRef.current); finalizeDebounceRef.current = null; }
         // finalize (will be guarded by finalizedRef)
         finalizeSession();
         stopRequestedRef.current = false;
         // reset finalizedRef and clear engine transcript for future sessions after small delay to avoid races
         setTimeout(() => { finalizedRef.current = false; engineTranscriptRef.current = ''; }, 50);
         return;
       }

       // Automatic onend: if user still expects listening, restart
       if (listeningRef.current) {
         try { rec.start(); } catch { /* ignore start errors */ }
       }
     };

     rec.onerror = (e: Event) => {
       console.error('Speech recognition error', e);
       setListening(false);
     };

     recognitionRef.current = rec;
     return () => {
       try { recognitionRef.current?.stop(); } catch { /* ignore */ }
       recognitionRef.current = null;
     };
   }, [lang, finalizeSession]);

   const startListening = () => {
     if (!recognitionRef.current) {
       alert('Speech recognition not available in this browser.');
       return;
     }
     // Start a fresh session buffer for this listening session
     sessionBufferRef.current = '';
     stopRequestedRef.current = false;
     finalizedRef.current = false;
     lastFinalTextRef.current = '';
     engineTranscriptRef.current = '';
     if (fallbackTimerRef.current) { clearTimeout(fallbackTimerRef.current); fallbackTimerRef.current = null; }
     if (finalizeDebounceRef.current) { clearTimeout(finalizeDebounceRef.current); finalizeDebounceRef.current = null; }
     setInterimTranscript('');
     try {
       recognitionRef.current.start();
       setListening(true);
     } catch {
       console.warn('Could not start recognition');
     }
   };

   const stopListening = () => {
     if (!recognitionRef.current) return;
     // mark that the stop was requested so onend finalizes the session
     stopRequestedRef.current = true;
     try { recognitionRef.current.stop(); } catch { /* ignore */ }
     // Mark listening false — onend will handle finalizing the session buffer
     setListening(false);

    // Clear debounce and schedule fallback finalizer (if onend doesn't occur)
    if (finalizeDebounceRef.current) { clearTimeout(finalizeDebounceRef.current); finalizeDebounceRef.current = null; }
    if (fallbackTimerRef.current) { clearTimeout(fallbackTimerRef.current); }
    // finalize once after 800ms if onend didn't run
    fallbackTimerRef.current = window.setTimeout(() => {
      if (!finalizedRef.current) finalizeSession();
      stopRequestedRef.current = false;
      finalizedRef.current = false;
      fallbackTimerRef.current = null;
    }, 800);
   };

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <button
          type={"button"}
          aria-label={listening ? 'Stop listening' : 'Start listening'}
          onClick={() => (listening ? stopListening() : startListening())}
          style={{
            width: 64,
            height: 64,
            borderRadius: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: listening ? '0 8px 24px rgba(244, 67, 54, 0.18)' : '0 8px 24px rgba(0,0,0,0.08)',
            background: listening ? 'linear-gradient(180deg,#ff6b6b,#ff3b30)' : 'linear-gradient(180deg,#4caf50,#2e7d32)',
            border: 'none',
            cursor: 'pointer',
            transition: 'transform 160ms ease, box-shadow 160ms ease',
          }}
        >
          {listening ? <MicOff color="white" size={22} /> : <Mic color="white" size={22} />}
        </button>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 13, color: listening ? '#ff3b30' : '#333', fontWeight: 600 }}>
            {listening ? 'Listening…' : 'Tap the mic and speak'}
          </div>
          {interimTranscript && listening && (
            <div style={{ fontSize: 12, color: '#666', marginTop: 6, opacity: 0.95 }}>
              … {interimTranscript}
            </div>
          )}
        </div>

        <div style={{ marginLeft: 'auto' }}>
          <Button variant="ghost" type={"button"} size="sm" onClick={() => { setFinalEntries([]); setInterimTranscript(''); sessionBufferRef.current = ''; stopRequestedRef.current = false; finalizedRef.current = false; }}>
            Clear
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {finalEntries.length === 0 && (
          <div style={{ color: '#666', fontSize: 13 }}>No voice entries yet — speak to add items.</div>
        )}

        {finalEntries.map((e, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.03)', boxShadow: '0 1px 0 rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 15, color: '#111', lineHeight: 1.3 }}>{e.text}</div>
            <div style={{ marginLeft: 12, fontSize: 12, color: '#777', minWidth: 72, textAlign: 'right' }}>{e.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

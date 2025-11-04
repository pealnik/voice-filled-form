import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  onTranscript?: (text: string) => void;
  lang?: string;
};

type Entry = { text: string; time: string }

export default function VoiceInput({ onTranscript, lang = 'en-US' }: Props) {
  const [listening, setListening] = useState(false);
  const [finalEntries, setFinalEntries] = useState<Entry[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const listeningRef = useRef(listening);

  // Keep ref in sync so callbacks can read latest listening state
  useEffect(() => {
    listeningRef.current = listening;
  }, [listening]);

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
      let interim = '';
      let finalsToAppend = '';

      for (let i = evt.resultIndex; i < evt.results.length; i++) {
        const res = evt.results[i] as SpeechRecognitionResult;
        const transcriptPiece = res[0]?.transcript || '';
        if (res.isFinal) {
          // commit final piece
          finalsToAppend += transcriptPiece + ' ';
        } else {
          // collect interim
          interim += transcriptPiece;
        }
      }

      if (finalsToAppend) {
        const text = finalsToAppend.trim();
        const time = new Date().toLocaleTimeString();
        setFinalEntries((prev) => [...prev, { text, time }]);
      }

      setInterimTranscript(interim.trim());
    };

    rec.onend = () => {
      // auto-restart when user is still in "listening" mode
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
  }, [lang]);

  const startListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not available in this browser.');
      return;
    }
    // do NOT clear previous entries — append a new entry each time the user speaks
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
    try { recognitionRef.current.stop(); } catch { /* ignore */ }
    setListening(false);
    // send only the finalized transcript (plain text without timestamps)
    const out = finalEntries.map(e => e.text).join(' ').trim();
    if (out) onTranscript?.(out);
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
          <Button variant="ghost" type={"button"} size="sm" onClick={() => { setFinalEntries([]); setInterimTranscript(''); }}>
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

import React, { useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  onTranscript?: (text: string) => void;
  onEntry?: (entry: { text: string; time: string }) => void;
  onDataExtracted?: (data: Record<string, string>) => void;
};

type Entry = { text: string; time: string }

export default function VoiceInput({ onTranscript, onEntry, onDataExtracted }: Props) {
  const [recording, setRecording] = useState(false);
  const [finalEntries, setFinalEntries] = useState<Entry[]>([]);
  const [processing, setProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);


  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAudio(audioBlob);

        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Transcription failed');
      }

      const data = await response.json();
      const text = data.text.trim();

      if (text) {
        const time = new Date().toLocaleTimeString();
        const entry = { text, time };

        setFinalEntries((prev) => [...prev, entry]);

        if (onEntry) {
          try { onEntry(entry); } catch { /* ignore */ }
        }

        if (onTranscript) {
          try { onTranscript(text); } catch { /* ignore */ }
        }

        // Extract data from transcribed text
        try {
          const extractResponse = await fetch('/api/extract-data', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text }),
          });

          if (extractResponse.ok) {
            const extractData = await extractResponse.json();
            if (extractData.success && extractData.data && onDataExtracted) {
              onDataExtracted(extractData.data);
            }
          }
        } catch (extractError) {
          console.error('Error extracting data:', extractError);
          // Don't fail the whole process if extraction fails
        }
      }
    } catch (error) {
      console.error('Error transcribing audio:', error);
      alert('Failed to transcribe audio. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const clearEntries = () => {
    setFinalEntries([]);
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <button
          type={"button"}
          aria-label={recording ? 'Pause recording' : 'Start recording'}
          onClick={() => (recording ? stopRecording() : startRecording())}
          disabled={processing}
          style={{
            width: 64,
            height: 64,
            borderRadius: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: recording ? '0 8px 24px rgba(244, 67, 54, 0.18)' : '0 8px 24px rgba(0,0,0,0.08)',
            background: processing ? 'linear-gradient(180deg,#9e9e9e,#757575)' : recording ? 'linear-gradient(180deg,#ff6b6b,#ff3b30)' : 'linear-gradient(180deg,#4caf50,#2e7d32)',
            border: 'none',
            cursor: processing ? 'not-allowed' : 'pointer',
            transition: 'transform 160ms ease, box-shadow 160ms ease',
            opacity: processing ? 0.7 : 1,
          }}
        >
          {recording ? <Pause color="white" size={22} /> : <Play color="white" size={22} />}
        </button>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 13, color: recording ? '#ff3b30' : processing ? '#ff9800' : '#333', fontWeight: 600 }}>
            {processing ? 'Processing...' : recording ? 'Recording… Click to pause & process' : 'Click to start recording'}
          </div>
        </div>

        <div style={{ marginLeft: 'auto' }}>
          <Button variant="ghost" type={"button"} size="sm" onClick={clearEntries} disabled={processing || recording}>
            Clear
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {finalEntries.length === 0 && (
          <div style={{ color: '#666', fontSize: 13 }}>No voice entries yet — click play to start recording.</div>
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

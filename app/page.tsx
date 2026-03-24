'use client';

import { useState, useRef, useCallback } from 'react';

interface EmotionData {
  label: string;
  score: number;
  secondary: string;
  secondaryScore: number;
  tone: string;
  intensity: string;
}

interface AnalysisResult {
  topic: string;
  keywords: string[];
  summary: string;
  emotion: EmotionData;
}

const EMOTION_COLORS: Record<string, string> = {
  радост: '#e8a020',
  тъга: '#4a7fb5',
  гняв: '#c8441a',
  страх: '#6b4fa0',
  изненада: '#20a878',
  отвращение: '#7a8c3a',
  неутрален: '#7a7468',
  вдъхновение: '#1a6ec8',
  тревожност: '#b87020',
  носталгия: '#a05060',
};

const TONE_LABEL: Record<string, string> = {
  'позитивен': '↑ Позитивен',
  'неутрален': '→ Неутрален',
  'негативен': '↓ Негативен',
};

export default function Home() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name);
    if (file.type === 'text/plain') {
      const t = await file.text();
      setText(t);
    } else if (file.type === 'application/pdf') {
      // PDF as base64 — send to a parse endpoint or just read as text
      const reader = new FileReader();
      reader.onload = () => {
        // For simplicity, tell user we only read .txt directly in browser
        setText(`[PDF файл: ${file.name}]\n\nЗа да анализирате PDF файл, моля копирайте текста ръчно в текстовото поле.`);
      };
      reader.readAsText(file);
    } else {
      const t = await file.text();
      setText(t);
    }
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Грешка при анализа');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setText('');
    setResult(null);
    setError('');
    setFileName('');
  };

  const emotionColor = result ? (EMOTION_COLORS[result.emotion.label] || '#7a7468') : '#7a7468';
  const primaryPct = result ? Math.round(result.emotion.score * 100) : 0;
  const secondaryPct = result ? Math.round(result.emotion.secondaryScore * 100) : 0;

  return (
    <main style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1.5px solid var(--border)',
        padding: '20px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--paper)',
      }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px', margin: 0, color: 'var(--ink)' }}>
            ТЕКСТОВ АНАЛИЗАТОР
          </h1>
          <p style={{ fontSize: 11, color: 'var(--muted)', margin: '2px 0 0', letterSpacing: '0.05em' }}>
            AI-базиран анализ на тема · ключови думи · резюме · емоции
          </p>
        </div>
        <div style={{
          fontSize: 10,
          color: 'var(--muted)',
          border: '1px solid var(--border)',
          padding: '4px 10px',
          borderRadius: 4,
          fontFamily: 'DM Mono, monospace',
          letterSpacing: '0.08em',
        }}>
          Claude AI
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px', display: 'grid', gap: 24 }}>

        {/* Input section */}
        {!result && (
          <div className="fade-up">
            {/* Dropzone */}
            <div
              className={`drop-zone${dragOver ? ' drag-over' : ''}`}
              style={{ borderRadius: 8, padding: '20px', marginBottom: 16, textAlign: 'center' }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileRef.current?.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.pdf,.md"
                style={{ display: 'none' }}
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              <div style={{ fontSize: 28, marginBottom: 8 }}>⊕</div>
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
                {fileName ? `✓ ${fileName}` : 'Провлачете файл тук или кликнете за зареждане (.txt, .pdf)'}
              </p>
            </div>

            {/* Text area */}
            <div className="noise-card" style={{ borderRadius: 8, overflow: 'hidden' }}>
              <div style={{
                padding: '10px 16px',
                borderBottom: '1px solid var(--border)',
                fontSize: 11,
                color: 'var(--muted)',
                letterSpacing: '0.08em',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <span>ВЪВЕДЕТЕ ТЕКСТ</span>
                <span>{text.length} знака · {text.split(/\s+/).filter(Boolean).length} думи</span>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Поставете текст тук или заредете файл отгоре..."
                style={{
                  width: '100%',
                  minHeight: 280,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  padding: '16px',
                  fontSize: 14,
                  lineHeight: 1.7,
                  fontFamily: 'DM Mono, monospace',
                  color: 'var(--ink)',
                  resize: 'vertical',
                }}
              />
            </div>

            {/* Button */}
            <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
              <button
                onClick={analyze}
                disabled={loading || text.trim().length < 10}
                style={{
                  background: text.trim().length >= 10 ? 'var(--accent)' : 'var(--border)',
                  color: text.trim().length >= 10 ? '#fff' : 'var(--muted)',
                  border: 'none',
                  borderRadius: 6,
                  padding: '12px 28px',
                  fontSize: 13,
                  fontFamily: 'Syne, sans-serif',
                  fontWeight: 700,
                  cursor: text.trim().length >= 10 ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  letterSpacing: '0.05em',
                  transition: 'all 0.2s',
                }}
              >
                {loading ? <><span className="loading-spinner" style={{ width: 16, height: 16 }} /> Анализиране...</> : '→ АНАЛИЗИРАЙ'}
              </button>
              {text && (
                <button onClick={reset} style={{
                  background: 'transparent',
                  border: '1.5px solid var(--border)',
                  borderRadius: 6,
                  padding: '12px 20px',
                  fontSize: 12,
                  fontFamily: 'DM Mono, monospace',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                }}>
                  Изчисти
                </button>
              )}
            </div>

            {error && (
              <div style={{
                marginTop: 12,
                padding: '12px 16px',
                background: 'rgba(200,68,26,0.08)',
                border: '1px solid rgba(200,68,26,0.3)',
                borderRadius: 6,
                color: 'var(--accent)',
                fontSize: 13,
              }}>
                ⚠ {error}
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {result && (
          <div style={{ display: 'grid', gap: 20 }}>
            {/* Back button */}
            <div className="fade-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button onClick={reset} style={{
                background: 'transparent',
                border: '1.5px solid var(--border)',
                borderRadius: 6,
                padding: '8px 16px',
                fontSize: 12,
                fontFamily: 'DM Mono, monospace',
                color: 'var(--muted)',
                cursor: 'pointer',
              }}>
                ← Нов анализ
              </button>
              <span style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.08em' }}>
                {text.split(/\s+/).filter(Boolean).length} думи анализирани
              </span>
            </div>

            {/* Top row: Topic + Keywords */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

              {/* Topic */}
              <div className="noise-card fade-up delay-1" style={{ borderRadius: 8, padding: '24px' }}>
                <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.12em', marginBottom: 12, fontFamily: 'DM Mono' }}>
                  ТЕМА
                </div>
                <div style={{
                  width: 32,
                  height: 3,
                  background: 'var(--accent)',
                  borderRadius: 2,
                  marginBottom: 16,
                }} />
                <p style={{ fontSize: 16, fontFamily: 'Syne', fontWeight: 600, lineHeight: 1.5, margin: 0, color: 'var(--ink)' }}>
                  {result.topic}
                </p>
              </div>

              {/* Keywords */}
              <div className="noise-card fade-up delay-2" style={{ borderRadius: 8, padding: '24px' }}>
                <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.12em', marginBottom: 12, fontFamily: 'DM Mono' }}>
                  КЛЮЧОВИ ДУМИ
                </div>
                <div style={{
                  width: 32,
                  height: 3,
                  background: 'var(--accent2)',
                  borderRadius: 2,
                  marginBottom: 16,
                }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {result.keywords.map((kw, i) => (
                    <span key={i} className="keyword-pill">{kw}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="noise-card fade-up delay-3" style={{ borderRadius: 8, padding: '24px' }}>
              <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.12em', marginBottom: 12, fontFamily: 'DM Mono' }}>
                РЕЗЮМЕ
              </div>
              <div style={{ width: 32, height: 3, background: '#20a878', borderRadius: 2, marginBottom: 16 }} />
              <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0, color: 'var(--ink)', fontFamily: 'DM Mono' }}>
                {result.summary}
              </p>
            </div>

            {/* Emotion */}
            <div className="noise-card fade-up delay-4" style={{ borderRadius: 8, padding: '24px' }}>
              <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.12em', marginBottom: 12, fontFamily: 'DM Mono' }}>
                ЕМОЦИОНАЛНА НАТОВАРЕНОСТ
              </div>
              <div style={{ width: 32, height: 3, background: emotionColor, borderRadius: 2, marginBottom: 24 }} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
                {/* Primary */}
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8, letterSpacing: '0.06em' }}>
                    ОСНОВНА ЕМОЦИЯ
                  </div>
                  <div style={{
                    fontSize: 24,
                    fontFamily: 'Syne',
                    fontWeight: 800,
                    color: emotionColor,
                    textTransform: 'capitalize',
                    marginBottom: 8,
                  }}>
                    {result.emotion.label}
                  </div>
                  <div style={{ background: 'var(--border)', height: 6, borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      width: `${primaryPct}%`,
                      height: '100%',
                      background: emotionColor,
                      borderRadius: 3,
                      transition: 'width 1s ease',
                    }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{primaryPct}%</div>
                </div>

                {/* Secondary */}
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8, letterSpacing: '0.06em' }}>
                    ВТОРОСТЕПЕННА
                  </div>
                  <div style={{
                    fontSize: 20,
                    fontFamily: 'Syne',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    textTransform: 'capitalize',
                    marginBottom: 8,
                  }}>
                    {result.emotion.secondary}
                  </div>
                  <div style={{ background: 'var(--border)', height: 6, borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      width: `${secondaryPct}%`,
                      height: '100%',
                      background: 'var(--muted)',
                      borderRadius: 3,
                      transition: 'width 1s ease',
                    }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{secondaryPct}%</div>
                </div>

                {/* Tone + Intensity */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.06em' }}>ТОН</div>
                    <div style={{
                      fontSize: 14,
                      fontFamily: 'Syne',
                      fontWeight: 600,
                      color: result.emotion.tone === 'позитивен' ? '#20a878' : result.emotion.tone === 'негативен' ? 'var(--accent)' : 'var(--ink)',
                    }}>
                      {TONE_LABEL[result.emotion.tone] || result.emotion.tone}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.06em' }}>ИНТЕНЗИВНОСТ</div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {['ниска', 'средна', 'висока'].map((lvl, i) => {
                        const active = ['ниска', 'средна', 'висока'].indexOf(result.emotion.intensity) >= i;
                        return (
                          <div key={i} style={{
                            flex: 1,
                            height: 8,
                            borderRadius: 2,
                            background: active ? emotionColor : 'var(--border)',
                            transition: 'background 0.3s',
                          }} />
                        );
                      })}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'capitalize' }}>
                      {result.emotion.intensity}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

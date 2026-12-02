import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import { loadFont as loadLocalFont } from '@remotion/fonts';

const fontFamily = 'GeistLocal';
['300', '400', '500', '600'].forEach((w) => {
  loadLocalFont({ family: fontFamily, url: staticFile(`fonts/geist-sans-latin-${w}-normal.woff2`), weight: w });
});

import TIMINGS from './timings.json';

export const FPS = 30;
// Falas medidas no áudio (segundos)
const LINES = [
  { s: 0, d: 5.956, t: 'Quantas propostas a sua empresa mandou esse mês… que o cliente visualizou e nunca respondeu?' },
  { s: 5.956, d: 9.953, t: 'Não é falta de cliente. É vazamento. E não é só com você: 75% das empresas brasileiras não bateram a meta de vendas em 2025.' },
  { s: 15.909, d: 5.642, t: 'O dinheiro escapa por quatro furos. E quase ninguém enxerga os quatro ao mesmo tempo.' },
  { s: 21.551, d: 7.471, t: 'Furo um: demora. O cliente pede orçamento, alguém responde amanhã… e amanhã ele já fechou com outro.' },
  { s: 29.022, d: 6.034, t: 'Furo dois: ninguém cobra retorno. A proposta vai, e o time espera o cliente voltar.' },
  { s: 35.056, d: 8.594, t: 'Furo três: tudo passa pelo dono. Desconto, proposta, a venda grande. O comercial cresce no ritmo da sua agenda.' },
  { s: 43.651, d: 9.796, t: 'Furo quatro: ninguém sabe o número. Mais da metade das empresas não usa CRM, e seis em cada dez não medem a conversão do próprio funil.' },
  { s: 53.447, d: 11.546, t: 'Aí, quando a meta aperta, a resposta é sempre a mesma: mais anúncio, mais lead, mais pressão no time. É água em balde furado. E não é culpa do vendedor. É falta de sistema.' },
  { s: 64.993, d: 9.796, t: 'Faz a conta: se entram 100 orçamentos por mês e você fecha 10, fechar 13 já é 30% a mais de faturamento. Sem um real a mais em marketing.' },
  { s: 74.789, d: 13.714, t: 'Furo se fecha com sistema: processo e roteiro claros, time treinado em venda consultiva, CRM com indicador, e automação fazendo o que gente esquece: responder na hora, cobrar retorno, qualificar e agendar.' },
  { s: 88.503, d: 10.0, t: 'Eu sou Pedro Ernesto. Já gerei mais de R$ 30 milhões em receita para os meus clientes, e passei por todas as cadeiras do comercial: de SDR a Head Comercial.' },
  { s: 98.503, d: 11.0, t: 'Se você é dono, diretor ou head comercial e quer fechar esses furos na sua empresa, agende um diagnóstico. Em 45 minutos eu te mostro o que atacar primeiro, contratando ou não.' },
];
// Tempos reais vêm de timings.json (gerado por tools/montar-audio.py)
(TIMINGS as { s: number; d: number }[]).forEach((t, i) => { if (LINES[i]) { LINES[i].s = t.s; LINES[i].d = t.d; } });
const OUTRO = 3;
export const TOTAL = Math.ceil((LINES[11].s + LINES[11].d + OUTRO) * FPS);
const f = (sec: number) => Math.round(sec * FPS);

// Paleta do site
const C = {
  bg: '#02040a', text: '#f2f5fa', muted: '#8b98ad', dim: '#5c6a80',
  blue: '#2f6df6', blue2: '#5b9bff', ice: '#d9e6f8', line: 'rgba(150,185,235,0.16)',
  leak: '#ff6b6b', ok: '#5b9bff',
};

/* ---------- utilitários ---------- */
const useScale = () => {
  const { width, height } = useVideoConfig();
  return Math.min(width, height) / 1080;
};
const useWide = () => {
  const { width, height } = useVideoConfig();
  return width / height > 1.2;
};
const ease = Easing.bezier(0.2, 0.7, 0.2, 1);
const appear = (frame: number, start: number, dur = 18) =>
  interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
const pop = (frame: number, fps: number, start: number, damping = 14) =>
  spring({ frame: frame - start, fps, config: { damping, mass: 0.7 } });

const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode; glow?: boolean }> = ({ style, children, glow }) => {
  const k = useScale();
  return (
    <div style={{
      background: 'linear-gradient(170deg, rgba(255,255,255,0.07), rgba(255,255,255,0.015))',
      border: `${1.5 * k}px solid ${C.line}`, borderRadius: 26 * k, padding: 28 * k,
      boxShadow: glow ? `0 ${30 * k}px ${80 * k}px -${30 * k}px rgba(47,109,246,0.6)` : `0 ${30 * k}px ${60 * k}px -${30 * k}px rgba(0,0,0,0.8)`,
      backdropFilter: 'blur(10px)', ...style,
    }}>{children}</div>
  );
};

const Tag: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.blue2 }) => {
  const k = useScale();
  return <div style={{ fontSize: 20 * k, letterSpacing: 4 * k, textTransform: 'uppercase', color, fontWeight: 500 }}>{children}</div>;
};

const Source: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const frame = useCurrentFrame(); const k = useScale();
  return <div style={{ position: 'absolute', left: 0, right: 0, bottom: 300 * k, textAlign: 'center', fontSize: 18 * k, color: C.dim, opacity: appear(frame, at) }}>{children}</div>;
};

const Count: React.FC<{ to: number; start: number; dur?: number; prefix?: string; suffix?: string }> = ({ to, start, dur = 40, prefix = '', suffix = '' }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + dur], [0, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return <>{prefix}{Math.round(v)}{suffix}</>;
};

/* ---------- fundo, marca e progresso ---------- */
const Background: React.FC = () => {
  const frame = useCurrentFrame(); const { width, height } = useVideoConfig();
  const x = 50 + Math.sin(frame / 160) * 12, y = 38 + Math.cos(frame / 200) * 8;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(55% 45% at ${x}% ${y}%, rgba(47,109,246,0.22), transparent 70%)` }} />
      <AbsoluteFill style={{
        backgroundImage: `radial-gradient(rgba(150,185,235,0.10) 1px, transparent 1px)`,
        backgroundSize: `${Math.min(width, height) / 30}px ${Math.min(width, height) / 30}px`,
        maskImage: 'radial-gradient(70% 60% at 50% 40%, #000, transparent)', WebkitMaskImage: 'radial-gradient(70% 60% at 50% 40%, #000, transparent)',
      }} />
    </AbsoluteFill>
  );
};

const Chrome: React.FC = () => {
  const frame = useCurrentFrame(); const k = useScale();
  const p = frame / TOTAL;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 5 * k, background: 'rgba(255,255,255,0.06)' }}>
        <div style={{ width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.blue}, ${C.blue2})` }} />
      </div>
    </>
  );
};

/* ---------- legenda queimada com destaque da palavra ---------- */
const KEY = /^(vazamento|75%|quatro|furos|demora|retorno|dono|número|CRM|sistema|13|30%|automação|R\$|3|milhões|45|diagnóstico|15|30)/i;
const Captions: React.FC = () => {
  const frame = useCurrentFrame(); const k = useScale(); const wide = useWide();
  const t = frame / FPS;
  const line = LINES.find((l) => t >= l.s && t < l.s + l.d);
  if (!line) return null;
  const words = line.t.split(' ');
  // agrupa em blocos de até 6 palavras
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += 6) chunks.push(words.slice(i, i + 6));
  const totalChars = line.t.length;
  const prog = (t - line.s) / line.d;
  let acc = 0, ci = 0, wordIdx = 0;
  const charPos = prog * totalChars;
  for (let i = 0; i < chunks.length; i++) {
    const len = chunks[i].join(' ').length + 1;
    if (charPos < acc + len) { ci = i; break; }
    acc += len; ci = i;
  }
  let inner = charPos - acc;
  for (let j = 0; j < chunks[ci].length; j++) { inner -= chunks[ci][j].length + 1; if (inner < 0) { wordIdx = j; break; } wordIdx = j; }
  return (
    <div style={{ position: 'absolute', left: 60 * k, right: 60 * k, bottom: wide ? 70 * k : 110 * k, display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: 900 * k, textAlign: 'center', fontSize: 44 * k, lineHeight: 1.25, fontWeight: 500, letterSpacing: -0.5 * k }}>
        {chunks[ci].map((w, j) => (
          <span key={j} style={{
            color: j === wordIdx ? '#fff' : j < wordIdx ? 'rgba(242,245,250,0.92)' : 'rgba(242,245,250,0.45)',
            background: j === wordIdx && KEY.test(w) ? C.blue : 'transparent',
            borderRadius: 8 * k, padding: `0 ${4 * k}px`, margin: `0 -${2 * k}px`,
          }}>{w} </span>
        ))}
      </div>
    </div>
  );
};

/* Área do palco (acima da legenda) */
const Stage: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => {
  const frame = useCurrentFrame(); const k = useScale();
  const inP = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const outP = interpolate(frame, [dur - 9, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const drift = interpolate(frame, [0, dur], [1, 1.045]);
  const scale = (1.08 - 0.08 * inP) * drift * (1 + 0.12 * outP);
  const blur = (1 - inP) * 14 + outP * 18;
  return (
    <AbsoluteFill style={{ opacity: inP * (1 - outP), transform: `scale(${scale})`, filter: `blur(${blur}px)`, alignItems: 'center', justifyContent: 'center', paddingBottom: 230 * k, paddingTop: 80 * k }}>
      {children}
    </AbsoluteFill>
  );
};

/* Luz que varre a tela a cada corte */
const Sweep: React.FC = () => {
  const frame = useCurrentFrame(); const { width } = useVideoConfig();
  const x = interpolate(frame, [0, 16], [-0.6, 1.4], { extrapolateRight: 'clamp', easing: ease });
  const o = interpolate(frame, [0, 4, 16], [0, 0.55, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ pointerEvents: 'none', opacity: o, background: `linear-gradient(100deg, transparent ${x * 100 - 25}%, rgba(91,155,255,0.45) ${x * 100}%, transparent ${x * 100 + 25}%)`, mixBlendMode: 'screen' }} />;
};

/* Número da cena grande e apagado no fundo */
const SceneIndex: React.FC<{ n: number; dur: number }> = ({ n, dur }) => {
  const frame = useCurrentFrame(); const k = useScale();
  const y = interpolate(frame, [0, dur], [40 * k, -40 * k]);
  const o = interpolate(frame, [0, 10, dur - 8, dur], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ alignItems: 'flex-end', justifyContent: 'flex-start', padding: 40 * k, opacity: o * 0.07 }}>
    <div style={{ fontSize: 340 * k, fontWeight: 600, letterSpacing: -20 * k, lineHeight: 1, transform: `translateY(${y}px)`, background: 'linear-gradient(180deg,#5b9bff,transparent)', WebkitBackgroundClip: 'text', color: 'transparent' }}>{String(n).padStart(2, '0')}</div>
  </AbsoluteFill>;
};

const Headline: React.FC<{ text: string; at?: number; size?: number; color?: string; strike?: number }> = ({ text, at = 0, size = 92, color = C.text, strike }) => {
  const frame = useCurrentFrame(); const k = useScale();
  const words = text.split(' ');
  return (
    <div style={{ fontSize: size * k, fontWeight: 400, letterSpacing: -0.04 * size * k, lineHeight: 1.02, color, textAlign: 'center', position: 'relative' }}>
      {words.map((w, i) => {
        const a = appear(frame, at + i * 4, 16);
        return <span key={i} style={{ display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 30 * k}px)`, filter: `blur(${(1 - a) * 8}px)`, marginRight: 0.25 * size * k }}>{w}</span>;
      })}
      {strike !== undefined && (
        <div style={{ position: 'absolute', left: 0, top: '52%', height: 8 * k, background: C.leak, width: `${appear(frame, strike, 14) * 100}%`, borderRadius: 4 * k }} />
      )}
    </div>
  );
};

/* ---------- Cenas ---------- */
const S0Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const days = frame < 50 ? 3 : frame < 110 ? 7 : 15;
  const tick = pop(frame, fps, 30);
  return (
    <Stage dur={dur}>
      <Headline text="Visualizou. E sumiu." size={104} />
      <div style={{ height: 60 * k }} />
      <Card style={{ width: 640 * k, padding: 22 * k, transform: `scale(${0.9 + 0.1 * pop(frame, fps, 6)})` }} glow>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 * k }}>
          <div style={{ width: 70 * k, height: 84 * k, borderRadius: 12 * k, background: 'linear-gradient(160deg,#2f6df6,#163a8a)', display: 'grid', placeItems: 'center', fontSize: 20 * k, fontWeight: 600 }}>PDF</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 28 * k, fontWeight: 500 }}>Proposta_comercial_v3.pdf</div>
            <div style={{ fontSize: 20 * k, color: C.muted, marginTop: 4 * k }}>Enviada · 2,4 MB</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10 * k, marginTop: 14 * k, fontSize: 20 * k, color: C.muted }}>
          10:42 <span style={{ color: tick > 0.5 ? C.blue2 : C.dim, fontWeight: 600, transform: `scale(${0.8 + 0.2 * tick})` }}>✓✓</span>
          <span style={{ opacity: tick }}>Visualizado</span>
        </div>
      </Card>
      <div style={{ marginTop: 40 * k, display: 'flex', gap: 14 * k, alignItems: 'center', fontSize: 28 * k, color: C.muted }}>
        <div style={{ width: 14 * k, height: 14 * k, borderRadius: '50%', background: C.leak, opacity: 0.6 + 0.4 * Math.sin(frame / 5) }} />
        Sem resposta há <b style={{ color: C.text, fontWeight: 500, minWidth: 110 * k }}>{days} dias</b>
      </div>
    </Stage>
  );
};

const S1Leak: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const phase2 = f(4.2);
  const r = 150 * k, circ = 2 * Math.PI * r;
  const fill = interpolate(frame, [phase2 + 10, phase2 + 70], [0, 0.75], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <Stage dur={dur}>
      {frame < phase2 ? (
        <>
          <div style={{ opacity: interpolate(frame, [phase2 - 30, phase2 - 10], [1, 0.35], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
            <Headline text="Falta de cliente?" size={92} color={C.muted} strike={f(1.0)} />
          </div>
          <div style={{ height: 40 * k }} />
          <div style={{ transform: `scale(${pop(frame, fps, f(1.5))})` }}>
            <Headline text="Vazamento." size={140} color={C.blue2} at={f(1.5)} />
          </div>
        </>
      ) : (
        <>
          <Tag>Meta de vendas 2025</Tag>
          <div style={{ position: 'relative', width: r * 2 + 40 * k, height: r * 2 + 40 * k, marginTop: 30 * k }}>
            <svg width="100%" height="100%" viewBox={`0 0 ${r * 2 + 40 * k} ${r * 2 + 40 * k}`} style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={r + 20 * k} cy={r + 20 * k} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={26 * k} />
              <circle cx={r + 20 * k} cy={r + 20 * k} r={r} fill="none" stroke="url(#g)" strokeWidth={26 * k} strokeLinecap="round" strokeDasharray={`${circ * fill} ${circ}`} />
              <defs><linearGradient id="g"><stop offset="0" stopColor={C.blue} /><stop offset="1" stopColor={C.blue2} /></linearGradient></defs>
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: 120 * k, fontWeight: 300, letterSpacing: -6 * k, lineHeight: 1 }}><Count to={75} start={phase2 + 10} dur={60} suffix="%" /></div>
                <div style={{ fontSize: 22 * k, color: C.muted, marginTop: 8 * k }}>não bateram a meta</div>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 18 * k, marginTop: 36 * k }}>
            {[0, 1, 2, 3].map((i) => {
              const on = i < 3 && frame > phase2 + 30 + i * 10;
              return <div key={i} style={{ width: 70 * k, height: 92 * k, borderRadius: 10 * k, border: `2px solid ${on ? C.leak : C.line}`, background: on ? 'rgba(255,107,107,0.12)' : 'rgba(255,255,255,0.03)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 * k, padding: 12 * k }}>
                {[0, 1, 2, 3, 4, 5].map((w) => <div key={w} style={{ background: on ? 'rgba(255,107,107,0.5)' : 'rgba(255,255,255,0.12)', borderRadius: 2 * k }} />)}
              </div>;
            })}
          </div>
          <Source at={phase2 + 30}>Fonte: Panoramas RD Station 2026 · 1.445 respondentes</Source>
        </>
      )}
    </Stage>
  );
};

/* Funil com 4 furos (reutilizado) */
const Funnel: React.FC<{ active?: number; closed?: number; size?: number; start?: number }> = ({ active = -1, closed = 0, size = 560, start = 0 }) => {
  const frame = useCurrentFrame(); const k = useScale();
  const w = size * k, h = size * 0.95 * k;
  const draw = appear(frame, start, 30);
  const holes = [
    { x: 0.30, y: 0.22 }, { x: 0.68, y: 0.38 }, { x: 0.40, y: 0.56 }, { x: 0.58, y: 0.74 },
  ];
  return (
    <svg width={w} height={h} viewBox="0 0 100 95">
      <defs>
        <linearGradient id="fun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f6df6" stopOpacity="0.55" /><stop offset="1" stopColor="#0c2452" stopOpacity="0.9" /></linearGradient>
      </defs>
      <path d="M5 5 H95 L60 55 V88 H40 V55 Z" fill="url(#fun)" stroke="#5b9bff" strokeWidth="0.6" strokeDasharray="400" strokeDashoffset={400 * (1 - draw)} opacity={draw} />
      {[15, 30, 45].map((y, i) => <line key={i} x1={5 + y * 0.7} x2={95 - y * 0.7} y1={5 + y} y2={5 + y} stroke="rgba(150,185,235,0.25)" strokeWidth="0.3" opacity={draw} />)}
      {holes.map((p, i) => {
        const isClosed = i < closed;
        const isActive = i === active;
        const pulse = isActive ? 1 + 0.25 * Math.sin(frame / 4) : 1;
        const appearH = appear(frame, start + 20 + i * 8, 12);
        const cx = 5 + p.x * 90, cy = 5 + p.y * 83;
        return (
          <g key={i} opacity={appearH}>
            {!isClosed && <circle cx={cx} cy={cy} r={3.2 * pulse} fill="none" stroke={C.leak} strokeOpacity={isActive ? 0.6 : 0.25} strokeWidth="0.5" />}
            <circle cx={cx} cy={cy} r={2.2} fill={isClosed ? C.ok : C.leak} />
            {!isClosed && [0, 1, 2].map((d) => {
              const yy = ((frame + d * 9 + i * 5) % 27) / 27;
              return <circle key={d} cx={cx + (p.x > 0.5 ? yy * 8 : -yy * 8)} cy={cy + yy * 10} r={0.7 * (1 - yy)} fill={C.leak} opacity={(1 - yy) * (isActive ? 1 : 0.5)} />;
            })}
            <text x={cx} y={cy + 0.9} fontSize="2.6" textAnchor="middle" fill="#fff" fontWeight="600">{isClosed ? '✓' : i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
};

const S2Holes: React.FC<{ dur: number }> = ({ dur }) => {
  const k = useScale();
  return (
    <Stage dur={dur}>
      <Headline text="4 furos no funil" size={84} />
      <div style={{ height: 30 * k }} />
      <Funnel start={6} size={600} />
    </Stage>
  );
};

const HoleTitle: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const s = pop(frame, fps, 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 * k, transform: `scale(${0.9 + 0.1 * s})`, opacity: s }}>
      <div style={{ width: 84 * k, height: 84 * k, borderRadius: '50%', border: `3px solid ${C.leak}`, display: 'grid', placeItems: 'center', fontSize: 42 * k, color: C.leak, fontWeight: 500 }}>{n}</div>
      <div style={{ fontSize: 78 * k, fontWeight: 400, letterSpacing: -3 * k }}>{title}</div>
    </div>
  );
};

const S3Demora: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const turn = interpolate(frame, [20, f(4.5)], [0, 24 * 360], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const label = frame < f(2.2) ? '09:00' : frame < f(4.5) ? '…' : 'amanhã';
  const reply = pop(frame, fps, f(5));
  return (
    <Stage dur={dur}>
      <HoleTitle n={1} title="Demora" />
      <div style={{ height: 50 * k }} />
      <div style={{ display: 'flex', gap: 50 * k, alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 260 * k, height: 260 * k, borderRadius: '50%', border: `3px solid ${C.line}`, background: 'radial-gradient(circle, rgba(47,109,246,0.25), transparent 70%)' }}>
          {[...Array(12)].map((_, i) => <div key={i} style={{ position: 'absolute', left: '50%', top: 10 * k, width: 3 * k, height: 14 * k, background: C.dim, transformOrigin: `50% ${120 * k}px`, transform: `translateX(-50%) rotate(${i * 30}deg)` }} />)}
          <div style={{ position: 'absolute', left: '50%', bottom: '50%', width: 6 * k, height: 70 * k, background: C.text, borderRadius: 3 * k, transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${turn / 12}deg)` }} />
          <div style={{ position: 'absolute', left: '50%', bottom: '50%', width: 4 * k, height: 105 * k, background: C.blue2, borderRadius: 2 * k, transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${turn}deg)` }} />
        </div>
        <div>
          <div style={{ fontSize: 22 * k, color: C.muted }}>Resposta ao orçamento</div>
          <div style={{ fontSize: 86 * k, fontWeight: 300, letterSpacing: -3 * k, color: label === 'amanhã' ? C.leak : C.text }}>{label}</div>
        </div>
      </div>
      <Card style={{ marginTop: 50 * k, padding: `${18 * k}px ${26 * k}px`, opacity: reply, transform: `translateY(${(1 - reply) * 30 * k}px)`, borderTopLeftRadius: 6 * k }}>
        <div style={{ fontSize: 30 * k }}>Já fechei com outro, obrigado.</div>
        <div style={{ fontSize: 18 * k, color: C.dim, textAlign: 'right', marginTop: 6 * k }}>cliente · 10:15</div>
      </Card>
    </Stage>
  );
};

const S4Followup: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const k = useScale();
  const items = ['Indústria Alfa · R$ 48 mil', 'Clínica Vita · R$ 22 mil', 'Logística Rota · R$ 65 mil', 'Studio Norte · R$ 18 mil'];
  return (
    <Stage dur={dur}>
      <HoleTitle n={2} title="Sem follow-up" />
      <div style={{ height: 44 * k }} />
      <div style={{ width: 760 * k, display: 'grid', gap: 14 * k }}>
        {items.map((it, i) => {
          const a = appear(frame, 10 + i * 6);
          const gray = appear(frame, f(2) + i * 14, 20);
          return (
            <Card key={i} style={{ padding: `${20 * k}px ${26 * k}px`, opacity: a * (1 - 0.55 * gray), transform: `translateX(${(1 - a) * 40 * k}px)` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 28 * k }}>
                <span style={{ filter: `grayscale(${gray})` }}>{it}</span>
                <span style={{ fontSize: 20 * k, padding: `${6 * k}px ${14 * k}px`, borderRadius: 99, border: `1.5px solid ${gray > 0.5 ? C.dim : C.blue2}`, color: gray > 0.5 ? C.dim : C.blue2 }}>
                  {gray > 0.5 ? `aguardando · ${12 + i * 3} dias` : 'enviada'}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </Stage>
  );
};

const S5Dono: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const blocks = ['Aprovar desconto', 'Revisar proposta', 'Reunião cliente', 'Fechar venda grande', 'Aprovar desconto', 'Ligar para cliente', 'Reunião time', 'Revisar contrato', 'Aprovar preço', 'Reunião cliente', 'Proposta urgente', 'Negociação'];
  return (
    <Stage dur={dur}>
      <HoleTitle n={3} title="Depende do dono" />
      <div style={{ height: 40 * k }} />
      <Card style={{ width: 820 * k, padding: 22 * k }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 * k, fontSize: 16 * k, color: C.dim, marginBottom: 10 * k }}>
          {['SEG', 'TER', 'QUA', 'QUI', 'SEX'].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 * k }}>
          {[...Array(20)].map((_, i) => {
            const b = blocks[i % blocks.length];
            const a = appear(frame, 14 + i * 4, 10);
            return <div key={i} style={{ height: 58 * k, borderRadius: 10 * k, padding: 8 * k, fontSize: 14 * k, lineHeight: 1.2, opacity: a, transform: `scale(${0.8 + 0.2 * a})`, background: i % 3 === 0 ? 'rgba(255,107,107,0.22)' : 'rgba(47,109,246,0.25)', borderLeft: `3px solid ${i % 3 === 0 ? C.leak : C.blue2}` }}>{b}</div>;
          })}
        </div>
      </Card>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 * k, marginTop: 36 * k, opacity: pop(frame, fps, f(4.5)) }}>
        <span style={{ fontSize: 80 * k, fontWeight: 300, letterSpacing: -4 * k, color: C.blue2 }}><Count to={98} start={f(4.5)} suffix="%" /></span>
        <span style={{ fontSize: 24 * k, color: C.muted, maxWidth: 440 * k }}>dos líderes de PME concentram decisões de ~5 áreas</span>
      </div>
      <Source at={f(4.5)}>Fonte: Pesquisa Cabeça de Dono · Itaú Empresas + Instituto Locomotiva, 2024</Source>
    </Stage>
  );
};

const S6Numero: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const reveal = f(3.2);
  const Stat: React.FC<{ v: number; label: string; at: number }> = ({ v, label, at }) => (
    <Card style={{ flex: 1, padding: 26 * k }} glow>
      <div style={{ fontSize: 18 * k, color: C.muted }}>{label}</div>
      <div style={{ fontSize: 96 * k, fontWeight: 300, letterSpacing: -4 * k, marginTop: 10 * k, color: frame > at ? C.text : C.dim }}>
        {frame > at ? <Count to={v} start={at} suffix="%" /> : '???'}
      </div>
      <div style={{ height: 8 * k, borderRadius: 8 * k, background: 'rgba(255,255,255,0.08)', marginTop: 12 * k, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${appear(frame, at, 40) * v}%`, background: `linear-gradient(90deg,${C.blue},${C.blue2})` }} />
      </div>
    </Card>
  );
  return (
    <Stage dur={dur}>
      <HoleTitle n={4} title="Sem número" />
      <div style={{ height: 44 * k }} />
      <div style={{ display: 'flex', gap: 18 * k, width: 820 * k }}>
        <Stat v={54} label="Operam sem CRM" at={reveal} />
        <Stat v={62} label="Não medem a conversão do funil" at={reveal + f(2.2)} />
      </div>
      <Card style={{ width: 820 * k, marginTop: 18 * k, padding: 22 * k, opacity: pop(frame, fps, 8) }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 * k, height: 120 * k }}>
          {[0.4, 0.55, 0.35, 0.7, 0.5, 0.62, 0.45, 0.8].map((h, i) => (
            <div key={i} style={{ flex: 1, height: `${h * 100 * appear(frame, 10 + i * 3)}%`, borderRadius: 6 * k, background: frame > reveal ? 'rgba(91,155,255,0.6)' : 'rgba(255,255,255,0.1)' }} />
          ))}
        </div>
      </Card>
      <Source at={reveal}>Fonte: Panoramas RD Station 2026</Source>
    </Stage>
  );
};

const S7Balde: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const fall = (i: number) => appear(frame, f(1.2) + i * f(1.1), 22);
  const level = 0.2 + 0.5 * Math.abs(Math.sin(frame / 28));
  const end = f(7.2);
  return (
    <Stage dur={dur}>
      {frame < end ? (
        <>
          <div style={{ display: 'flex', gap: 20 * k, height: 80 * k }}>
            {['+ anúncio', '+ lead', '+ pressão'].map((t, i) => (
              <div key={i} style={{ fontSize: 34 * k, padding: `${12 * k}px ${24 * k}px`, borderRadius: 99, border: `1.5px solid ${C.line}`, background: 'rgba(255,255,255,0.04)', opacity: fall(i), transform: `translateY(${fall(i) * 150 * k}px) scale(${1 - 0.4 * fall(i)})` }}>{t}</div>
            ))}
          </div>
          <svg width={420 * k} height={420 * k} viewBox="0 0 100 100" style={{ marginTop: 40 * k }}>
            <defs><clipPath id="bk"><path d="M15 20 L85 20 L75 90 L25 90 Z" /></clipPath></defs>
            <g clipPath="url(#bk)"><rect x="0" y={90 - level * 70} width="100" height="100" fill="rgba(47,109,246,0.55)" /></g>
            <path d="M15 20 L85 20 L75 90 L25 90 Z" fill="none" stroke="#9bb8e8" strokeWidth="1.5" />
            <path d="M15 20 Q50 0 85 20" fill="none" stroke="#9bb8e8" strokeWidth="1" />
            {[{ x: 30, y: 75 }, { x: 68, y: 60 }, { x: 52, y: 86 }].map((h, i) => (
              <g key={i}>
                <circle cx={h.x} cy={h.y} r="2" fill={C.leak} />
                {[0, 1, 2].map((d) => { const t = ((frame + d * 8 + i * 4) % 24) / 24; return <circle key={d} cx={h.x + (h.x < 50 ? -t * 10 : t * 10)} cy={h.y + t * 14} r={1.2 * (1 - t)} fill="#5b9bff" opacity={1 - t} />; })}
              </g>
            ))}
          </svg>
          <div style={{ fontSize: 40 * k, color: C.muted, marginTop: 20 * k }}>Água em balde furado.</div>
        </>
      ) : (
        <>
          <div style={{ opacity: 0.45 }}><Headline text="Não é o vendedor." size={88} at={end} /></div>
          <div style={{ height: 24 * k }} />
          <div style={{ transform: `scale(${pop(frame, fps, end + 20)})` }}>
            <Headline text="É o sistema." size={130} color={C.blue2} at={end + 20} />
          </div>
        </>
      )}
    </Stage>
  );
};

const S8Conta: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const grow = appear(frame, f(4.2), 30);
  const closed = Math.round(10 + 3 * grow);
  const Bar: React.FC<{ label: string; v: number; max: number; color: string; at: number }> = ({ label, v, max, color, at }) => (
    <div style={{ display: 'grid', gridTemplateColumns: `${240 * k}px 1fr ${90 * k}px`, alignItems: 'center', gap: 18 * k, fontSize: 26 * k }}>
      <span style={{ color: C.muted }}>{label}</span>
      <div style={{ height: 34 * k, borderRadius: 10 * k, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${(v / max) * 100 * appear(frame, at, 24)}%`, background: color, borderRadius: 10 * k }} />
      </div>
      <span style={{ fontWeight: 500, textAlign: 'right' }}>{v}</span>
    </div>
  );
  return (
    <Stage dur={dur}>
      <Tag>Faz a conta</Tag>
      <div style={{ height: 30 * k }} />
      <Card style={{ width: 860 * k, padding: 36 * k, display: 'grid', gap: 22 * k }} glow>
        <Bar label="Orçamentos / mês" v={100} max={100} color="rgba(150,185,235,0.35)" at={10} />
        <Bar label="Fechados hoje" v={10} max={100} color="rgba(150,185,235,0.6)" at={f(1.8)} />
        <Bar label="Fechados com sistema" v={closed} max={100} color={`linear-gradient(90deg,${C.blue},${C.blue2})`} at={f(4.2)} />
      </Card>
      <div style={{ marginTop: 40 * k, display: 'flex', alignItems: 'baseline', gap: 20 * k, transform: `scale(${pop(frame, fps, f(5.5), 10)})` }}>
        <span style={{ fontSize: 150 * k, fontWeight: 300, letterSpacing: -8 * k, color: C.blue2, lineHeight: 1 }}>+<Count to={30} start={f(5.5)} dur={30} suffix="%" /></span>
        <span style={{ fontSize: 28 * k, color: C.muted, maxWidth: 300 * k }}>de faturamento, sem gastar mais em marketing</span>
      </div>
      <Source at={f(5.5)}>Exemplo ilustrativo</Source>
    </Stage>
  );
};

const S9Sistema: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale(); const wide = useWide();
  const steps = ['Processo e roteiro', 'Time treinado', 'CRM com indicador', 'Automação comercial'];
  const closedCount = steps.filter((_, i) => frame > f(2.2) + i * f(2.2)).length;
  return (
    <Stage dur={dur}>
      <Tag>O sistema</Tag>
      <div style={{ height: 20 * k }} />
      <div style={{ display: 'flex', flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: 30 * k }}>
        <Funnel closed={closedCount} size={wide ? 480 : 420} />
        <div style={{ display: 'grid', gridTemplateColumns: wide ? '1fr' : '1fr 1fr', gap: 14 * k, width: wide ? 520 * k : 860 * k }}>
          {steps.map((s, i) => {
            const at = f(2.2) + i * f(2.2);
            const on = pop(frame, fps, at);
            return (
              <Card key={i} style={{ padding: `${20 * k}px ${24 * k}px`, opacity: 0.3 + 0.7 * on, borderColor: frame > at ? 'rgba(91,155,255,0.55)' : C.line }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k, fontSize: 28 * k }}>
                  <span style={{ width: 36 * k, height: 36 * k, borderRadius: '50%', display: 'grid', placeItems: 'center', background: frame > at ? C.blue : 'rgba(255,255,255,0.08)', fontSize: 20 * k, transform: `scale(${0.7 + 0.3 * on})` }}>{frame > at ? '✓' : i + 1}</span>
                  {s}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

const S10Pedro: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale(); const wide = useWide();
  const steps = ['SDR', 'Closer', 'Closer Sênior', 'Head Comercial'];
  const big = pop(frame, fps, f(2.2), 12);
  const zoom = interpolate(frame, [0, dur], [1.05, 1.15]);
  return (
    <Stage dur={dur}>
      <div style={{ display: 'flex', flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: 36 * k }}>
        <div style={{ width: (wide ? 380 : 320) * k, height: (wide ? 470 : 360) * k, borderRadius: 28 * k, overflow: 'hidden', position: 'relative', boxShadow: `0 0 0 1.5px ${C.line}, 0 40px 90px -40px rgba(47,109,246,0.7)`, opacity: appear(frame, 0, 20) }}>
          <Img src={staticFile('foto-hero.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', transform: `scale(${zoom})` }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,transparent 55%,rgba(2,4,10,0.85))' }} />
          <div style={{ position: 'absolute', left: 22 * k, bottom: 20 * k }}>
            <div style={{ fontSize: 30 * k, fontWeight: 500 }}>Pedro Ernesto</div>
            <div style={{ fontSize: 18 * k, color: C.ice }}>Consultor comercial</div>
          </div>
        </div>
        <div style={{ width: (wide ? 760 : 860) * k, textAlign: wide ? 'left' : 'center' }}>
          <div style={{ opacity: big, transform: `translateY(${(1 - big) * 30 * k}px)` }}>
            <div style={{ fontSize: 132 * k, fontWeight: 300, letterSpacing: -7 * k, lineHeight: 1, color: C.blue2 }}>+R$ <Count to={30} start={f(2.2)} dur={40} /> mi</div>
            <div style={{ fontSize: 28 * k, color: C.muted, marginTop: 10 * k }}>em receita gerada para clientes</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: wide ? 'flex-start' : 'center', gap: 12 * k, marginTop: 44 * k, fontSize: 26 * k, flexWrap: 'wrap' }}>
            {steps.map((t, i) => {
              const a = pop(frame, fps, f(5.2) + i * 7);
              const last = i === steps.length - 1;
              return (
                <React.Fragment key={i}>
                  {i > 0 && <span style={{ color: C.dim, opacity: a }}>→</span>}
                  <span style={{ opacity: a, transform: `scale(${0.8 + 0.2 * a})`, padding: `${10 * k}px ${18 * k}px`, borderRadius: 99, border: `1.5px solid ${last ? C.blue2 : C.line}`, background: last ? 'rgba(47,109,246,0.25)' : 'rgba(255,255,255,0.03)', color: last ? C.text : C.muted }}>{t}</span>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </Stage>
  );
};

const S11CTA: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useScale();
  const b = pop(frame, fps, f(4.5), 12);
  const glow = 0.5 + 0.5 * Math.sin(frame / 10);
  return (
    <Stage dur={dur + f(OUTRO) + 20}>
      <Tag>Diagnóstico comercial</Tag>
      <div style={{ height: 24 * k }} />
      <Headline text="Vamos fechar os furos do seu comercial?" size={84} at={6} />
      <div style={{ height: 40 * k }} />
      <div style={{ display: 'flex', gap: 14 * k }}>
        {['Diagnóstico de 45 min', 'O que atacar primeiro', 'Contratando ou não'].map((t, i) => (
          <div key={i} style={{ fontSize: 24 * k, padding: `${12 * k}px ${20 * k}px`, borderRadius: 99, border: `1.5px solid ${C.line}`, color: C.ice, opacity: appear(frame, f(2) + i * 8) }}>{t}</div>
        ))}
      </div>
      <div style={{ marginTop: 50 * k, transform: `scale(${b})`, display: 'flex', alignItems: 'center', gap: 18 * k, padding: `${26 * k}px ${30 * k}px ${26 * k}px ${44 * k}px`, borderRadius: 99, background: '#fff', color: '#050a16', fontSize: 38 * k, fontWeight: 500, boxShadow: `0 0 ${60 * k * glow}px rgba(91,155,255,0.6)` }}>
        Agende seu diagnóstico
        <span style={{ width: 56 * k, height: 56 * k, borderRadius: '50%', background: '#050a16', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 26 * k }}>↗</span>
      </div>
      <div style={{ marginTop: 30 * k, fontSize: 26 * k, color: C.muted, opacity: appear(frame, f(6)) }}>pedroernesto.tech</div>
    </Stage>
  );
};

const SCENES = [S0Hook, S1Leak, S2Holes, S3Demora, S4Followup, S5Dono, S6Numero, S7Balde, S8Conta, S9Sistema, S10Pedro, S11CTA];

export const VSL: React.FC = () => (
  <AbsoluteFill style={{ fontFamily, color: C.text }}>
    <Background />
    <Audio src={staticFile('voz-pedro.mp3')} />
    {LINES.map((l, i) => {
      const Comp = SCENES[i];
      const from = f(l.s);
      const dur = i === LINES.length - 1 ? TOTAL - from : f(LINES[i + 1].s) - from;
      return (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <SceneIndex n={i + 1} dur={dur} />
          <Comp dur={dur} />
          <Sweep />
        </Sequence>
      );
    })}
    <Chrome />
    <Captions />
  </AbsoluteFill>
);

// Diagram och tabeller (DTK) i webbversionen.
import React, { useLayoutEffect, useRef, useState } from 'react';
import type { ChartSpec, SingleChart } from '../src/core';
import { cellText, layoutChart, type DrawnChart, type Layout } from '../src/game/chartLayout';
import { WIDE_TABLE_NOTE } from '../src/game/passage';
import { DARK, LIGHT } from '../src/game/theme';

export function prefersDark(): boolean {
  try {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

export function ChartView({ chart }: { chart: ChartSpec }) {
  return (
    <figure className="chart" data-testid="chart">
      <figcaption>
        <b>{chart.title}</b>
        {(chart.unit || chart.source) && <span>{[chart.unit, chart.source].filter(Boolean).join(' · ')}</span>}
      </figcaption>
      {chart.kind === 'multi'
        ? chart.parts.map((part) => (
          <div key={part.id} className="chart-part" data-testid="chart-part">
            <p className="part-title"><b>{part.title}</b>{part.unit && <span>{part.unit}</span>}</p>
            <ChartBody chart={part} />
          </div>
        ))
        : <ChartBody chart={chart} />}
    </figure>
  );
}

function ChartBody({ chart }: { chart: SingleChart }) {
  return chart.kind === 'table' || chart.kind === 'grid' ? <ChartTable chart={chart} /> : <ChartSvg chart={chart} />;
}

function ChartTable({ chart }: { chart: Extract<SingleChart, { kind: 'table' | 'grid' }> }) {
  // En tabell som inte får plats säger det i ord: annars ser den hel ut när kanten råkar hamna mellan två kolumner.
  const wrap = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const check = () => { const el = wrap.current; if (el) setWide(el.scrollWidth > el.clientWidth + 2); };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [chart]);
  return (
    <>
      <div ref={wrap} className={chart.kind === 'grid' ? 'table-wrap wide' : 'table-wrap'} {...(wide ? { tabIndex: 0, role: 'region', 'aria-label': chart.title } : {})}>
        <table>
          <thead>
            <tr><th />{chart.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
          </thead>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r.label}><th scope="row">{r.label}</th>{r.values.map((v, i) => <td key={i}>{chart.kind === 'grid' ? cellText(v) : String(v).replace('.', ',')}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {wide && <p className="chart-note swipe" data-testid="wide-table">{WIDE_TABLE_NOTE}</p>}
      {chart.kind === 'grid' && chart.note && <p className="chart-note">{chart.note}</p>}
    </>
  );
}

function ChartSvg({ chart }: { chart: DrawnChart }) {
  const l = layoutChart(chart, prefersDark() ? DARK : LIGHT);
  return (
    <>
      <LayoutSvg layout={l} label={l.description ? `${chart.title}. ${l.description}` : chart.title} />
      {l.legend.length > 0 && (
        <div className="legend-row">
          {l.legend.map((x) => <span key={x.name}><i style={{ background: x.color }} />{x.name}</span>)}
        </div>
      )}
    </>
  );
}

/** Ritar former från chartLayout/progressLayout som SVG. Används av DTK och Din utveckling. */
export function LayoutSvg({ layout: l, label }: { layout: Layout; label: string }) {
  return (
    <svg viewBox={`0 0 ${l.width} ${l.height}`} role="img" aria-label={label}>
      {l.shapes.map((sh, i) => {
        switch (sh.t) {
          case 'rect': return <rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.fill} rx={sh.rx ?? 2} />;
          case 'line': return <line key={i} x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke={sh.stroke} strokeWidth={sh.width} />;
          case 'path': return <polyline key={i} points={sh.points.map((p) => p.join(',')).join(' ')} fill="none" stroke={sh.stroke} strokeWidth={sh.width} strokeLinejoin="round" />;
          case 'area': return <polygon key={i} points={sh.points.map((p) => p.join(',')).join(' ')} fill={sh.fill} stroke={sh.stroke} strokeWidth={2} strokeLinejoin="round" />;
          case 'circle': return <circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />;
          case 'text': return <text key={i} x={sh.x} y={sh.y} fontSize={sh.size} fill={sh.fill} textAnchor={sh.anchor} fontWeight={sh.bold ? 700 : 400}>{sh.text}</text>;
        }
      })}
    </svg>
  );
}

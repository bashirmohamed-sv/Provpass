// Diagram och tabeller (DTK) i webbversionen.
import React from 'react';
import type { ChartSpec } from '../src/core';
import { layoutChart, type Layout } from '../src/game/chartLayout';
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
        <span>{chart.unit}{chart.source ? ` · ${chart.source}` : ''}</span>
      </figcaption>
      {chart.kind === 'table' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th />{chart.columns.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {chart.rows.map((r) => (
                <tr key={r.label}><th scope="row">{r.label}</th>{r.values.map((v, i) => <td key={i}>{String(v).replace('.', ',')}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ChartSvg chart={chart} />
      )}
    </figure>
  );
}

function ChartSvg({ chart }: { chart: Exclude<ChartSpec, { kind: 'table' }> }) {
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
          case 'circle': return <circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />;
          case 'text': return <text key={i} x={sh.x} y={sh.y} fontSize={sh.size} fill={sh.fill} textAnchor={sh.anchor} fontWeight={sh.bold ? 700 : 400}>{sh.text}</text>;
        }
      })}
    </svg>
  );
}

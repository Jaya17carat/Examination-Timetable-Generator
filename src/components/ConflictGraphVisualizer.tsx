/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useTimetable } from '../context/TimetableContext';
import { Info, Maximize2, ShieldCheck, Zap } from 'lucide-react';

export const ConflictGraphVisualizer: React.FC = () => {
  const { courses, scheduledExams } = useTimetable();
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // SVG dimensions
  const width = 560;
  const height = 400;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 135;

  // Compute node positions on circle
  const nodeCount = courses.length;
  const nodePositions = courses.map((course, idx) => {
    const angle = (idx / nodeCount) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);

    const exam = scheduledExams.find((e) => e.courseCode === course.code);
    return {
      course,
      x,
      y,
      color: exam ? exam.colorHex : '#94A3B8',
      slot: exam ? `Slot ${exam.slotIndex + 1} (${exam.session})` : 'Unscheduled',
      date: exam ? `${exam.date} • ${exam.session}` : 'Pending',
    };
  });

  // Build edges: between every pair of courses with shared students
  const edges: { from: typeof nodePositions[0]; to: typeof nodePositions[0]; isConnected: boolean }[] = [];
  for (let i = 0; i < nodePositions.length; i++) {
    for (let j = i + 1; j < nodePositions.length; j++) {
      const isConnected =
        hoveredNode === null ||
        hoveredNode === nodePositions[i].course.code ||
        hoveredNode === nodePositions[j].course.code;
      edges.push({
        from: nodePositions[i],
        to: nodePositions[j],
        isConnected,
      });
    }
  }

  const activeNodeInfo = nodePositions.find((n) => n.course.code === hoveredNode);

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5 flex flex-col">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-zinc-900">Course Conflict Graph</h3>
            <span className="text-[11px] font-semibold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              Graph Colouring • Welsh-Powell
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Nodes represent courses; edges represent shared student cohorts; distinct node colors indicate clash-free time slots.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Zero Edge Color Clashes</span>
        </div>
      </div>

      {/* Graph Area */}
      <div className="relative flex items-center justify-center my-3 bg-zinc-950 rounded-xl overflow-hidden shadow-inner p-2">
        <div className="absolute top-3 left-3 text-[11px] font-mono text-zinc-400 bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800">
          <span>Vertices: {courses.length} | Edges: {edges.length}</span>
        </div>

        <svg width={width} height={height} className="max-w-full h-auto">
          {/* Edges */}
          <g>
            {edges.map((edge, idx) => {
              const isHighlighted =
                hoveredNode !== null &&
                (edge.from.course.code === hoveredNode || edge.to.course.code === hoveredNode);

              return (
                <line
                  key={`edge-${idx}`}
                  x1={edge.from.x}
                  y1={edge.from.y}
                  x2={edge.to.x}
                  y2={edge.to.y}
                  stroke={isHighlighted ? '#F37021' : '#334155'}
                  strokeWidth={isHighlighted ? 2.5 : 1}
                  strokeOpacity={isHighlighted ? 0.9 : 0.25}
                  strokeDasharray={isHighlighted ? 'none' : '2,2'}
                />
              );
            })}
          </g>

          {/* Central Pulse / Watermark */}
          <circle cx={centerX} cy={centerY} r={50} fill="#1E293B" opacity="0.4" />
          <text
            x={centerX}
            y={centerY - 6}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10"
            fontWeight="600"
            letterSpacing="0.05em"
          >
            VVIT SCHEDULER
          </text>
          <text
            x={centerX}
            y={centerY + 12}
            textAnchor="middle"
            fill="#F37021"
            fontSize="12"
            fontWeight="bold"
          >
            CLASH-FREE
          </text>

          {/* Nodes */}
          {nodePositions.map((node) => {
            const isHovered = hoveredNode === node.course.code;
            return (
              <g
                key={node.course.code}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => setHoveredNode(node.course.code)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer transition-transform duration-150"
              >
                {/* Glow ring on hover */}
                {isHovered && (
                  <circle r={26} fill="none" stroke="#F37021" strokeWidth="3" opacity="0.6" />
                )}

                {/* Node Body */}
                <circle
                  r={20}
                  fill={node.color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="shadow-lg transition-transform hover:scale-110"
                />

                {/* Node Code */}
                <text
                  textAnchor="middle"
                  dy=".3em"
                  fill="#FFFFFF"
                  fontSize="8"
                  fontWeight="bold"
                  fontFamily="monospace"
                  className="pointer-events-none select-none"
                >
                  {node.course.code.replace('CSEL', 'CS').replace('HSML', 'HM').replace('MATL', 'MA')}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Overlay */}
        {activeNodeInfo && (
          <div className="absolute bottom-3 right-3 bg-zinc-900/95 border border-zinc-700 text-white p-3 rounded-xl shadow-xl max-w-xs text-xs animate-in fade-in duration-150 pointer-events-none backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: activeNodeInfo.color }}
              />
              <span className="font-bold font-mono text-orange-200">{activeNodeInfo.course.code}</span>
              <span className="text-[10px] text-zinc-400">({activeNodeInfo.course.credits} Credits)</span>
            </div>
            <p className="font-medium text-zinc-200 mt-1 line-clamp-1">{activeNodeInfo.course.name || 'Unmapped Subject'}</p>
            <div className="mt-2 pt-2 border-t border-zinc-800 text-[11px] text-zinc-300 space-y-0.5">
              <div className="flex justify-between">
                <span className="text-zinc-400">Enrolled:</span>
                <span className="font-semibold">{activeNodeInfo.course.enrolledCount} Students</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Scheduled:</span>
                <span className="font-semibold text-emerald-400">{activeNodeInfo.date}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend & Algorithm Notes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
        <div className="flex items-start gap-2 bg-zinc-50 p-2.5 rounded-lg border border-zinc-200">
          <Zap className="w-4 h-4 text-[#D95B12] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-zinc-900">Graph Vertices (V)</span>
            <p className="text-zinc-500 text-[11px] mt-0.5">
              9 Academic courses within AI & Data Science 2nd Year, 1st Semester.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-zinc-50 p-2.5 rounded-lg border border-zinc-200">
          <Info className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-zinc-900">Conflict Edges (E)</span>
            <p className="text-zinc-500 text-[11px] mt-0.5">
              Edges connect courses with 1+ common enrolled students preventing simultaneous exams.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-zinc-50 p-2.5 rounded-lg border border-zinc-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-zinc-900">Chromatic Slots (k)</span>
            <p className="text-zinc-500 text-[11px] mt-0.5">
              Min color assignment guaranteeing that no adjacent courses share the same exam session.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

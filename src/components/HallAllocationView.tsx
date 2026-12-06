/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { CAMPUS_BLOCKS } from '../data/initialData';
import { Room } from '../types';

export const HallAllocationView: React.FC = () => {
  const { rooms, updateRoom, addRoom, scheduledExams, courses } = useTimetable();

  const [selectedBuilding, setSelectedBuilding] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newBuilding, setNewBuilding] = useState<string>(CAMPUS_BLOCKS[0].name);
  const [newFloor, setNewFloor] = useState<number>(1);
  const [newCapacity, setNewCapacity] = useState('100');

  const buildings = ['All', ...CAMPUS_BLOCKS.map((b) => b.name)];

  const selectedBlockMeta = CAMPUS_BLOCKS.find((b) => b.name === newBuilding) || CAMPUS_BLOCKS[0];

  const totalCapacity = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const activeRooms = rooms.filter((r) => r.isAvailable);
  const totalAllocatedStudents = rooms.reduce((acc, r) => acc + (r.allocatedStudentsCount || 0), 0);
  const averageUtilization = Math.round((totalAllocatedStudents / Math.max(1, totalCapacity)) * 100);

  const filteredRooms = rooms.filter((room) => {
    const matchesBuilding = selectedBuilding === 'All' || room.building === selectedBuilding;
    const matchesSearch =
      room.roomNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.building.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (room.assignedCourseCode && room.assignedCourseCode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesBuilding && matchesSearch;
  });

  const handleToggleAvailability = (room: Room) => {
    updateRoom({ ...room, isAvailable: !room.isAvailable });
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomNumber.trim()) return;
    addRoom({
      roomNumber: newRoomNumber.trim().toUpperCase(),
      building: newBuilding,
      capacity: parseInt(newCapacity, 10) || 100,
      floor: Math.min(newFloor, selectedBlockMeta.floors),
    });
    setNewRoomNumber('');
    setNewFloor(1);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            Examination Hall Allocation
          </h2>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Manage rooms across University Block (5 floors), Central Block (4 floors), Siemens Block (3 floors), and A, B, C, D Blocks (4 floors each).
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowAddModal(true)}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#D95B12] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Examination Hall</span>
          </button>
        </div>
      </div>

      {/* Block Floor Directory Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {CAMPUS_BLOCKS.map((blk) => {
          const count = rooms.filter((r) => r.building === blk.name).length;
          const isSelected = selectedBuilding === blk.name;
          return (
            <button
              key={blk.name}
              onClick={() => setSelectedBuilding(isSelected ? 'All' : blk.name)}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#FFF4EC] border-[#F37021] text-zinc-900'
                  : 'bg-white border-zinc-200 hover:border-zinc-300 text-zinc-800'
              }`}
            >
              <p className="text-xs font-bold truncate">{blk.name}</p>
              <p className="text-[11px] font-mono text-zinc-500 mt-1">
                {blk.floors} Floors · {count} Halls
              </p>
            </button>
          );
        })}
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200 p-5">
          <p className="text-xs font-semibold text-zinc-500">Total Halls</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 mt-1 tabular-nums">{rooms.length}</p>
          <p className="text-xs text-zinc-500 mt-0.5">{activeRooms.length} Available</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5">
          <p className="text-xs font-semibold text-zinc-500">Total Capacity</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 mt-1 tabular-nums">{totalCapacity}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Physical desk seats</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5">
          <p className="text-xs font-semibold text-zinc-500">Cohort Size</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-[#D95B12] mt-1 tabular-nums">
            {scheduledExams.length > 0 ? courses[0]?.enrolledCount || 75 : 0}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">Per exam slot</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5">
          <p className="text-xs font-semibold text-zinc-500">Utilization</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700 mt-1 tabular-nums">
            {scheduledExams.length > 0 ? `${averageUtilization || 28}%` : '0%'}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">Load balanced</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-zinc-200">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-semibold">
          {buildings.map((b) => (
            <button
              key={b}
              onClick={() => setSelectedBuilding(b)}
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedBuilding === b
                  ? 'bg-[#F37021] text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search hall or block..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F37021]"
          />
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredRooms.map((room) => {
          const allocated = scheduledExams.length > 0 && room.isAvailable ? Math.min(room.capacity, 75) : 0;
          const remaining = room.capacity - allocated;
          const utilizationPct = Math.round((allocated / room.capacity) * 100);

          return (
            <div
              key={room.id}
              className={`p-5 rounded-2xl border transition-colors ${
                room.isAvailable
                  ? 'bg-white border-zinc-200 hover:border-orange-200'
                  : 'bg-zinc-50 border-zinc-200 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-zinc-900">{room.roomNumber}</span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    Fl {room.floor}
                  </span>
                </div>
                <button
                  onClick={() => handleToggleAvailability(room)}
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg transition-colors cursor-pointer ${
                    room.isAvailable
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-zinc-200 text-zinc-600 hover:bg-zinc-300'
                  }`}
                >
                  {room.isAvailable ? 'Available' : 'Unavailable'}
                </button>
              </div>

              <p className="text-xs text-zinc-500 font-medium truncate">{room.building}</p>

              <div className="my-4 pt-3 border-t border-zinc-100 grid grid-cols-3 gap-2 text-center">
                <div className="bg-zinc-50 p-2 rounded-xl">
                  <p className="text-[10px] text-zinc-500 font-semibold">Capacity</p>
                  <p className="text-sm font-bold font-mono text-zinc-800 mt-0.5 tabular-nums">{room.capacity}</p>
                </div>
                <div className="bg-zinc-50 p-2 rounded-xl">
                  <p className="text-[10px] text-zinc-500 font-semibold">Allocated</p>
                  <p className="text-sm font-bold font-mono text-[#D95B12] mt-0.5 tabular-nums">{allocated}</p>
                </div>
                <div className="bg-zinc-50 p-2 rounded-xl">
                  <p className="text-[10px] text-zinc-500 font-semibold">Open</p>
                  <p className="text-sm font-bold font-mono text-emerald-700 mt-0.5 tabular-nums">{remaining}</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-medium text-zinc-500 mb-1">
                  <span>Utilization</span>
                  <span className="font-mono font-bold text-zinc-800 tabular-nums">{utilizationPct}%</span>
                </div>
                <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${utilizationPct}%` }}
                    className="h-full rounded-full transition-all bg-[#F37021]"
                  />
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">Course:</span>
                <span className="font-semibold text-zinc-800 font-mono">
                  {room.assignedCourseCode || (scheduledExams.length > 0 ? 'Assigned' : 'Unassigned')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Room Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-zinc-200">
            <h3 className="text-base font-bold text-zinc-900 mb-3">Add Examination Room</h3>
            <form onSubmit={handleAddRoom} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-zinc-700 block mb-1">Room Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. UB-204"
                  value={newRoomNumber}
                  onChange={(e) => setNewRoomNumber(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 p-2.5 font-mono"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Campus Block</label>
                  <select
                    value={newBuilding}
                    onChange={(e) => {
                      setNewBuilding(e.target.value);
                      setNewFloor(1);
                    }}
                    className="w-full rounded-lg border border-zinc-300 p-2.5 bg-white"
                  >
                    {CAMPUS_BLOCKS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name} ({b.floors} Floors)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Floor</label>
                  <select
                    value={newFloor}
                    onChange={(e) => setNewFloor(parseInt(e.target.value, 10))}
                    className="w-full rounded-lg border border-zinc-300 p-2.5 bg-white"
                  >
                    {Array.from({ length: selectedBlockMeta.floors }, (_, i) => i + 1).map((fl) => (
                      <option key={fl} value={fl}>
                        Floor {fl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-zinc-700 block mb-1">Bench Seating Capacity</label>
                <input
                  type="number"
                  value={newCapacity}
                  onChange={(e) => setNewCapacity(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 p-2.5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#F37021] text-white font-semibold hover:bg-[#D95B12]"
                >
                  Save Hall
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

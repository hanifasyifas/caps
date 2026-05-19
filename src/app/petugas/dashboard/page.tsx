"use client";

import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import Navbar from "@/components/Navbar";

const petugasMenu = [
  {
    label: "Dashboard",
    href: "/petugas/dashboard",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: "Logistic Tracking",
    href: "/petugas/logistic-tracking",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
        />
      </svg>
    ),
  },
  {
    label: "History",
    href: "/petugas/history",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
];

const barData = [
  { vendor: "Vendor A", scanned: 100, expected: 100 },
  { vendor: "Vendor B", scanned: 15, expected: 25 },
  { vendor: "Vendor C", scanned: 10, expected: 10 },
];

const vendorRanking = [
  { name: "Vendor A (IEI Approved)", value: 99, color: "#22c55e", label: "IEI Green" },
  { name: "Vendor B (IEI Gold)", value: 98, color: "#22c55e", label: "IEI Green" },
  { name: "Vendor C", value: 91, color: "#eab308", label: "IEI Yellow" },
  { name: "Vendor D", value: 88, color: "#eab308", label: "IEI Yellow" },
  { name: "Vendor E", value: 86, color: "#eab308", label: "IEI Yellow" },
  { name: "Vendor F (IEI Priority)", value: 79, color: "#ef4444", label: "IEI Red" },
  { name: "Vendor G (IEI Alert)", value: 75, color: "#ef4444", label: "IEI Red Alert" },
];

const liveFeed = ["ID#1234 (Part A1, 10 units) Scanned from Vendor B", "ID#1234 (Part A1, 10 units) Scanned from Vendor B", "ID#1234 (Part A1, 10 units) Scanned from Vendor B"];

const teamActivity = [
  { name: "Andi", action: "Scanned 15 boxes", time: "10 mins ago" },
  { name: "Siti", action: "Scanned 10 boxes", time: "35 mins ago" },
  { name: "Budi", action: "Logged Discrepancy", time: "50 mins ago" },
  { name: "Andi", action: "Scanned 15 boxes", time: "10 mins ago" },
  { name: "Siti", action: "Scanned 10 boxes", time: "35 mins ago" },
];

const pendingDecisions = [
  { id: "Shipment ID", date: "Oct 26, 2026", vendor: "Vendor A", items: "Part A1", status: "Mismatch" },
  { id: "Shipment ID", date: "Oct 26, 2026", vendor: "Vendor A", items: "Part A1", status: "Mismatch" },
  { id: "Shipment ID", date: "Oct 26, 2026", vendor: "Vendor A", items: "Part A1", status: "Mismatch" },
];

const avatarColors = ["#60a5fa", "#f472b6", "#34d399", "#a78bfa", "#fb923c"];

function Avatar({ name, index }: { name: string; index: number }) {
  return (
    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: avatarColors[index % avatarColors.length] }}>
      {name[0]}
    </div>
  );
}

export default function PetugasDashboard() {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  const formatDate = (date: Date) => {
    const d = date.getDate().toString().padStart(2, "0");
    const m = (date.getMonth() + 1).toString().padStart(2, "0");
    const y = date.getFullYear().toString().slice(-2);
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <Navbar items={petugasMenu} />

      <div className="px-4 md:px-8 py-4 md:py-6">
        {/* Header + Search + Date */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-2 gap-2 flex-1 sm:w-64 sm:flex-none">
              <input type="text" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 outline-none text-sm text-gray-600" />
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="relative">
              <button onClick={() => setShowCalendar(!showCalendar)} className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-2 gap-2 hover:border-blue-400 whitespace-nowrap">
                <span className="text-sm text-gray-600">{formatDate(selectedDate)}</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
              {showCalendar && (
                <div className="absolute right-0 top-10 z-50 shadow-lg rounded-xl overflow-hidden">
                  <Calendar
                    onChange={(val) => {
                      setSelectedDate(val as Date);
                      setShowCalendar(false);
                    }}
                    value={selectedDate}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
          {/* KIRI */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl p-4 md:p-5 text-white flex flex-col items-center justify-center text-center" style={{ background: "linear-gradient(135deg, #1EC0CF, #B1E9EE)" }}>
                <p className="text-xs md:text-sm mb-1 opacity-90">Daily Receiving</p>
                <p className="text-3xl md:text-5xl font-bold">125</p>
              </div>
              <div className="rounded-xl p-4 md:p-5 text-white flex flex-col items-center justify-center text-center" style={{ background: "linear-gradient(135deg, #6366f1, #C6DCF7)" }}>
                <p className="text-xs md:text-sm mb-1 opacity-90">Accuracy Rate</p>
                <p className="text-3xl md:text-5xl font-bold">98.5%</p>
              </div>
              <div className="rounded-xl p-4 md:p-5 flex flex-col items-center justify-center text-center" style={{ background: "linear-gradient(135deg, #EE91B7, #F9D7E5)" }}>
                <p className="text-xs md:text-sm mb-1 text-white opacity-90">Open Discrepancies</p>
                <p className="text-3xl md:text-5xl font-bold text-red-500">2</p>
              </div>
            </div>

            {/* 3 Charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-4">
                <p className="font-semibold text-gray-800 mb-1 text-sm">Shipment Accuracy Trend</p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="vendor" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="scanned" name="Scanned" fill="#1a3a7c" />
                    <Bar dataKey="expected" name="Expected" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white rounded-xl p-4">
                <p className="font-semibold text-gray-800 mb-3 text-sm">Live feed</p>
                <div className="flex flex-col gap-3">
                  {liveFeed.map((feed, i) => (
                    <div key={i} className="border-b border-gray-100 pb-3 last:border-0">
                      <p className="text-xs text-gray-600">{feed}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-xl p-4">
                <p className="font-semibold text-gray-800 mb-1 text-sm">Vendor Performance Ranking</p>
                <p className="text-xs text-gray-400 mb-3">Ranking Vendors by Delivery Accuracy (100% Target)</p>
                <div className="flex flex-col gap-2">
                  {vendorRanking.map((v, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <p className="text-xs text-gray-600 w-28 truncate">{v.name}</p>
                      <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${v.value}%`, backgroundColor: v.color }} />
                      </div>
                      <span className="text-xs px-1.5 py-0.5 rounded-full text-white flex-shrink-0 text-[10px]" style={{ backgroundColor: v.color }}>
                        {v.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* KANAN - Scanner Team Activity + KPI */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="bg-white rounded-xl p-4 flex-1">
              <p className="font-semibold text-gray-800 text-sm mb-3">Scanner Team Activity</p>
              <div className="flex flex-col gap-3">
                {teamActivity.map((a, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Avatar name={a.name} index={i} />
                    <div>
                      <p className="text-xs font-medium text-gray-700">
                        {a.name}: {a.action}
                      </p>
                      <p className="text-xs text-gray-400">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PENDING DECISIONS TABLE */}
        <div className="bg-white rounded-xl p-4 md:p-6">
          <p className="font-semibold text-gray-800 mb-4">Pending Decisions</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[550px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 font-normal text-gray-400">Shipment ID</th>
                  <th className="text-left py-2 font-normal text-gray-400">Date</th>
                  <th className="text-left py-2 font-normal text-gray-400">Vendor</th>
                  <th className="text-left py-2 font-normal text-gray-400">Items</th>
                  <th className="text-left py-2 font-normal text-gray-400">Status</th>
                  <th className="text-left py-2 font-normal text-gray-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingDecisions.map((item, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="py-3 text-gray-600">{item.id}</td>
                    <td className="py-3 text-gray-600">{item.date}</td>
                    <td className="py-3 text-gray-600">{item.vendor}</td>
                    <td className="py-3 text-gray-600">{item.items}</td>
                    <td className="py-3">
                      <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full">{item.status}</span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <button className="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg font-medium">Approve</button>
                        <a href="/petugas/review" className="border border-gray-300 text-gray-600 text-xs px-3 py-1.5 rounded-lg hover:bg-gray-50 font-medium">
                          Review
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

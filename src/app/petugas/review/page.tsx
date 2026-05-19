"use client";

import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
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

const orders = [
  { id: "ID#1234", date: "Oct 26, 2026", vendor: "Vendor A", status: "Reviewed", finalStatus: "Returned" },
  { id: "ID#1235", date: "Oct 26, 2026", vendor: "Vendor A", status: "Reviewed", finalStatus: "Returned" },
  { id: "ID#1236", date: "Oct 26, 2026", vendor: "Vendor A", status: "Reviewed", finalStatus: "Returned" },
  { id: "ID#1237", date: "Oct 26, 2026", vendor: "Vendor A", status: "Reviewed", finalStatus: "Returned" },
  { id: "ID#1238", date: "Oct 26, 2026", vendor: "Vendor A", status: "Unreviewed", finalStatus: "Unknown" },
];

export default function PetugasReview() {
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Review</h1>
          <div className="relative">
            <button onClick={() => setShowCalendar(!showCalendar)} className="flex items-center bg-white border border-gray-200 rounded-lg px-4 py-2 gap-2 hover:border-blue-400">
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

        <div className="bg-white rounded-xl p-4 md:p-6">
          <p className="font-semibold text-gray-800 mb-4">Review Recent Order</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[550px]">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-center py-3 font-semibold text-gray-700 px-3">Shipment ID</th>
                  <th className="text-center py-3 font-semibold text-gray-700 px-3">Date</th>
                  <th className="text-center py-3 font-semibold text-gray-700 px-3">Vendor</th>
                  <th className="text-center py-3 font-semibold text-gray-700 px-3">Status</th>
                  <th className="text-center py-3 font-semibold text-gray-700 px-3">Action</th>
                  <th className="text-center py-3 font-semibold text-gray-700 px-3">Final Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((item, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="text-center py-3 text-gray-600 px-3">{item.id}</td>
                    <td className="text-center py-3 text-gray-600 px-3">{item.date}</td>
                    <td className="text-center py-3 text-gray-600 px-3">{item.vendor}</td>
                    <td className="text-center py-3 px-3">
                      <span className={`text-white text-xs px-4 py-1.5 rounded-full ${item.status === "Reviewed" ? "bg-green-500" : "bg-gray-400"}`}>{item.status}</span>
                    </td>
                    <td className="text-center py-3 px-3">
                      <button className={`text-white text-xs px-4 py-1.5 rounded-full ${item.status === "Unreviewed" ? "bg-[#1a3a7c] hover:bg-[#152f66]" : "bg-gray-400 cursor-default"}`}>Review</button>
                    </td>
                    <td className="text-center py-3 px-3">
                      <span className={`text-white text-xs px-4 py-1.5 rounded-full ${item.finalStatus === "Returned" ? "bg-red-500" : item.finalStatus === "Approved" ? "bg-green-500" : "bg-gray-400"}`}>{item.finalStatus}</span>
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

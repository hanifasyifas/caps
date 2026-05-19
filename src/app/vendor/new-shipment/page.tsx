"use client";

import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import Navbar from "@/components/Navbar";
import QRCode from "qrcode";

const vendorMenu = [
  {
    label: "Dashboard",
    href: "/vendor/dashboard",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: "New Shipment",
    href: "/vendor/new-shipment",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    label: "History",
    href: "/vendor/history",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
];

type ManifestRow = {
  id: number;
  partNumber: string;
  partName: string;
  qty: string;
  totalPackages: string;
  weight: string;
  batchCode: string;
};

type QRItem = {
  itemId: string;
  partNumber: string;
  batchCode: string;
  qrDataUrl: string;
};

// Vendor ID sementara — nanti diganti dari auth/session
const VENDOR_ID = "d3fb9d31-a428-44c3-837a-133e7cefb582";

export default function NewShipment() {
  const [driverName, setDriverName] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [rows, setRows] = useState<ManifestRow[]>([{ id: 1, partNumber: "", partName: "", qty: "", totalPackages: "", weight: "", batchCode: "" }]);
  const [isLoading, setIsLoading] = useState(false);
  const [qrItems, setQrItems] = useState<QRItem[]>([]);
  const [manifestNumber, setManifestNumber] = useState("");
  const [showQRModal, setShowQRModal] = useState(false);
  const [error, setError] = useState("");

  const formatDate = (date: Date) => {
    const d = date.getDate().toString().padStart(2, "0");
    const m = (date.getMonth() + 1).toString().padStart(2, "0");
    const y = date.getFullYear().toString().slice(-2);
    return `${d}/${m}/${y}`;
  };

  const addRow = () => {
    setRows([...rows, { id: rows.length + 1, partNumber: "", partName: "", qty: "", totalPackages: "", weight: "", batchCode: "" }]);
  };

  const deleteRow = (id: number) => {
    if (rows.length === 1) return;
    setRows(rows.filter((r) => r.id !== id));
  };

  const updateRow = (id: number, field: keyof ManifestRow, value: string) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = async () => {
    setError("");

    // Validasi dasar
    if (!driverName || !vehiclePlate) {
      setError("Driver Name dan Vehicle Plate wajib diisi!");
      return;
    }
    if (rows.some((r) => !r.partNumber || !r.qty || !r.totalPackages)) {
      setError("Semua kolom Part Number, Qty, dan Total Packages wajib diisi!");
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        vendor_id: VENDOR_ID,
        driver_name: driverName,
        vehicle_plate: vehiclePlate,
        estimated_arrival: selectedDate.toISOString(),
        items: rows.map((r) => ({
          part_id: r.partNumber,
          expected_qty: parseInt(r.qty),
          expected_boxes: parseInt(r.totalPackages),
          batch_code: r.batchCode || "-",
        })),
      };

      const res = await fetch("/api/manifests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "Terjadi kesalahan saat submit.");
        return;
      }

      // Generate QR Code untuk tiap manifest_item
      const manifest = result.data;
      setManifestNumber(manifest.manifest_number);

      const generated: QRItem[] = await Promise.all(
        manifest.manifest_items.map(async (item: any) => {
          const qrDataUrl = await QRCode.toDataURL(item.id, {
            width: 300,
            margin: 2,
          });
          return {
            itemId: item.id,
            partNumber: item.part_id,
            batchCode: item.batch_code,
            qrDataUrl,
          };
        }),
      );

      setQrItems(generated);
      setShowQRModal(true);
    } catch (err) {
      setError("Gagal menghubungi server. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadQR = (qrDataUrl: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${fileName}.png`;
    link.click();
  };

  const downloadAllQR = () => {
    qrItems.forEach((item, i) => {
      setTimeout(() => {
        downloadQR(item.qrDataUrl, `QR-${manifestNumber}-item${i + 1}`);
      }, i * 300);
    });
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <Navbar items={vendorMenu} />

      <div className="px-4 md:px-8 py-4 md:py-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">New Shipment</h1>

        <div className="bg-white rounded-xl p-4 md:p-6">
          {/* TOP FIELDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Driver Name</label>
              <input
                type="text"
                placeholder="Driver Name"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Vehicle Plate Number</label>
              <input
                type="text"
                placeholder="Vehicle Plate Number"
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
              <div className="relative">
                <button onClick={() => setShowCalendar(!showCalendar)} className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 bg-white hover:border-blue-400">
                  <span>{formatDate(selectedDate)}</span>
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

          {/* Error message */}
          {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

          {/* MANIFEST TABLE */}
          <p className="font-semibold text-gray-800 mb-3">Manifest Input</p>
          <div className="border border-gray-200 rounded-xl overflow-hidden mb-4 overflow-x-auto">
            <table className="w-full text-sm min-w-[650px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-3 font-semibold text-gray-700 w-10">No</th>
                  <th className="text-left px-3 py-3 font-semibold text-gray-700">Part ID</th>
                  <th className="text-left px-3 py-3 font-semibold text-gray-700">Batch Code</th>
                  <th className="text-left px-3 py-3 font-semibold text-gray-700">Qty per pkg</th>
                  <th className="text-left px-3 py-3 font-semibold text-gray-700">Total Packages</th>
                  <th className="text-left px-3 py-3 font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id} className="border-t border-gray-100">
                    <td className="px-3 py-3 text-gray-500 text-xs">{String(index + 1).padStart(2, "0")}.</td>
                    <td className="px-2 py-3">
                      <input
                        type="text"
                        placeholder="Part ID (UUID)"
                        value={row.partNumber}
                        onChange={(e) => updateRow(row.id, "partNumber", e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="text"
                        placeholder="Batch Code"
                        value={row.batchCode}
                        onChange={(e) => updateRow(row.id, "batchCode", e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        placeholder="Qty"
                        value={row.qty}
                        onChange={(e) => updateRow(row.id, "qty", e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        placeholder="Total"
                        value={row.totalPackages}
                        onChange={(e) => updateRow(row.id, "totalPackages", e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-2 py-3">
                      <button onClick={() => deleteRow(row.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <button onClick={addRow} className="border-2 border-[#1a3a7c] text-[#1a3a7c] font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-50 text-sm w-full sm:w-auto">
              + Add Column
            </button>
            <button onClick={handleSubmit} disabled={isLoading} className="bg-[#1a3a7c] text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-[#152f66] text-sm w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed">
              {isLoading ? "Memproses..." : "Submit & Generate QR Labels"}
            </button>
          </div>
        </div>
      </div>

      {/* QR CODE MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4 py-8">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <p className="font-bold text-gray-800">QR Labels Generated!</p>
                <p className="text-xs text-gray-400 mt-0.5">Manifest: {manifestNumber}</p>
              </div>
              <button onClick={() => setShowQRModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* QR List */}
            <div className="overflow-y-auto flex-1 p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {qrItems.map((item, i) => (
                  <div key={item.itemId} className="border border-gray-200 rounded-xl p-4 flex flex-col items-center gap-3">
                    <p className="text-xs font-semibold text-gray-600">Item {i + 1}</p>
                    <img src={item.qrDataUrl} alt={`QR ${item.itemId}`} className="w-36 h-36" />
                    <div className="text-center">
                      <p className="text-xs text-gray-500">
                        Part ID: <span className="font-medium">{item.partNumber}</span>
                      </p>
                      <p className="text-xs text-gray-500">
                        Batch: <span className="font-medium">{item.batchCode}</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-1 break-all">{item.itemId}</p>
                    </div>
                    <button onClick={() => downloadQR(item.qrDataUrl, `QR-${manifestNumber}-item${i + 1}`)} className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-medium w-full">
                      Download QR
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowQRModal(false)} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50">
                Tutup
              </button>
              <button onClick={downloadAllQR} className="flex-1 bg-[#1a3a7c] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#152f66]">
                Download Semua QR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

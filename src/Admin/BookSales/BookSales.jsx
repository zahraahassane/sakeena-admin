import React, { useState } from "react";
import {
  Search,
  Filter,
  ShoppingBag,
  DollarSign,
  Tag,
  Truck,
  ClipboardList,
  ChevronDown,
} from "lucide-react";
import { useGetSalesQuery } from "../../Api/adminApi";
import Pagination from "../../components/Pagination";
import SalesTable from "./SalesTable";
import { TYPE_LABELS } from "./salesTypes";

const TYPE_OPTIONS = [
  { label: "All types", value: "" },
  { label: "Course", value: "course" },
  { label: "Bundle", value: "bundle" },
  { label: "Digital Book", value: "digital_book" },
  { label: "Physical Book", value: "physical_book" },
  { label: "Certificate", value: "certificate" },
  { label: "Consultation", value: "consultation" },
  { label: "Donation", value: "donation" },
  { label: "Membership", value: "membership" },
];

const STATUS_OPTIONS = [
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Cancelled", value: "cancelled" },
  { label: "All statuses", value: "" },
];

const money = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const FilterDropdown = ({ prefix, options, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) || options[0];
  return (
    <div className="relative w-full md:w-52">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 bg-zinc-100 rounded-lg border border-transparent hover:border-black/5 transition-all text-sm"
      >
        <span className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-gray-500">{prefix}:</span>
          <span className="text-neutral-950 font-medium">{current.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)}></div>
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-black/10 rounded-xl shadow-xl z-20 py-1 max-h-72 overflow-y-auto">
            {options.map((option) => (
              <button
                type="button"
                key={option.value || "all"}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                  value === option.value
                    ? "bg-teal-50 text-teal-700 font-medium"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const BookSales = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("completed");
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isError } = useGetSalesQuery({
    page: currentPage,
    search: searchQuery,
    type: type || undefined,
    payment_status: status || undefined,
  });

  const totals = data?.totals;
  const typeBreakdown = Object.entries(totals?.type_counts || {})
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => `${count} ${TYPE_LABELS[key] || key}`)
    .join(" · ");

  const stats = [
    {
      label: "Revenue",
      value: money(totals?.revenue),
      note: "Completed payments matching the filters",
      icon: DollarSign,
      color: "bg-green-600",
      textColor: "text-green-700",
    },
    {
      label: "Payments",
      value: totals?.payments ?? 0,
      note: typeBreakdown || "No payments",
      icon: ShoppingBag,
      color: "bg-teal-600",
      textColor: "text-teal-700",
    },
    {
      label: "Discounts given",
      value: money(totals?.discounts),
      note: "Coupons, scholarships, bundles",
      icon: Tag,
      color: "bg-amber-600",
      textColor: "text-amber-700",
    },
    {
      label: "Shipping collected",
      value: money(totals?.shipping),
      note: "Passed through to Lulu",
      icon: Truck,
      color: "bg-purple-600",
      textColor: "text-purple-700",
    },
  ];

  const resetPage = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="pt-2 flex flex-col gap-6 animate-in fade-in duration-500 pb-10 arimo-font">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-5 rounded-2xl border border-black/10 flex justify-between items-start gap-3 shadow-sm"
          >
            <div className="flex flex-col gap-1 min-w-0">
              <span className="text-gray-600 text-sm">{stat.label}</span>
              <span className={`text-2xl font-bold ${stat.textColor}`}>
                {isLoading ? "…" : stat.value}
              </span>
              <span className="text-gray-500 text-xs truncate" title={stat.note}>
                {stat.note}
              </span>
            </div>
            <div className={`${stat.color} p-2.5 rounded-xl shrink-0`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-2xl border border-black/10 flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            aria-label="Search sales"
            placeholder="Search name, email, course or product, order # or Stripe reference"
            className="w-full pl-10 pr-4 py-2 bg-zinc-100 rounded-lg outline-none text-sm border border-transparent focus:border-teal-500/30 transition-all"
            value={searchQuery}
            onChange={(e) => resetPage(setSearchQuery)(e.target.value)}
          />
        </div>
        <FilterDropdown prefix="Type" options={TYPE_OPTIONS} value={type} onChange={resetPage(setType)} />
        <FilterDropdown prefix="Status" options={STATUS_OPTIONS} value={status} onChange={resetPage(setStatus)} />
      </div>

      <div className="bg-white rounded-2xl border border-black/10 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-black/10">
          <div className="flex items-center gap-3 mb-1">
            <ClipboardList className="w-5 h-5 text-teal-600" />
            <h2 className="text-neutral-950 text-base font-semibold">All sales</h2>
          </div>
          <p className="text-gray-500 text-sm">
            One row per payment, at the amount actually charged. A cart is one payment. Times are UTC.
          </p>
        </div>

        <SalesTable data={data?.results || []} isLoading={isLoading} isError={isError} />

        <div className="border-t border-black/10 bg-white">
          <Pagination
            currentPage={currentPage}
            totalPages={data?.total_pages || 1}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default BookSales;

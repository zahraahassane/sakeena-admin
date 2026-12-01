import React, { useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import useUrlParam, { useResetPage } from "../../hooks/useUrlParam";
import { useGetMembersQuery } from "../../Api/adminApi";
import Pagination from "../../components/Pagination";
import StudentDetailsModal from "../User/StudentDetailsModal";
import { fmtDate } from "../../utils/utcTime";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const STATE_TABS = [
  { key: "", label: "All", count: "all" },
  { key: "active", label: "Active" },
  { key: "cancelling", label: "Cancelling" },
  { key: "past_due", label: "Past due" },
  { key: "expired", label: "Expired" },
  { key: "pending", label: "Checkout not finished" },
];

const STATE_BADGES = {
  active: { label: "Active", className: "bg-green-100 text-green-700" },
  cancelling: { label: "Cancelling", className: "bg-amber-100 text-amber-700" },
  past_due: { label: "Past due", className: "bg-red-100 text-red-700" },
  expired: { label: "Expired", className: "bg-neutral-100 text-neutral-600" },
  pending: { label: "Not finished", className: "bg-neutral-100 text-neutral-500" },
};

// What the end date means depends on the state.
const endLabel = (m) => {
  switch (m.state) {
    case "active":
      return m.end_date ? `Renews ${fmtDate(m.end_date)}` : "-";
    case "cancelling":
      return `Ends ${fmtDate(m.end_date)}`;
    case "past_due":
      return m.access_until ? `Access until ${fmtDate(m.access_until)}` : "-";
    case "expired":
      return m.end_date ? `Ended ${fmtDate(m.end_date)}` : "Ended";
    default:
      return "-";
  }
};

const headClass =
  "h-10 px-3 text-xs font-bold uppercase tracking-wide text-neutral-950 whitespace-nowrap";

const MembersTab = () => {
  const [page, setPage] = useUrlParam("members_page", 1);
  const [search, setSearch] = useUrlParam("members_search", "");
  const [state, setState] = useUrlParam("members_state", "");
  const [noPayment, setNoPayment] = useUrlParam("no_payment", "");
  useResetPage(setPage, [search, state, noPayment]);
  const [studentToView, setStudentToView] = useState(null);

  const { data, isLoading, isFetching } = useGetMembersQuery({
    page,
    search: search.trim(),
    state,
    no_payment: noPayment === "1",
  });
  const members = data?.results || [];
  const counts = data?.counts || {};

  const chooseState = (key) => {
    setNoPayment("");
    setState(key);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATE_TABS.map((tab) => {
            const isOn = !noPayment && state === tab.key;
            const count = counts[tab.count || tab.key];
            return (
              <button
                key={tab.key || "all"}
                onClick={() => chooseState(tab.key)}
                className={`h-8 px-3 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${
                  isOn
                    ? "bg-greenTeal border-greenTeal text-white"
                    : "bg-white border-neutral-200 text-neutral-600 hover:border-greenTeal hover:text-greenTeal"
                }`}
              >
                {tab.label}
                {count !== undefined && (
                  <span className={isOn ? "text-white/80" : "text-neutral-400"}> {count}</span>
                )}
              </button>
            );
          })}
          {(counts.no_payment > 0 || noPayment) && (
            <button
              onClick={() => {
                setState("");
                setNoPayment(noPayment ? "" : "1");
              }}
              className={`h-8 px-3 rounded-full text-sm font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                noPayment
                  ? "bg-amber-500 border-amber-500 text-white"
                  : "bg-amber-50 border-amber-200 text-amber-800 hover:border-amber-400"
              }`}
            >
              <AlertTriangle size={14} />
              No payment recorded
              <span className={noPayment ? "text-white/80" : "text-amber-600"}>
                {counts.no_payment ?? 0}
              </span>
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full h-10 pl-10 pr-4 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-greenTeal/20 focus:border-greenTeal text-sm"
          />
        </div>
      </div>

      {noPayment === "1" && (
        <p className="text-sm text-amber-800">
          These members paid through Stripe and have access, but no payment is recorded here,
          so they don't show in Sales. Check them in Stripe.
        </p>
      )}

      <div
        className={`bg-white rounded-xl border border-black/10 overflow-hidden transition-opacity ${
          isFetching && !isLoading ? "opacity-60" : ""
        }`}
      >
        <Table>
          <TableHeader className="bg-[#F8FAFC]">
            <TableRow className="hover:bg-transparent">
              <TableHead className={headClass}>Member</TableHead>
              <TableHead className={headClass}>Status</TableHead>
              <TableHead className={headClass}>Plan</TableHead>
              <TableHead className={headClass}>Started</TableHead>
              <TableHead className={headClass}>Renews / ends</TableHead>
              <TableHead className={headClass}>Payments</TableHead>
              <TableHead className={headClass}>Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length ? (
              members.map((m) => {
                const badge = STATE_BADGES[m.state] || STATE_BADGES.pending;
                const name = m.name || m.email;
                return (
                  <TableRow key={m.id} className="border-black/10 hover:bg-gray-50/50">
                    <TableCell className="px-3 py-2.5 text-sm">
                      <div className="flex flex-col">
                        {m.student_profile_id ? (
                          <button
                            type="button"
                            onClick={() => setStudentToView({ id: m.student_profile_id, name })}
                            className="text-left font-semibold text-neutral-950 hover:text-greenTeal hover:underline"
                          >
                            {name}
                          </button>
                        ) : (
                          <span className="font-semibold text-neutral-950">{name}</span>
                        )}
                        {m.name && <span className="text-xs text-gray-500">{m.email}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-sm">
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wide whitespace-nowrap ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-sm text-neutral-700">
                      {m.billing_interval === "year" ? "Yearly" : "Monthly"}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-sm text-neutral-700 whitespace-nowrap">
                      {m.start_date ? fmtDate(m.start_date) : "-"}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-sm text-neutral-700 whitespace-nowrap">
                      {endLabel(m)}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-sm whitespace-nowrap">
                      {m.missing_payment ? (
                        <span
                          className="inline-flex items-center gap-1 text-amber-700 font-medium"
                          title="Has access through Stripe, but no payment is recorded here, so it doesn't show in Sales."
                        >
                          <AlertTriangle size={14} />
                          None recorded
                        </span>
                      ) : m.payment_count > 0 ? (
                        <div className="flex flex-col">
                          <span className="text-green-600 font-bold">
                            ${Number(m.payments_total).toFixed(2)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {m.payment_count} payment{m.payment_count === 1 ? "" : "s"}, last{" "}
                            {fmtDate(m.last_paid_at)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">None</span>
                      )}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-sm text-neutral-700 whitespace-nowrap">
                      {m.source === "stripe" ? "Stripe" : "Added by hand"}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center text-gray-500">
                  {isLoading
                    ? "Loading members..."
                    : search.trim()
                      ? `No members match "${search.trim()}".`
                      : "No members here."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {data?.total_pages > 1 && (
        <Pagination currentPage={page} totalPages={data.total_pages} onPageChange={setPage} />
      )}

      <StudentDetailsModal
        isOpen={!!studentToView}
        onClose={() => setStudentToView(null)}
        student={studentToView}
      />
    </div>
  );
};

export default MembersTab;

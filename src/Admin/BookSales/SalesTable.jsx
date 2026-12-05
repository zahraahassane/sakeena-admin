import React, { Fragment, useEffect, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Calendar,
  ChevronRight,
  Columns3,
  GripVertical,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TYPE_LABELS } from "./salesTypes";

// v2: one row per payment, new columns. A layout saved for the old item-per-row
// table would scramble this one, so it gets a fresh key.
const STORAGE_KEY = "admin-sales-table-layout-v2";

const TYPE_STYLES = {
  physical_book: "bg-purple-50 text-purple-700 outline-purple-300",
  digital_book: "bg-blue-50 text-blue-700 outline-blue-300",
  course: "bg-teal-50 text-teal-700 outline-teal-300",
  certificate: "bg-emerald-50 text-emerald-700 outline-emerald-300",
  bundle: "bg-orange-50 text-orange-700 outline-orange-300",
  consultation: "bg-indigo-50 text-indigo-700 outline-indigo-300",
  donation: "bg-rose-50 text-rose-700 outline-rose-300",
  membership: "bg-amber-50 text-amber-700 outline-amber-300",
};

const STATUS_STYLES = {
  completed: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-gray-200 text-gray-700",
};

const money = (value) => {
  const n = Number(value || 0);
  const text = Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-$${text}` : `$${text}`;
};

// Staff pages show UTC only.
const utcDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const utcTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

const itemSummary = (items) => {
  if (!items.length) return "";
  const first = items[0];
  const name = first.quantity > 1 ? `${first.name} ×${first.quantity}` : first.name;
  return items.length > 1 ? `${name} + ${items.length - 1} more` : name;
};

const TypeBadge = ({ type }) => (
  <span
    className={`inline-block whitespace-nowrap px-2 py-0.5 rounded-md outline outline-1 outline-offset-[-1px] text-[11px] font-bold ${
      TYPE_STYLES[type] || "bg-gray-50 text-gray-700 outline-gray-300"
    }`}
  >
    {TYPE_LABELS[type] || type}
  </span>
);

const columns = [
  {
    id: "payment",
    header: "Payment",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="text-teal-700 font-bold whitespace-nowrap">{row.original.label}</span>
        <span className="text-gray-500 text-xs">{row.original.detail}</span>
      </div>
    ),
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div className="flex flex-col max-w-[220px]">
        <span className="text-neutral-950 font-semibold truncate">{row.original.customer_name}</span>
        <span className="text-gray-500 text-xs truncate">{row.original.customer_email}</span>
      </div>
    ),
  },
  {
    id: "items",
    header: "What was bought",
    cell: ({ row }) => (
      <div className="flex flex-col gap-1.5 max-w-[300px]">
        <span className="text-neutral-950 font-semibold truncate" title={itemSummary(row.original.items)}>
          {itemSummary(row.original.items)}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {row.original.types.map((t) => (
            <TypeBadge key={t} type={t} />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "amount",
    header: "Charged",
    cell: ({ row }) => {
      const { amount, discount, discount_labels: labels } = row.original;
      const hasDiscount = Number(discount) > 0;
      return (
        <div className="flex flex-col items-end">
          <span className="text-green-700 font-bold">{money(amount)}</span>
          {hasDiscount && (
            <span className="text-xs text-gray-500 whitespace-nowrap">
              <s>{money(Number(amount) + Number(discount))}</s>
              {" · "}
              <span className="text-amber-700 font-semibold">{labels.join(", ")}</span>
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <span
        className={`text-[11px] px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wide ${
          STATUS_STYLES[row.original.payment_status] || "bg-gray-100 text-gray-700"
        }`}
      >
        {row.original.payment_status}
      </span>
    ),
  },
  {
    id: "date",
    header: "Date (UTC)",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="flex items-center gap-1.5 text-neutral-950 font-semibold whitespace-nowrap">
          <Calendar className="size-3.5 text-teal-500" />
          {utcDate(row.original.date)}
        </span>
        <span className="text-gray-500 text-xs ml-5">{utcTime(row.original.date)}</span>
      </div>
    ),
  },
];

const DEFAULT_ORDER = columns.map((c) => c.id);
const DEFAULT_VISIBILITY = {};

const loadLayout = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // Keep saved order but tolerate columns added or removed since.
    const order = [
      ...(saved?.order || []).filter((id) => DEFAULT_ORDER.includes(id)),
    ];
    DEFAULT_ORDER.forEach((id) => {
      if (!order.includes(id)) order.push(id);
    });
    const visibility = Object.fromEntries(
      Object.entries(saved?.visibility || {}).filter(([id]) => DEFAULT_ORDER.includes(id)),
    );
    return { order, visibility: { ...DEFAULT_VISIBILITY, ...visibility } };
  } catch {
    return { order: DEFAULT_ORDER, visibility: DEFAULT_VISIBILITY };
  }
};

const SortableHeader = ({ header }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: header.column.id });

  return (
    <TableHead
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform && { ...transform, y: 0 }),
        transition,
        zIndex: isDragging ? 10 : undefined,
      }}
      className={`h-10 px-3 text-xs font-bold uppercase tracking-wide text-neutral-950 whitespace-nowrap bg-[#F8FAFC] ${
        header.column.id === "amount" ? "text-right" : ""
      } ${isDragging ? "opacity-80 shadow-md" : ""}`}
    >
      <div className={`flex items-center gap-1 ${header.column.id === "amount" ? "justify-end" : ""}`}>
        <button
          type="button"
          aria-label={`Drag to reorder ${header.column.id} column`}
          className="cursor-grab touch-none text-gray-400 hover:text-gray-700 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-3.5" />
        </button>
        {flexRender(header.column.columnDef.header, header.getContext())}
      </div>
    </TableHead>
  );
};

const SaleDetails = ({ sale }) => (
  <div className="flex flex-wrap gap-8 px-4 py-4">
    <div className="flex-[2_1_380px] min-w-0">
      <div className="grid grid-cols-[minmax(0,1fr)_60px_110px] gap-3 pb-2 border-b border-black/10 text-xs font-bold uppercase tracking-wide text-gray-500">
        <span>Item</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Price</span>
      </div>
      {sale.items.map((item, index) => (
        <div
          key={index}
          className="grid grid-cols-[minmax(0,1fr)_60px_110px] gap-3 py-2 border-b border-black/5 text-sm"
        >
          <span className="truncate">
            {item.name}{" "}
            <span className="text-xs text-gray-500">· {TYPE_LABELS[item.type] || item.type}</span>
          </span>
          <span className="text-right">×{item.quantity}</span>
          <span className="text-right">{money(item.price)}</span>
        </div>
      ))}
    </div>
    <div className="flex-[1_1_240px] flex flex-col gap-2 text-sm">
      {sale.breakdown.map((line) => (
        <div
          key={line.label}
          className={`flex justify-between gap-3 ${Number(line.amount) < 0 ? "text-amber-700" : "text-gray-700"}`}
        >
          <span>{line.label}</span>
          <span>{Number(line.amount) > 0 && line.label.startsWith("Shipping") ? "+" : ""}{money(line.amount)}</span>
        </div>
      ))}
      <div className="flex justify-between gap-3 pt-2 border-t border-black/10 font-bold">
        <span>Charged</span>
        <span>{money(sale.amount)}</span>
      </div>
      {sale.payment_reference && (
        <span className="text-xs text-gray-500 pt-1 break-all">Reference: {sale.payment_reference}</span>
      )}
      {sale.shipping_address && (
        <span className="text-xs text-gray-700 leading-relaxed">Ships to: {sale.shipping_address}</span>
      )}
    </div>
  </div>
);

const SalesTable = ({ data, isLoading, isError }) => {
  const [layout, setLayout] = useState(loadLayout);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ order: layout.order, visibility: layout.visibility }),
    );
  }, [layout]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(row.id),
    state: { columnOrder: layout.order, columnVisibility: layout.visibility },
    onColumnVisibilityChange: (updater) =>
      setLayout((prev) => ({
        ...prev,
        visibility:
          typeof updater === "function" ? updater(prev.visibility) : updater,
      })),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const visibleIds = table.getVisibleLeafColumns().map((c) => c.id);

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setLayout((prev) => ({
      ...prev,
      order: arrayMove(
        prev.order,
        prev.order.indexOf(active.id),
        prev.order.indexOf(over.id),
      ),
    }));
  };

  const resetLayout = () =>
    setLayout({ order: DEFAULT_ORDER, visibility: DEFAULT_VISIBILITY });

  const emptyMessage = isLoading
    ? "Loading sales..."
    : isError
      ? "Could not load sales. Please refresh the page and try again."
      : "No sales match your search and filters.";

  return (
    <>
      <div className="flex justify-end px-6 py-3 border-b border-black/10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Columns3 className="size-4" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Show columns</DropdownMenuLabel>
            {table.getAllLeafColumns().map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
                onSelect={(e) => e.preventDefault()}
              >
                {column.columnDef.header}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={resetLayout}>
              <RotateCcw className="size-4" />
              Reset layout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <Table>
          <TableHeader className="bg-[#F8FAFC]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                <TableHead className="w-12 bg-[#F8FAFC]">
                  <span className="sr-only">Details</span>
                </TableHead>
                <SortableContext
                  items={visibleIds}
                  strategy={horizontalListSortingStrategy}
                >
                  {headerGroup.headers.map((header) => (
                    <SortableHeader key={header.id} header={header} />
                  ))}
                </SortableContext>
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => {
                const open = openId === row.id;
                return (
                  <Fragment key={row.id}>
                    <TableRow
                      className={`border-black/10 ${open ? "bg-gray-50" : "hover:bg-gray-50/50"}`}
                    >
                      <TableCell className="px-3 py-2.5">
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`${open ? "Hide" : "Show"} details for ${row.original.label}`}
                          onClick={() => setOpenId(open ? null : row.id)}
                          className="size-8 flex items-center justify-center rounded-lg border border-black/10 bg-white text-gray-600 hover:text-gray-900"
                        >
                          <ChevronRight
                            className={`size-4 transition-transform ${open ? "rotate-90" : ""}`}
                          />
                        </button>
                      </TableCell>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-3 py-2.5 text-sm">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                    {open && (
                      <TableRow className="bg-gray-50 hover:bg-gray-50 border-black/10">
                        <TableCell colSpan={visibleIds.length + 1} className="p-0 whitespace-normal">
                          <SaleDetails sale={row.original} />
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={visibleIds.length + 1}
                  className="py-12 text-center text-gray-500"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DndContext>
    </>
  );
};

export default SalesTable;

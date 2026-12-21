"use client"

import { useMemo, useState } from "react"
import * as XLSX from "xlsx"
import type { VehicleRecord } from "@/lib/db/schema"
import { RecordList, formatTime } from "@/components/record-list"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { FileSpreadsheet, Search, LogIn, LogOut, X } from "lucide-react"

type Filter = "all" | "in" | "out"

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function RecordsView({ records }: { records: VehicleRecord[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "7days" | "custom">("all")
  const [customDate, setCustomDate] = useState("")
  const [makeFilter, setMakeFilter] = useState<string>("all")

  const makes = useMemo(() => {
    const unique = new Set<string>()
    for (const r of records) {
      if (r.make) unique.add(r.make)
    }
    return [...unique].sort((a, b) => a.localeCompare(b))
  }, [records])

  const filtered = records.filter((r) => {
    if (filter !== "all" && r.direction !== filter) return false

    if (makeFilter !== "all" && r.make !== makeFilter) return false

    if (dateFilter !== "all") {
      const created = new Date(r.createdAt)
      const now = new Date()
      if (dateFilter === "today" && !isSameDay(created, now)) return false
      if (dateFilter === "7days" && created < new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000))
        return false
      if (dateFilter === "custom") {
        if (!customDate) return false
        const [y, m, d] = customDate.split("-").map(Number)
        const picked = new Date(y, (m ?? 1) - 1, d ?? 1)
        if (!isSameDay(created, picked)) return false
      }
    }

    if (query) {
      const haystack = [r.plateNumber, r.make, r.model, r.color, r.vehicleType]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      if (!haystack.includes(query.toLowerCase())) return false
    }
    return true
  })

  const hasActiveFilters =
    filter !== "all" ||
    query !== "" ||
    makeFilter !== "all" ||
    dateFilter !== "all"

  const clearAllFilters = () => {
    setFilter("all")
    setQuery("")
    setMakeFilter("all")
    setDateFilter("all")
    setCustomDate("")
  }

  const exportToExcel = () => {
    const rows = filtered.map((r) => ({
      "Date & Time": formatTime(r.createdAt),
      Direction: r.direction === "out" ? "OUT" : "IN",
      "Plate Number": r.plateNumber ?? "",
      Type: r.vehicleType ?? "",
      Make: r.make ?? "",
      Model: r.model ?? "",
      Color: r.color ?? "",
      Description: r.description ?? "",
      Confidence: r.confidence ?? "",
    }))

    const worksheet = XLSX.utils.json_to_sheet(rows)
    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 10 },
      { wch: 14 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 10 },
      { wch: 40 },
      { wch: 12 },
    ]
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vehicle Log")
    const stamp = new Date().toISOString().slice(0, 10)
    XLSX.writeFile(workbook, `vehicle-log-${stamp}.xlsx`)
  }

  const filters: { key: Filter; label: string; icon?: typeof LogIn }[] = [
    { key: "all", label: "All" },
    { key: "in", label: "IN", icon: LogIn },
    { key: "out", label: "OUT", icon: LogOut },
  ]

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Total records</p>
            <p className="text-2xl font-bold text-foreground">{records.length}</p>
          </div>
          <Button onClick={exportToExcel} disabled={filtered.length === 0} className="h-12 text-base">
            <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            Export Excel
          </Button>
        </div>

        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plate, make, model, color..."
            className="h-11 pl-9 pr-9"
            aria-label="Search records"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={
                "flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-semibold transition-colors " +
                (filter === f.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary")
              }
            >
              {f.icon && <f.icon className="h-4 w-4" aria-hidden="true" />}
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={makeFilter}
            onChange={(e) => setMakeFilter(e.target.value)}
            aria-label="Filter by make"
            className="h-11 flex-1 rounded-lg border border-input bg-card px-3 text-base text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
          >
            <option value="all">All makes</option>
            {makes.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            {(
              [
                { key: "all", label: "Any date" },
                { key: "today", label: "Today" },
                { key: "7days", label: "7 days" },
              ] as const
            ).map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setDateFilter(d.key)}
                className={
                  "flex-1 rounded-lg border py-2 text-sm font-semibold transition-colors " +
                  (dateFilter === d.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary")
                }
              >
                {d.label}
              </button>
            ))
          }
          </div>
        </div>

        {dateFilter === "custom" ? (
          <Input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="h-11"
            aria-label="Pick a specific date"
          />
        ) : (
          <button
            type="button"
            onClick={() => setDateFilter("custom")}
            className="self-start text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
          >
            Pick a specific date
          </button>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="flex items-center gap-1.5 self-start rounded-lg px-1 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Clear filters ({filtered.length} of {records.length} shown)
          </button>
        )}
      </Card>

      {records.length === 0 && <RecordList records={filtered} />}

      {records.length > 0 && filtered.length === 0 && (
        <p className="rounded-xl border border-dashed border-border py-8 text-center text-muted-foreground">
          No records match your search or filters
        </p>
      )}

      {filtered.length > 0 && <RecordList records={filtered} />}
    </div>
  )
}

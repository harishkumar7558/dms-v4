// TableListToolBar

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Filter, X, Search, Settings2, LayoutGrid } from "lucide-react";
import DownloadPDF from "./DownloadPDF";

const TableListToolBar = ({
  columnFilters = [],
  setColumnFilters,
  columnValues = {},
  onClearFilters,
  tableRef,
  filteredData = [],
  visibleColumns = [],
  setVisibleColumns,
  allColumns = [],
  globalFilter,
  setGlobalFilter,
  badgeTitle = "Ticket List",
  // onViewAsCards,
  selectedRows = new Set(),
}) => {
  const [isColumnPopoverOpen, setIsColumnPopoverOpen] = useState(false);

  // Safely handle columnFilters whether it's an array or object
  const activeFilterCount = Array.isArray(columnFilters)
    ? columnFilters.filter(filter =>
      filter.value && filter.value.length > 0
    ).length
    : Object.values(columnFilters).filter(value =>
      value && value.size > 0
    ).length;

  const formatHeader = (key) =>
    key
      .replace(/[_-]/g, " ")
      .split(" ")
      .map((word, i) =>
        i === 0
          ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          : word.toLowerCase()
      )
      .join(" ");

  return (
    // <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 bg-white dark:bg-gray-900 rounded-lg border">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between">

      <div className="flex flex-col sm:flex-row justify-between gap-3 w-full">
        <div className="flex gap-2 w-full">
          {/* Clear Filters Button */}
          <Button
            variant="outline"
            onClick={onClearFilters}
            className="gap-2 flex-shrink-0 border dark:border-gray-300 border-gray-400"
          >
            <Filter className="h-4 w-4" />
            <span className="text-xs">Clear Filters</span>

            {activeFilterCount > 0 && (
              <Badge
                variant="secondary"
                className="ml-1 px-1.5 bg-blue-500 text-white rounded-full text-xs"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          {/* View as Cards Button
          <Button
            variant="outline"
            onClick={onViewAsCards}
            className="flex items-center gap-2"
          >
            <LayoutGrid className="h-4 w-4" />
            View As Cards
          </Button> */}

          {/* Global Search */}
          <div className="relative sm:w-[100px] md:w-[240px] lg:w-[340px] w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search records..."
              value={globalFilter || ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10 min-w-0 sm:w-[100px] md:w-[240px]  lg:w-[340px] w-full text-xs border-b dark:border-gray-300 border-gray-400 truncate"
            />
            {globalFilter && (
              <button
                onClick={() => setGlobalFilter("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-row gap-2 items-start sm:items-center justify-start sm:justify-end w-full sm:w-auto">
          {/* Column Visibility Control */}
          <Popover
            open={isColumnPopoverOpen}
            onOpenChange={setIsColumnPopoverOpen}
          >
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 border dark:border-gray-300 border-gray-400 rounded-lg"
              >
                <Settings2 className="h-4 w-4" />
                <span>View</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-56 p-2"
              align="end"
              style={{ pointerEvents: "auto" }}
            >
              <div className="max-h-64 overflow-y-auto space-y-1">
                {allColumns.map((col) => (
                  <div key={col} className="flex items-center gap-2">
                    <Checkbox
                      checked={visibleColumns.includes(col)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          // Add column while maintaining order
                          const newColumns = [...visibleColumns, col].sort((a, b) => {
                            const indexA = allColumns.indexOf(a);
                            const indexB = allColumns.indexOf(b);
                            return indexA - indexB;
                          });
                          setVisibleColumns(newColumns);
                        } else {
                          setVisibleColumns(prev => prev.filter((c) => c !== col));
                        }
                      }}
                    />
                    <Label className="text-sm">{formatHeader(col)}</Label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* Download PDF/Excel */}
          <DownloadPDF
            badgeTitle={badgeTitle}
            tableRef={tableRef}
            // dataToExport={filteredData}
            visibleColumns={visibleColumns}
            formatHeader={formatHeader}
            selectedRows={selectedRows}
            filteredData={filteredData}
          />
        </div>
      </div>
    </div>
  );
};

export default TableListToolBar;
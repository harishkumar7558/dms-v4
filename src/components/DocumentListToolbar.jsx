import { useEffect, useState } from "react";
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
import {
  Filter,
  X,
  Search,
  Settings2,
  LayoutGrid,
  ChevronLeft,
  Clock,
  FilePlus2,
  History,
} from "lucide-react";
import DownloadPDF from "@/components/DownloadPDF";
import { useNavigate } from "react-router-dom";
import TimeRangeSelector2 from "./TimeRangeSelector2";

const DocumentListToolbar = ({
  columnFilters = [],
  setColumnFilters,
  columnValues = {},
  onClearFilters,
  tableRef,
  filteredData = [],
  visibleColumns = [],
  setVisibleColumns,
  globalFilter,
  setGlobalFilter,
  badgeTitle = "Document List",
  onViewAsCards,
  selectedRows = new Set(),
  handleTimeRangeChange,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  locationState,
  handleShowHistory,
  handleFormRef,
}) => {
  useEffect(() => {
    if (locationState?.categoryName) {
      setGlobalFilter(locationState?.categoryName);
    }
  }, [locationState]);
  const [isColumnPopoverOpen, setIsColumnPopoverOpen] = useState(false);
  const navigate = useNavigate();

  // Safely handle columnFilters whether it's an array or object
  const activeFilterCount = Array.isArray(columnFilters)
    ? columnFilters.filter((filter) => filter.value && filter.value.length > 0)
        .length
    : Object.values(columnFilters).filter((value) => value && value.size > 0)
        .length;

  const formatHeader = (key) =>
    key
      .replace(/[_-]/g, " ")
      .split(" ")
      .map((word, i) =>
        i === 0
          ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          : word.toLowerCase(),
      )
      .join(" ");

  return (
    // <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 bg-white dark:bg-gray-900 rounded-lg border">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 w-full">
        <div className="flex gap-1 w-full relative">
          <Button
            variant="outline"
            onClick={(e) => {
              navigate(`/`);
            }}
            className="flex items-center h-8 gap-2 "
            title="Back To Dashboard"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {/* Clear Filters Button */}

          {/* Global Search */}
          <div className="relative w-full sm:w-70">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search records..."
              value={globalFilter || ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10 w-full h-8 text-xs border-b dark:border-gray-300 border-gray-400 truncate"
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

          <Button
            variant="outline"
            onClick={onClearFilters}
            className="gap-2 h-8 flex-shrink-0 border dark:border-gray-300 border-gray-400 relative"
            title="Clear all filters"
          >
            <Filter className="h-4 w-4" />

            {activeFilterCount > 0 && (
              <Badge
                variant="secondary"
                className="ml-1 px-2 bg-blue-500 text-white rounded-full text-xs absolute top-[-8px] right-[-8px]"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          {/* View as Cards Button */}
          <Button
            variant="outline"
            onClick={onViewAsCards}
            className="flex items-center gap-2 h-8"
            title="View as Cards"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            onClick={handleShowHistory}
            className="flex items-center gap-2 h-8"
            title="Show History"
          >
            <History className="h-4 w-4" />
          </Button>

          {!locationState?.userName &&
          !locationState?.category &&
          !locationState?.verified &&
          !locationState?.assigned &&
          !locationState?.inProgress &&
          !locationState?.completed ? (
            <div className="" data-tour="time-range">
              <TimeRangeSelector2
                onFilterChange={handleTimeRangeChange}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
            </div>
          ) : (
            <Badge className="text-sm p-2 border border-cyan-500 bg-gradient-to-r from-cyan-500 to-blue-500 text-transparent bg-clip-text font-semibold">
              Filtered By - {globalFilter}
            </Badge>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between sm:justify-end w-full sm:w-auto">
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
                {Object.keys(columnValues || {}).map((col) => (
                  <div key={col} className="flex items-center gap-2">
                    <Checkbox
                      checked={visibleColumns.includes(col)}
                      onCheckedChange={(checked) => {
                        setVisibleColumns((prev) =>
                          checked
                            ? [...prev, col]
                            : prev.filter((c) => c !== col),
                        );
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

          <Button
            variant={"outline"}
            onClick={() => handleFormRef.current.showModal()}
            data-tour="add-document"
            className="h-8 text-blue-900 bg-transparent border-blue-500 cursor-pointer hover:bg-blue-600 hover:text-white"
          >
            Add Document <FilePlus2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DocumentListToolbar;

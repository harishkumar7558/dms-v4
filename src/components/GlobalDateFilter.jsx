import { useState, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, X } from "lucide-react";
import { format, subDays, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";

const GlobalDateFilter = ({ selectedFilter, onDateFilterChange, dateFilter }) => {
  const [isCustomDateFilterOpen, setIsCustomDateFilterOpen] = useState(false);
  const [tempDateFilter, setTempDateFilter] = useState({
    from: dateFilter.from,
    to: dateFilter.to,
  });

  // Format date for input fields
  const formatDateForInput = (date) => {
    if (!date) return "";
    return format(date, "yyyy-MM-dd");
  };

  // Clear date filter
  const clearDateFilter = useCallback(() => {
    setTempDateFilter({ from: null, to: null });
    onDateFilterChange({ from: null, to: null }, "All");
    setIsCustomDateFilterOpen(false);
  }, [onDateFilterChange]);

  // Apply custom date filter
  const applyDateFilter = useCallback(() => {
    onDateFilterChange(
      { from: tempDateFilter.from, to: tempDateFilter.to },
      "Custom"
    );
    setIsCustomDateFilterOpen(false);
  }, [tempDateFilter, onDateFilterChange]);

  // Handle date filter change
  const handleDateFilterChange = useCallback(
    (value) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (value === "All") {
        onDateFilterChange({ from: null, to: null }, "All");
        setTempDateFilter({ from: null, to: null });
        setIsCustomDateFilterOpen(false);
      } else if (value === "More ...") {
        setIsCustomDateFilterOpen(true);
        setTempDateFilter({ from: dateFilter.from, to: dateFilter.to });
      } else {
        let fromDate;
        switch (value) {
          case "Past 7 Days":
            fromDate = subDays(today, 7);
            break;
          case "Past 30 Days":
            fromDate = subDays(today, 30);
            break;
          case "Past 90 Days":
            fromDate = subDays(today, 90);
            break;
          default:
            fromDate = null;
        }
        const newFilter = { from: fromDate, to: today };
        onDateFilterChange(newFilter, value);
        setTempDateFilter(newFilter);
        setIsCustomDateFilterOpen(false);
      }
    },
    [onDateFilterChange, dateFilter]
  );

  // Check if date filter is active
  const isDateFilterActive = selectedFilter !== "All" && selectedFilter !== "More ...";

  return (
    <div className="flex items-center gap-3 relative">
      <Select value={selectedFilter} onValueChange={handleDateFilterChange}>
        <SelectTrigger className="w-[180px] border-gray-200 focus:ring-indigo-500">
          <SelectValue placeholder="Select date filter" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All</SelectItem>
          <SelectItem value="Past 7 Days">Past 7 Days</SelectItem>
          <SelectItem value="Past 30 Days">Past 30 Days</SelectItem>
          <SelectItem value="Past 90 Days">Past 90 Days</SelectItem>
          <SelectItem value="More ...">More ...</SelectItem>
        </SelectContent>
      </Select>
      {isCustomDateFilterOpen && (
        <div className="absolute top-full right-0 mt-2 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-80 dark:bg-gray-900 dark:border-gray-700">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Select Custom Date Range</h4>
              {isDateFilterActive && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearDateFilter}
                  className="h-8 px-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium mb-1 block">
                  Start Date
                </label>
                <Input
                  type="date"
                  value={formatDateForInput(tempDateFilter.from)}
                  onChange={(e) => {
                    const date = e.target.value ? parseISO(e.target.value) : null;
                    setTempDateFilter((prev) => ({ ...prev, from: date }));
                  }}
                  className="rounded-md border text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">
                  End Date
                </label>
                <Input
                  type="date"
                  value={formatDateForInput(tempDateFilter.to)}
                  onChange={(e) => {
                    const date = e.target.value ? parseISO(e.target.value) : null;
                    setTempDateFilter((prev) => ({ ...prev, to: date }));
                  }}
                  className="rounded-md border text-xs"
                />
              </div>
            </div>
             {tempDateFilter.from || tempDateFilter.to ? (
              <div className="text-xs text-gray-500 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded">
                <p>Selected range:</p>
                <p className="font-medium">
                  {tempDateFilter.from ? format(tempDateFilter.from, "PPP") : "Any"} -{" "}
                  {tempDateFilter.to ? format(tempDateFilter.to, "PPP") : "Any"}
                </p>
              </div>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCustomDateFilterOpen(false)}
                className="h-8 px-4 text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={applyDateFilter}
                className="h-8 px-4 bg-indigo-600 text-white hover:bg-indigo-700"
                disabled={!tempDateFilter.from && !tempDateFilter.to}
              >
                Apply
              </Button>
            </div>
           
          </div>
        </div>
      )}
      {isDateFilterActive && (
        <Badge variant="secondary" className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-gradient-to-r from-indigo-600 to-blue-600 rounded-full shadow-md hover:shadow-lg transition-all duration-300 ease-in-out">
          <Calendar className="w-3 h-3 mr-1" />
          Date Filter:{" "}
          {selectedFilter === "Custom"
            ? `${dateFilter.from ? format(dateFilter.from, "MMM dd, yyyy") : "Any"} - ${
                dateFilter.to ? format(dateFilter.to, "MMM dd, yyyy") : "Any"
              }`
            : selectedFilter}
        </Badge>
      )}
    </div>
  );
};

export default GlobalDateFilter;
// TimeRangeSelector.jsx
import { useState, useEffect } from "react";
import { Calendar, CalendarDays, X, Check } from "lucide-react";

const TimeSet = ({ data, onFilterChange }) => {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showCustomPopup, setShowCustomPopup] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filteredData, setFilteredData] = useState(data);

  // Parse date string to Date object
  const parseDateString = (dateStr) => {
    if (!dateStr) return null;
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        return new Date(`${parts[1]} ${parts[0]}, ${parts[2]}`);
      }
      return new Date(dateStr);
    } catch {
      return null;
    }
  };

  // Filter data based on selected time range
  const filterData = (filterType) => {
    let filtered = [...data];
    const now = new Date();

    switch (filterType) {
      case "7days": {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        filtered = data.filter((item) => {
          const itemDate = parseDateString(item.date);
          return itemDate && itemDate >= sevenDaysAgo && itemDate <= now;
        });
        break;
      }
      case "30days": {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        filtered = data.filter((item) => {
          const itemDate = parseDateString(item.date);
          return itemDate && itemDate >= thirtyDaysAgo && itemDate <= now;
        });
        break;
      }
      case "90days": {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        filtered = data.filter((item) => {
          const itemDate = parseDateString(item.date);
          return itemDate && itemDate >= ninetyDaysAgo && itemDate <= now;
        });
        break;
      }
      case "custom": {
        if (startDate && endDate) {
          const start = new Date(startDate);
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);

          filtered = data.filter((item) => {
            const itemDate = parseDateString(item.date);
            return itemDate && itemDate >= start && itemDate <= end;
          });
        }
        break;
      }
      default:
        // "all" - no filter
        break;
    }

    setFilteredData(filtered);
    setSelectedFilter(filterType);

    // Notify parent component
    if (onFilterChange) {
      onFilterChange(filtered);
    }
  };

  // Apply custom date filter
  const applyCustomFilter = () => {
    if (startDate && endDate && new Date(startDate) <= new Date(endDate)) {
      filterData("custom");
      setShowCustomPopup(false);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedFilter("all");
    setStartDate("");
    setEndDate("");
    setFilteredData(data);

    if (onFilterChange) {
      onFilterChange(data);
    }
  };

  // Initialize with all data
  useEffect(() => {
    if (onFilterChange) {
      onFilterChange(data);
    }
  }, []);

  const filterButtons = [
    { id: "all", label: "All", days: null, icon: Calendar },
    { id: "7days", label: "Past 7 Days", days: 7, icon: Calendar },
    { id: "30days", label: "Past 30 Days", days: 30, icon: Calendar },
    { id: "90days", label: "Past 90 Days", days: 90, icon: Calendar },
  ];

  return (
    <div className="w-full">
      {/* Filter Buttons */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Filter by Date Range
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Showing {filteredData.length} of {data.length} records
            </p>
          </div>

          <button
            onClick={resetFilters}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {filterButtons.map((button) => (
            <FilterButton
              key={button.id}
              button={button}
              isSelected={selectedFilter === button.id}
              onClick={() => filterData(button.id)}
            />
          ))}

          <button
            onClick={() => setShowCustomPopup(true)}
            className={`p-3 rounded-lg border transition-all duration-200 flex flex-col items-center justify-center gap-1 ${
              selectedFilter === "custom"
                ? "bg-purple-500 border-purple-500 text-white shadow-md"
                : "bg-white border-gray-300 text-gray-700 hover:border-purple-400 hover:shadow-sm"
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span className="text-sm font-medium">Custom</span>
            <span className="text-xs opacity-75">Select dates</span>
          </button>
        </div>

        {/* Active Filter Indicator */}
        {selectedFilter !== "all" && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Active:{" "}
                    <span className="capitalize">
                      {selectedFilter === "custom"
                        ? `Custom Range (${startDate} to ${endDate})`
                        : selectedFilter.replace("days", " Days")}
                    </span>
                  </p>
                </div>
              </div>
              <Check className="w-4 h-4 text-blue-500" />
            </div>
          </div>
        )}
      </div>

      {/* Custom Date Popup */}
      {showCustomPopup && (
        <CustomDatePopup
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onApply={applyCustomFilter}
          onClose={() => setShowCustomPopup(false)}
        />
      )}
    </div>
  );
};

// Filter Button Sub-component
const FilterButton = ({ button, isSelected, onClick }) => {
  const Icon = button.icon;

  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-lg border transition-all duration-200 flex flex-col items-center justify-center gap-1 ${
        isSelected
          ? "bg-blue-500 border-blue-500 text-white shadow-md"
          : "bg-white border-gray-300 text-gray-700 hover:border-blue-300 hover:shadow-sm"
      }`}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium">{button.label}</span>
      {button.days && (
        <span className="text-xs opacity-75">{button.days} days</span>
      )}
    </button>
  );
};

// Custom Date Popup Sub-component
const CustomDatePopup = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-white" />
              <h3 className="text-lg font-bold text-white">
                Custom Date Range
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 p-1 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Validation */}
          {startDate && endDate && new Date(startDate) > new Date(endDate) && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">
                End date must be after start date
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onApply}
            disabled={
              !startDate || !endDate || new Date(startDate) > new Date(endDate)
            }
            className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
              !startDate || !endDate || new Date(startDate) > new Date(endDate)
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-purple-500 text-white hover:bg-purple-600"
            }`}
          >
            Apply Filter
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimeSet;

// src/components/DataTable/ExcelFilter.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronDown, Search } from "lucide-react";

const ExcelFilter = ({ column, columnValues, columnFilters, setColumnFilters }) => {
  const [searchFilter, setSearchFilter] = useState("");
  const [filterMode, setFilterMode] = useState("checkbox");
  const [operator, setOperator] = useState("=");
  const [filterValue, setFilterValue] = useState("");
  const [tempSelectedValues, setTempSelectedValues] = useState(new Set());
  const [sortOrder, setSortOrder] = useState("asc");
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState("bottom-right");
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  const values = columnValues[column] || [];
  const selectedValues = columnFilters[column] || new Set();

  // Determine dropdown placement
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      if (rect.left > viewportWidth / 2) setPosition("bottom-left");
      else setPosition("bottom-right");
    }
  }, [isOpen]);

  // Sorting logic (A→Z / Z→A)
  const sortedValues = [...values].sort((a, b) => {
    const aNum = parseFloat(a);
    const bNum = parseFloat(b);
    if (!isNaN(aNum) && !isNaN(bNum))
      return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
    const comparison = a.localeCompare(b);
    return sortOrder === "asc" ? comparison : -comparison;
  });

  // Search filter logic
  const filteredValues = sortedValues.filter((value) =>
    value.toLowerCase().includes(searchFilter.toLowerCase())
  );

  // Checkbox selection states
  const isAllSelected = tempSelectedValues.size === values.length;
  const isIndeterminate =
    tempSelectedValues.size > 0 && tempSelectedValues.size < values.length;

  // Close filter when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target))
        setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Open filter dropdown
  const handleToggle = (e) => {
    e.stopPropagation();
    if (!isOpen) setTempSelectedValues(new Set(selectedValues));
    setIsOpen(!isOpen);
  };

  // Checkbox filter selection
  const handleTempFilterChange = useCallback((value, checked) => {
    setTempSelectedValues((prev) => {
      const newSet = new Set(prev);
      if (checked) newSet.add(value);
      else newSet.delete(value);
      return newSet;
    });
  }, []);

  const handleTempSelectAll = useCallback(
    (checked) => {
      if (checked) setTempSelectedValues(new Set(values));
      else setTempSelectedValues(new Set());
    },
    [values]
  );

  // Apply checkbox filter
  const handleApplyFilter = useCallback(
    (e) => {
      e.stopPropagation();
      if (setColumnFilters) {
        setColumnFilters((prev) => ({
          ...prev,
          [column]: new Set(tempSelectedValues),
        }));
      }
      setIsOpen(false);
    },
    [column, setColumnFilters, tempSelectedValues]
  );

  // Cancel filter
  const handleCancelFilter = useCallback(
    (e) => {
      e.stopPropagation();
      setTempSelectedValues(new Set(selectedValues));
      setSearchFilter("");
      setIsOpen(false);
    },
    [selectedValues]
  );

  // Advanced filter logic
  const applyAdvancedFilter = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (!filterValue.trim()) return;

      const matchingValues = new Set();
      values.forEach((itemValue) => {
        let match = false;
        switch (operator) {
          case "=":
            match = itemValue === filterValue;
            break;
          case "!=":
            match = itemValue !== filterValue;
            break;
          case "contains":
            match = itemValue.toLowerCase().includes(filterValue.toLowerCase());
            break;
          case "startsWith":
            match = itemValue
              .toLowerCase()
              .startsWith(filterValue.toLowerCase());
            break;
          case "endsWith":
            match = itemValue.toLowerCase().endsWith(filterValue.toLowerCase());
            break;
          case "in":
            match = filterValue
              .split(",")
              .map((v) => v.trim())
              .includes(itemValue);
            break;
          case "notIn":
            match = !filterValue
              .split(",")
              .map((v) => v.trim())
              .includes(itemValue);
            break;
          default:
            match = true;
        }
        if (match) matchingValues.add(itemValue);
      });

      if (setColumnFilters) {
        setColumnFilters((prev) => ({ ...prev, [column]: matchingValues }));
      }
      setIsOpen(false);
    },
    [column, setColumnFilters, filterValue, operator, values]
  );

  const resetAdvancedFilter = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setFilterValue("");
      setOperator("=");
      if (setColumnFilters) {
        setColumnFilters((prev) => ({ ...prev, [column]: new Set(values) }));
      }
    },
    [column, setColumnFilters, values]
  );

  const handleFilterClick = useCallback((e) => e.stopPropagation(), []);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={buttonRef}
          variant="ghost"
          size="sm"
          onClick={handleToggle}
          className={`h-6 w-6 p-0 hover:bg-muted ${
            selectedValues.size < values.length ? "text-blue-600" : ""
          }`}
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        ref={dropdownRef}
        className={`absolute mt-1 w-80 bg-gray-200 dark:bg-slate-900 border border-gray-400 dark:border-gray-700 rounded-lg shadow-lg z-[9999] ${
          position === "bottom-left" ? "right-0" : "left-0"
        }`}
        style={{ maxWidth: "calc(100vw - 20px)" }}
      >
        {/* Header Buttons */}
        <div
          className="p-2 border-b border-gray-200 dark:border-gray-700"
          onClick={handleFilterClick}
        >
          <div className="flex gap-1 mb-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFilterMode("checkbox");
              }}
              className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
                filterMode === "checkbox"
                  ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                  : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
              }`}
            >
              Checkbox Filter
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFilterMode("advanced");
              }}
              className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
                filterMode === "advanced"
                  ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                  : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
              }`}
            >
              Advanced Filter
            </button>
          </div>

          {/* Sort Buttons */}
          <div className="flex gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSortOrder("asc");
              }}
              className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
                sortOrder === "asc"
                  ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                  : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
              }`}
            >
              A→Z
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSortOrder("desc");
              }}
              className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
                sortOrder === "desc"
                  ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                  : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
              }`}
            >
              Z→A
            </button>
          </div>

          {/* Search Box */}
          {filterMode === "checkbox" && (
            <div className="relative mt-2">
              <Search className="absolute left-2 top-2 h-3 w-3 text-gray-800 dark:text-white pointer-events-none" />
              <input
                type="text"
                placeholder="Search values..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                onClick={handleFilterClick}
                className="w-full pl-7 h-7 text-sm text-gray-800 dark:text-white border dark:border-gray-300 border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        {/* Filter Content */}
        {filterMode === "checkbox" ? (
          <>
            <div
              className="p-2 border-b border-gray-400 dark:border-gray-700"
              onClick={handleFilterClick}
            >
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={`select-all-${column}`}
                  checked={isAllSelected}
                  ref={(el) => el && (el.indeterminate = isIndeterminate)}
                  onChange={(e) => handleTempSelectAll(e.target.checked)}
                  className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor={`select-all-${column}`}
                  className="text-xs text-gray-800 dark:text-white font-medium"
                >
                  Select All
                </label>
              </div>
            </div>

            <div className="max-h-32 overflow-y-auto" onClick={handleFilterClick}>
              {filteredValues.length === 0 ? (
                <div className="p-3 text-xs text-center text-gray-800 dark:text-white">
                  ❌ Sorry, no matching data found.
                </div>
              ) : (
                filteredValues.map((value) => (
                  <div
                    key={value}
                    className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <input
                      type="checkbox"
                      id={`${column}-${value}`}
                      checked={tempSelectedValues.has(value)}
                      onChange={(e) =>
                        handleTempFilterChange(value, e.target.checked)
                      }
                      className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label
                      htmlFor={`${column}-${value}`}
                      className="text-xs text-gray-800 dark:text-white flex-1 cursor-pointer truncate"
                      title={value}
                    >
                      {value}
                    </label>
                  </div>
                ))
              )}
            </div>

            <div
              className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2"
              onClick={handleFilterClick}
            >
              <button
                onClick={handleApplyFilter}
                className="flex-1 h-8 text-sm bg-black text-white dark:bg-white dark:text-black rounded hover:bg-blue-600 transition-colors"
              >
                OK
              </button>
              <button
                onClick={handleCancelFilter}
                className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          // Advanced Filter Section
          <div className="p-3 space-y-3" onClick={handleFilterClick}>
            <div>
              <label className="text-sm font-medium mb-1 block">Operator</label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="=">Equal (=)</option>
                <option value="!=">Not Equal (!=)</option>
                <option value="contains">Contains</option>
                <option value="startsWith">Starts With</option>
                <option value="endsWith">Ends With</option>
                <option value="in">In (comma separated)</option>
                <option value="notIn">Not In (comma separated)</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Value</label>
              <input
                type="text"
                placeholder={
                  operator === "in" || operator === "notIn"
                    ? "value1, value2, value3"
                    : "Enter value..."
                }
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && applyAdvancedFilter(e)}
                className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={applyAdvancedFilter}
                disabled={!filterValue.trim()}
                className="flex-1 h-8 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Apply
              </button>
              <button
                onClick={resetAdvancedFilter}
                className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Reset
              </button>
            </div>

            {/* Preview Section */}
            <div className="border-t border-gray-300 dark:border-gray-700 pt-3">
              <label className="text-xs font-medium text-gray-500">
                Preview ({operator} "{filterValue}") :
              </label>
              <div className="max-h-24 overflow-y-auto mt-1 text-xs">
                {values
                  .filter((itemValue) => {
                    switch (operator) {
                      case "=":
                        return itemValue === filterValue;
                      case "!=":
                        return itemValue !== filterValue;
                      case "contains":
                        return itemValue
                          .toLowerCase()
                          .includes(filterValue.toLowerCase());
                      case "startsWith":
                        return itemValue
                          .toLowerCase()
                          .startsWith(filterValue.toLowerCase());
                      case "endsWith":
                        return itemValue
                          .toLowerCase()
                          .endsWith(filterValue.toLowerCase());
                      case "in":
                        return filterValue
                          .split(",")
                          .map((v) => v.trim())
                          .includes(itemValue);
                      case "notIn":
                        return !filterValue
                          .split(",")
                          .map((v) => v.trim())
                          .includes(itemValue);
                      default:
                        return true;
                    }
                  })
                  .slice(0, 10)
                  .map((value, idx) => (
                    <div key={idx} className="text-gray-500 py-0.5 truncate">
                      {value}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default ExcelFilter;
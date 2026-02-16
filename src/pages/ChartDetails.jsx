import { callSoapService } from "@/api/callSoapService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useChatbot } from "@/contexts/ChatbotContext";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  ArrowLeft,
  BarChart3,
  ChevronDown,
  Download,
  Filter,
  Printer,
  Search,
  Settings2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";

export default function ChartDetails(props) {
  const location = useLocation();
  const navigate = useNavigate();
  const { chatbotData } = useChatbot();
  const { userData } = useAuth();
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [detailData, setDetailData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [columnFilters, setColumnFilters] = useState({});
  const [columnValues, setColumnValues] = useState({});
  const tableRef = useRef();

  // Get passed data from navigation state
  const {
    dashboardId,
    chartNo,
    chartTitle,
    selectedCategory,
    filterField,
    filterValue,
    xAxisFields,
    yAxisFields,
    filterContext,
  } = props || location.state || {};

  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const badgeTitle = chartTitle || "Chart Details";
  const currencySymbol = userData?.companyCurrSymbol || "$";

  useEffect(() => {
    if (dashboardId && chartNo) {
      fetchDetailData();
    }
  }, [dashboardId, chartNo, selectedCategory, filterField, filterValue]);

  useEffect(() => {
    if (detailData.length > 0) {
      // Define preferred column order based on your requirements
      const preferredOrder = [
        "EMP_NO",
        "EMP_NAME",
        "DESIGNATION",
        "DEPARTMENT_NAME",
        "NATIONALITY",
        "WORK_CATEGORY",
        "DATE_OF_JOIN",
        "BASIC_SALARY",
        "GROSS_SALARY",
        "EMP_COUNT"
      ];

      const firstItem = detailData[0];
      const allKeys = Object.keys(firstItem);

      // Sort keys based on preferred order, then alphabetically for others
      const sortedKeys = [
        ...preferredOrder.filter(key => allKeys.includes(key)),
        ...allKeys
          .filter(key => !preferredOrder.includes(key))
          .sort()
      ];

      setVisibleColumns(sortedKeys);

      // Extract unique values for each column
      const values = {};
      Object.keys(firstItem).forEach((key) => {
        const uniqueValues = [
          ...new Set(
            detailData.map((item) => {
              const value = String(item[key] || "");
              return value;
            })
          ),
        ].sort((a, b) => {
          // Sort values: numbers first (numerically), then strings (alphabetically)
          const aNum = parseFloat(a);
          const bNum = parseFloat(b);

          if (!isNaN(aNum) && !isNaN(bNum)) {
            return aNum - bNum;
          }
          if (!isNaN(aNum)) return -1;
          if (!isNaN(bNum)) return 1;
          return a.localeCompare(b);
        });

        values[key] = uniqueValues;
      });

      setColumnValues(values);

      // FIX: Initialize column filters with NO values selected (empty Set)
      const initialFilters = {};
      Object.keys(values).forEach((key) => {
        initialFilters[key] = new Set(); // Empty Set instead of all values
      });
      setColumnFilters(initialFilters);
    }
  }, [detailData]);

  const getFilteredData = () => {
    let result = detailData;

    // Apply search term filter
    if (searchTerm.trim()) {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      result = result.filter((item) => {
        return Object.values(item).some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(lowercasedSearchTerm)
        );
      });
    }

    // Apply column filters (Excel-like)
    if (Object.keys(columnFilters).length > 0) {
      result = result.filter((item) => {
        return Object.entries(columnFilters).every(
          ([column, selectedValues]) => {
            if (!selectedValues || selectedValues.size === 0) return true;

            let itemValue = String(item[column] || "");
            return selectedValues.has(itemValue);
          }
        );
      });
    }

    return result;
  };

  const convertDotNetDate = (value) => {
    if (typeof value === "string") {
      const match = value.match(/\/Date\((\d+)\)\//);
      if (match) {
        const timestamp = parseInt(match[1], 10);
        const date = new Date(timestamp);
        const options = { day: "numeric", month: "long", year: "numeric" };
        return date.toLocaleDateString("en-GB", options);
      }
    }
    return value;
  };

  const transformDotNetDates = (data) => {
    if (Array.isArray(data)) {
      return data.map(transformDotNetDates);
    } else if (typeof data === "object" && data !== null) {
      const transformed = {};
      Object.entries(data).forEach(([key, value]) => {
        if (typeof value === "string") {
          transformed[key] = convertDotNetDate(value);
        } else if (typeof value === "object") {
          transformed[key] = transformDotNetDates(value);
        } else {
          transformed[key] = value;
        }
      });
      return transformed;
    }
    return data;
  };

  const fetchDetailData = async () => {
    setLoading(true);
    try {
      const chartID = {
        DashBoardID: dashboardId,
        ChartNo: chartNo,
        FilterParameters: "",
      };
      const rawData = await callSoapService(
        userData.clientURL,
        "BI_GetDashboard_Chart_Data",
        chartID
      );

      console.log("Raw chart data for details:", rawData);

      if (rawData && rawData.length > 0) {
        const inputJSONData = JSON.stringify(rawData);

        if (selectedCategory && xAxisFields && xAxisFields.length > 0) {
          const categoryValues = selectedCategory.split(",");
          let filterConditions = [];

          xAxisFields.forEach((field, index) => {
            if (categoryValues[index] && categoryValues[index].trim() !== "") {
              const cleanValue = categoryValues[index]
                .trim()
                .replace(/'/g, "''");
              filterConditions.push(`[${field}] = '${cleanValue}'`);
            }
          });

          const filterCondition =
            filterConditions.length > 0 ? filterConditions.join(",") : "";

          if (filterCondition && filterCondition.trim() !== "") {
            const jsonDataID = {
              inputJSONData: inputJSONData
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;"),
              FilterCondition: filterCondition,
              groupColumns: "",
              summaryColumns: "",
            };

            try {

              if (chatbotData.afilteredAiData) {
                if (Array.isArray(chatbotData.afilteredAiData)) {
                  setDetailData(chatbotData.afilteredAiData);
                }
                else {
                  setDetailData(chatbotData.afilteredAiData);

                }


              }
              else {
                const detailedData = await callSoapService(
                  userData.clientURL,
                  "Data_Group_JSONValues",
                  jsonDataID
                );

                if (detailedData && Array.isArray(detailedData) && detailedData.length > 0) {
                  setDetailData(transformDotNetDates(detailedData));
                } else {
                  const clientFilteredData = applyClientSideFilter(
                    rawData,
                    xAxisFields,
                    categoryValues
                  );
                  setDetailData(transformDotNetDates(clientFilteredData));
                }
              }

            } catch (apiError) {
              console.error("Server-side filtering failed:", apiError);
              const clientFilteredData = applyClientSideFilter(
                rawData,
                xAxisFields,
                categoryValues
              );
              setDetailData(transformDotNetDates(clientFilteredData));
            }
          } else {
            setDetailData(transformDotNetDates(rawData));
          }
        } else {
          setDetailData(transformDotNetDates(rawData));
        }
      } else {
        console.log("No raw data available");
        setDetailData([]);
      }
    } catch (error) {
      console.error("Failed to fetch chart detail data", error);
      try {
        const chartID = {
          DashBoardID: dashboardId,
          ChartNo: chartNo,
          FilterParameters: "",
        };
        const fallbackData = await callSoapService(
          userData.clientURL,
          "BI_GetDashboard_Chart_Data",
          chartID
        );
        setDetailData(fallbackData || []);
      } catch (fallbackError) {
        console.error("Fallback data fetch also failed", fallbackError);
        setDetailData([]);
      }
    } finally {
      setLoading(false);
    }
  };

  console.log("visible columns", visibleColumns);

  const applyClientSideFilter = (data, xFields, categoryValues) => {
    if (!data || !xFields || !categoryValues) return data;

    return data.filter((row) => {
      return xFields.every((field, index) => {
        if (!categoryValues[index] || categoryValues[index].trim() === "")
          return true;
        const rowValue = String(row[field] || "").trim();
        const filterValue = String(categoryValues[index] || "").trim();
        return rowValue === filterValue;
      });
    });
  };

  const formatFieldName = (fieldName) => {
    return fieldName
      .replace(/[_-]/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const isNumericField = (fieldName, sampleData) => {
    if (!sampleData) return false;
    const value = sampleData[fieldName];
    if (value === null || value === undefined || value === "") return false;

    if (typeof value === "number") return true;

    if (typeof value === "string") {
      const cleanValue = value.replace(/[,$\s]/g, "");
      const numValue = Number(cleanValue);
      return !isNaN(numValue) && isFinite(numValue);
    }

    return false;
  };

  const formatValue = (value, fieldName = "") => {
    if (value === null || value === undefined) return "";

    if (
      typeof value === "string" &&
      !isNumericField(fieldName, { [fieldName]: value })
    ) {
      return value;
    }

    const numValue =
      typeof value === "number"
        ? value
        : Number(String(value).replace(/[,$\s]/g, ""));

    if (isNaN(numValue) || !isFinite(numValue)) {
      return String(value);
    }

    const currencyKeywords = [
      "salary",
      "amount",
      "cost",
      "value",
      "total",
      "price",
      "currency",
    ];
    const fieldNameStr = String(fieldName || "").toLowerCase();
    const shouldShowCurrency = currencyKeywords.some((keyword) =>
      fieldNameStr.includes(keyword)
    );

    const isINR = userData?.companyCurrIsIndianStandard === false;
    const prefix = shouldShowCurrency ? `${currencySymbol} ` : "";

    if (isINR) {
      return `${prefix}${numValue.toLocaleString("en-IN")}`;
    } else {
      return `${prefix}${numValue.toLocaleString()}`;
    }
  };

  const formatDate = (value) => {
    if (!value) return "";
    if (typeof value === "string") {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    }
    return value;
  };

  const filteredData = getFilteredData();
  const totalRecords = filteredData.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const ExcelFilter = ({ column }) => {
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

    useEffect(() => {
      if (isOpen && buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;

        if (rect.left > viewportWidth / 2) {
          setPosition("bottom-left");
        } else {
          setPosition("bottom-right");
        }
      }
    }, [isOpen]);

    const sortedValues = [...values].sort((a, b) => {
      const aNum = parseFloat(a);
      const bNum = parseFloat(b);

      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
      }

      const comparison = a.localeCompare(b);
      return sortOrder === "asc" ? comparison : -comparison;
    });

    const filteredValues = sortedValues.filter((value) =>
      value.toLowerCase().includes(searchFilter.toLowerCase())
    );

    const isAllSelected = tempSelectedValues.size === values.length;
    const isIndeterminate =
      tempSelectedValues.size > 0 && tempSelectedValues.size < values.length;

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target)
        ) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
          document.removeEventListener("mousedown", handleClickOutside);
      }
    }, [isOpen]);

    const handleToggle = (e) => {
      e.stopPropagation();
      if (!isOpen) {
        setTempSelectedValues(new Set(selectedValues));
      }
      setIsOpen(!isOpen);
    };

    const handleTempFilterChange = (value, checked) => {
      setTempSelectedValues((prev) => {
        const newSet = new Set(prev);
        if (checked) {
          newSet.add(value);
        } else {
          newSet.delete(value);
        }
        return newSet;
      });
    };

    const handleTempSelectAll = (checked) => {
      if (checked) {
        setTempSelectedValues(new Set(values));
      } else {
        setTempSelectedValues(new Set());
      }
    };

    const handleApplyFilter = (e) => {
      e.stopPropagation();
      setColumnFilters((prev) => ({
        ...prev,
        [column]: new Set(tempSelectedValues),
      }));
      setIsOpen(false);
    };

    const handleCancelFilter = (e) => {
      e.stopPropagation();
      setTempSelectedValues(new Set(selectedValues));
      setSearchFilter("");
      setIsOpen(false);
    };

    const applyAdvancedFilter = (e) => {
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

        if (match) {
          matchingValues.add(itemValue);
        }
      });

      setColumnFilters((prev) => ({
        ...prev,
        [column]: matchingValues,
      }));
      setIsOpen(false);
    };

    const resetAdvancedFilter = (e) => {
      if (e) e.stopPropagation();
      setFilterValue("");
      setOperator("=");
      setColumnFilters((prev) => ({
        ...prev,
        [column]: new Set(), // Empty Set instead of all values
      }));
    };

    const handleFilterClick = (e) => {
      e.stopPropagation();
    };

    return (
      <div className="relative" ref={dropdownRef} onClick={handleFilterClick}>
        <Button
          ref={buttonRef}
          variant="ghost"
          size="sm"
          onClick={handleToggle}
          className={`h-6 w-6 p-0 hover:bg-muted ${selectedValues.size < values.length ? "text-blue-600" : ""
            }`}
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""
              }`}
          />
        </Button>

        {isOpen && (

          <div
            className={`fixed mt-1 w-80 bg-gray-200 dark:bg-slate-900 border border-gray-400 dark:border-gray-700 rounded-lg shadow-lg z-[9999] max-h-[300px] overflow-auto ${position === "bottom-left" ? "right-0" : "left-0"
              }`}
            style={{
              maxWidth: "min(400px, calc(100vw - 40px))",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Filter content - same as before */}
            <div className="p-2 border-b border-gray-200 dark:border-gray-700" onClick={handleFilterClick}>
              <div className="flex gap-1 mb-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setFilterMode("checkbox"); }}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${filterMode === "checkbox"
                    ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                    : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
                    }`}
                >
                  Checkbox Filter
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setFilterMode("advanced"); }}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${filterMode === "advanced"
                    ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                    : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
                    }`}
                >
                  Advanced Filter
                </button>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setSortOrder("asc"); }}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${sortOrder === "asc"
                    ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                    : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
                    }`}
                >
                  A→Z
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setSortOrder("desc"); }}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${sortOrder === "desc"
                    ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                    : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
                    }`}
                >
                  Z→A
                </button>
              </div>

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

            {filterMode === "checkbox" ? (
              <>
                <div className="p-2 border-b border-gray-400 dark:border-gray-700" onClick={handleFilterClick}>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`select-all-${column}`}
                      checked={isAllSelected}
                      ref={(el) => { if (el) el.indeterminate = isIndeterminate; }}
                      onChange={(e) => handleTempSelectAll(e.target.checked)}
                      className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`select-all-${column}`} className="text-xs text-gray-800 dark:text-white font-medium">
                      Select All
                    </label>
                  </div>
                </div>

                <div className="max-h-20 overflow-y-auto" onClick={handleFilterClick}>
                  {filteredValues.length === 0 ? (
                    <div className="p-3 text-xs text-gray-800 dark:text-white text-center">No items found</div>
                  ) : (
                    filteredValues.map((value) => (
                      <div key={value} className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700">
                        <input
                          type="checkbox"
                          id={`${column}-${value}`}
                          checked={tempSelectedValues.has(value)}
                          onChange={(e) => handleTempFilterChange(value, e.target.checked)}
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

                <div className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2" onClick={handleFilterClick}>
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
              <>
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
                      placeholder={operator === "in" || operator === "notIn" ? "value1, value2, value3" : "Enter value..."}
                      value={filterValue}
                      onChange={(e) => setFilterValue(e.target.value)}
                      onKeyPress={(e) => { if (e.key === "Enter") applyAdvancedFilter(e); }}
                      className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={applyAdvancedFilter}
                      disabled={!filterValue.trim()}
                      className="flex-1 h-8 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Apply Filter
                    </button>
                    <button
                      onClick={resetAdvancedFilter}
                      className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Reset
                    </button>
                  </div>

                  {filterValue.trim() && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                      <label className="text-xs font-medium text-gray-500">
                        Preview ({operator} "{filterValue}"):
                      </label>
                      <div className="max-h-24 overflow-y-auto mt-1 text-xs">
                        {values
                          .filter((itemValue) => {
                            switch (operator) {
                              case "=": return itemValue === filterValue;
                              case "!=": return itemValue !== filterValue;
                              case "contains": return itemValue.toLowerCase().includes(filterValue.toLowerCase());
                              case "startsWith": return itemValue.toLowerCase().startsWith(filterValue.toLowerCase());
                              case "endsWith": return itemValue.toLowerCase().endsWith(filterValue.toLowerCase());
                              case "in": return filterValue.split(",").map((v) => v.trim()).includes(itemValue);
                              case "notIn": return !filterValue.split(",").map((v) => v.trim()).includes(itemValue);
                              default: return true;
                            }
                          })
                          .slice(0, 10)
                          .map((value, idx) => (
                            <div key={idx} className="text-gray-500 py-0.5">{value}</div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const calculateColumnTotals = () => {
    if (filteredData.length === 0) return {};

    const totals = {};
    const sampleData = filteredData[0];

    visibleColumns.forEach((field) => {
      if (isNumericField(field, sampleData)) {
        totals[field] = filteredData.reduce((sum, row) => {
          const value = row[field];
          const numValue =
            typeof value === "number"
              ? value
              : Number(String(value).replace(/[,$\s]/g, ""));
          return sum + (isNaN(numValue) ? 0 : numValue);
        }, 0);
      }
    });

    return totals;
  };

  const columnTotals = calculateColumnTotals();

  const clearAllFilters = () => {
    // FIX: Reset all filters to show ALL values (empty Sets)
    const resetFilters = {};
    Object.keys(columnValues).forEach((key) => {
      resetFilters[key] = new Set(); // Empty Set
    });
    setColumnFilters(resetFilters);
    setSearchTerm("");
    setSelectedRows(new Set());
    setCurrentPage(1);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    Object.entries(columnFilters).forEach(([column, selectedValues]) => {
      // FIX: Only count if there are actually selected values
      if (selectedValues && selectedValues.size > 0) {
        count++;
      }
    });
    return count;
  };
  const exportToPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      const exportData = selectedRows.size > 0
        ? filteredData.filter((_, idx) => selectedRows.has(idx))
        : filteredData;

      if (!exportData || exportData.length === 0) {
        setIsGeneratingPDF(false);
        return;
      }
      // Define missing variables
      const ROWS_PER_PAGE = 50;
      const containerWidth = 800;
      const totalTableWidth = containerWidth;

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
        compress: true,
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const totalPages = Math.ceil(exportData.length / ROWS_PER_PAGE);

      // Reuse/create your header/table/footer builders but operate on exportData & visibleColumns
      const createHeaderContent = () => {
        const headerContainer = document.createElement("div");
        headerContainer.style.width = `${containerWidth}px`;
        headerContainer.style.padding = "15px";
        headerContainer.style.backgroundColor = "white";
        headerContainer.style.boxSizing = "border-box";
        headerContainer.style.color = "#000";
        headerContainer.style.fontFamily = "Arial, sans-serif";

        const header = document.createElement("div");
        header.style.display = "flex";
        header.style.flexDirection = "column";
        header.style.alignItems = "center";
        header.style.borderBottom = "1px solid #e0e0e0";
        header.style.paddingBottom = "12px";

        const topRow = document.createElement("div");
        topRow.style.display = "flex";
        topRow.style.justifyContent = "space-between";
        topRow.style.alignItems = "flex-start";
        topRow.style.width = "100%";
        topRow.style.marginBottom = "10px";

        const leftColumn = document.createElement("div");
        leftColumn.style.flex = "0 0 auto";
        leftColumn.style.display = "flex";
        leftColumn.style.alignItems = "flex-start";
        if (userData?.companyLogo) {
          const companyLogo = document.createElement("img");
          companyLogo.src = userData.companyLogo.startsWith("data:")
            ? userData.companyLogo
            : `data:image/jpeg;base64,${userData.companyLogo}`;
          companyLogo.style.width = "120px";
          companyLogo.style.height = "40px";
          companyLogo.style.objectFit = "cover";
          leftColumn.appendChild(companyLogo);
        }

        topRow.appendChild(leftColumn);

        const rightColumn = document.createElement("div");
        rightColumn.style.flex = "0 0 auto";
        rightColumn.style.textAlign = "right";
        rightColumn.style.display = "flex";
        rightColumn.style.flexDirection = "column";
        rightColumn.style.alignItems = "flex-end";

        const companyTitle = document.createElement("h3");
        companyTitle.textContent = userData?.companyName || "Company Name";
        companyTitle.style.fontSize = "14px";
        companyTitle.style.fontWeight = "bold";
        companyTitle.style.margin = "0 0 3px 0";
        companyTitle.style.color = "#1e40af";

        rightColumn.appendChild(companyTitle);
        topRow.appendChild(rightColumn);
        header.appendChild(topRow);

        const titleRow = document.createElement("div");
        titleRow.style.textAlign = "center";
        titleRow.style.width = "100%";

        const pdfTitle = document.createElement("h3");
        pdfTitle.textContent = badgeTitle;
        pdfTitle.style.fontSize = "16px";
        pdfTitle.style.fontWeight = "bold";
        pdfTitle.style.margin = "0";
        pdfTitle.style.color = "black";
        titleRow.appendChild(pdfTitle);
        header.appendChild(titleRow);

        if (selectedCategory) {
          const filterRow = document.createElement("div");
          filterRow.style.textAlign = "center";
          filterRow.style.width = "100%";
          const filterInfo = document.createElement("p");
          filterInfo.textContent = `- Filtered by: ${selectedCategory}`;
          filterInfo.style.fontSize = "12px";
          filterInfo.style.margin = "4px 0 0 0";
          filterInfo.style.color = "#666";
          filterInfo.style.fontStyle = "italic";
          filterRow.appendChild(filterInfo);
          header.appendChild(filterRow);
        }

        headerContainer.appendChild(header);
        return headerContainer;
      };

      const createTableForPage = (pageData) => {
        const tableContainer = document.createElement("div");
        tableContainer.style.width = `${containerWidth}px`;
        tableContainer.style.padding = "15px";
        tableContainer.style.backgroundColor = "white";
        tableContainer.style.boxSizing = "border-box";
        tableContainer.style.color = "#000";
        tableContainer.style.fontFamily = "Arial, sans-serif";

        const table = document.createElement("table");
        table.style.width = "100%";
        table.style.borderCollapse = "collapse";
        table.style.fontSize = "11px";

        // header
        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        // use visibleColumns (if defined) or all keys of first row
        const cols =
          visibleColumns && visibleColumns.length > 0
            ? visibleColumns
            : Object.keys(pageData[0] || {});

        cols.forEach((key) => {
          const th = document.createElement("th");
          th.textContent = formatFieldName(key);
          th.style.padding = "6px";
          th.style.border = "1px solid #d0d0d0";
          th.style.fontWeight = "bold";
          th.style.fontSize = "12px";
          th.style.whiteSpace = "nowrap";
          headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);
        table.appendChild(thead);

        // body
        const tbody = document.createElement("tbody");
        pageData.forEach((row) => {
          const tr = document.createElement("tr");
          cols.forEach((key) => {
            const td = document.createElement("td");
            const cellValue = key.toLowerCase().includes("date")
              ? formatDate(row[key])
              : formatValue(row[key], key);
            td.textContent = cellValue != null ? String(cellValue) : "";
            td.style.padding = "4px";
            td.style.border = "1px solid #d0d0d0";
            td.style.fontSize = "10px";
            td.style.whiteSpace = "nowrap";
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        tableContainer.appendChild(table);
        return tableContainer;
      };

      const createFooter = (pageNumber) => {
        const footerContainer = document.createElement("div");
        footerContainer.style.width = `${containerWidth}px`;
        footerContainer.style.padding = "15px";
        footerContainer.style.boxSizing = "border-box";
        footerContainer.style.fontFamily = "Arial, sans-serif";
        footerContainer.style.color = "#666";
        const footer = document.createElement("div");
        footer.style.display = "flex";
        footer.style.justifyContent = "space-between";
        footer.style.alignItems = "center";
        const currentDate = new Date();
        footer.appendChild(
          document.createTextNode(
            `Generated on: ${currentDate.toLocaleString()}`
          )
        );
        const pageInfo = document.createElement("div");
        pageInfo.textContent = `Page ${pageNumber} of ${totalPages}`;
        footer.appendChild(pageInfo);
        footerContainer.appendChild(footer);
        return footerContainer;
      };

      // --- 3) Create pages from exportData (NOT filteredData)
      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
        const start = (pageNumber - 1) * ROWS_PER_PAGE;
        const end = start + ROWS_PER_PAGE;
        const pageData = exportData.slice(start, end);

        // Skip if no rows on this page (prevents blank pages)
        if (!pageData || pageData.length === 0) continue;

        const tempContainer = document.createElement("div");
        tempContainer.style.position = "fixed";
        tempContainer.style.left = "-9999px";
        tempContainer.style.top = "0";

        tempContainer.appendChild(createHeaderContent());
        tempContainer.appendChild(createTableForPage(pageData));
        tempContainer.appendChild(createFooter(pageNumber));

        document.body.appendChild(tempContainer);

        const canvas = await html2canvas(tempContainer, {
          scale: 2,
          logging: false,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          width: containerWidth,
        });

        if (pageNumber > 1) pdf.addPage();

        const imgData = canvas.toDataURL("image/png");
        const marginTop = 8;
        const marginSide = 8;
        const marginBottom = 8;
        const maxWidth = pdfWidth - marginSide * 2;
        const maxHeight = pdfHeight - marginTop - marginBottom;
        const canvasAspectRatio = canvas.width / canvas.height;
        const pageAspectRatio = maxWidth / maxHeight;
        let finalWidth, finalHeight;
        if (canvasAspectRatio > pageAspectRatio) {
          finalWidth = maxWidth;
          finalHeight = maxWidth / canvasAspectRatio;
        } else {
          finalHeight = maxHeight;
          finalWidth = maxHeight * canvasAspectRatio;
        }
        const centerX = (pdfWidth - finalWidth) / 2;
        pdf.addImage(
          imgData,
          "PNG",
          centerX,
          marginTop,
          finalWidth,
          finalHeight,
          undefined,
          "SLOW"
        );

        // cleanup
        document.body.removeChild(tempContainer);
      }


      pdf.save(`${badgeTitle.replace(/\s+/g, "_")}.pdf`);
      setIsGeneratingPDF(false);
    } catch (err) {
      console.error("Error exporting to PDF:", err);
      setIsGeneratingPDF(false);
    }
  };

  const handleDownloadExcel = () => {
    const rowsToExport = selectedRows.size > 0
      ? filteredData.filter((_, idx) => selectedRows.has(idx))
      : filteredData;

    const formattedData = rowsToExport.map((item) => {
      const formattedItem = {};
      visibleColumns.forEach((key) => {
        formattedItem[key] = key.toLowerCase().includes("date")
          ? formatDate(item[key])
          : item[key];
      });
      return formattedItem;
    });

    const ws = XLSX.utils.json_to_sheet(formattedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Chart Data");
    XLSX.writeFile(
      wb,
      `${(chartTitle || "chart_details").replace(/[^a-z0-9]/gi, "_")}.xlsx`
    );
  };

  const exportData = () => {
    if (filteredData.length === 0) return;

    const headers = visibleColumns;
    const csvContent = [
      headers.join(","),
      ...filteredData.map((row) =>
        headers
          .map((header) => {
            const value = row[header];
            if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value || "";
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(chartTitle || "chart_details").replace(/\s+/g, "_")}_data.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const sampleData = detailData.length > 0 ? detailData[0] : {};

  if (loading) {
    return (
      <div className="container mx-auto p-4 max-w-7xl">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading chart details...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  const isNumericValue = (value) => {
    if (value === null || value === undefined) return false;
    const cleaned = String(value).replace(/[$,\s,₹,٬٬,٬,٫]/g, "").trim();
    return cleaned !== "" && !isNaN(cleaned);
  };

  return (
    <div className="container mx-auto p-2 max-w-7xl space-y-6">
      {/* Header */}
      <div className="space-y-1 flex justify-between items-center">
        <h1 className="text-xl font-bold tracking-tight">
          <div className="flex flex-col gap-1 md-flex md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              {chartTitle || "Chart Details"}
            </div>
            {selectedCategory && (
              <p className="text-sm text-muted-foreground mt-1">
                - Filtered by: {selectedCategory}
              </p>
            )}
          </div>
        </h1>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex md:flex-row flex-col justify-between gap-3 w-full">
          <div className="flex gap-2 w-full">
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                className="gap-2 flex-shrink-0 border dark:border-gray-300 border-gray-400"
                onClick={clearAllFilters}
              >
                <Filter className="h-4 w-4" />
                <span className="text-xs">Clear Filters</span>
                {getActiveFilterCount() > 0 && (
                  <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs">
                    {getActiveFilterCount()}
                  </span>
                )}
              </Button>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  type="search"
                  className="pl-8 w-full text-xs border dark:border-gray-300 border-gray-400"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  disabled={filteredData.length === 0}
                  className="flex items-center gap-2 text-xs border dark:border-gray-300 border-gray-400 rounded-lg"
                >
                  <Settings2 className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only">View</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2 pointer-events-auto" align="end">
                <div className="max-h-64 overflow-y-auto space-y-1">
                  {detailData.length > 0 &&
                    // visibleColumns.map((col) => (
                    Object.keys(detailData[0]).map((col) => (
                      <div key={col} className="flex items-center gap-2">

                        <Checkbox
                          id={`col-${col}`}
                          checked={visibleColumns.includes(col)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              // Add column back in its original order
                              const allColumns = Object.keys(detailData[0]);
                              const columnIndex = allColumns.indexOf(col);
                              const newVisibleColumns = [...visibleColumns];

                              if (columnIndex >= 0) {
                                // Insert at original position
                                newVisibleColumns.splice(columnIndex, 0, col);
                                // Remove duplicates
                                setVisibleColumns([...new Set(newVisibleColumns)]);
                              } else {
                                // If not in original list, add to end
                                setVisibleColumns([...visibleColumns, col]);
                              }
                            } else {
                              // Remove column
                              setVisibleColumns(prev => prev.filter((c) => c !== col));
                            }
                          }}
                        />
                        <Label htmlFor={`col-${col}`} className="text-sm">
                          {formatFieldName(col)}
                        </Label>
                      </div>
                    ))}
                </div>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button disabled={filteredData.length === 0}>
                  <Download className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only">Download</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-2 pointer-events-auto" align="end">
                <div className="space-y-1">
                  <Button
                    variant="ghost"
                    onClick={exportToPDF}
                    disabled={filteredData.length === 0 || isGeneratingPDF}
                    className="w-full justify-start gap-2"
                  >
                    <Printer className="h-4 w-4" />
                    {isGeneratingPDF ? "Generating..." : "Print PDF"}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleDownloadExcel}
                    disabled={filteredData.length === 0}
                    className="w-full justify-start gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Export Excel
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardContent className="p-0 border dark:border-gray-300 border-gray-400 rounded-lg">
          {paginatedData.length > 0 ? (
            <>

              <div className="overflow-auto max-h-[50vh] max-w-[90vw] relative">
                <table className="w-full border text-sm text-left">
                  <thead className="bg-slate-100 border font-sans text-gray-700 dark:text-gray-400 font-semibold dark:bg-slate-800 sticky top-0 z-10">
                    <tr>
                      {visibleColumns.map((field) => {
                        // Detect if the column contains numeric values
                        const sampleValue = paginatedData?.find(r => r[field] !== null && r[field] !== undefined)?.[field];
                        const isNumberHeader =
                          typeof sampleValue === "number" || (!isNaN(sampleValue) && sampleValue !== "");

                        return (
                          <th
                            key={field}
                            className={`p-2 whitespace-nowrap border text-left`}
                          // ${isNumberHeader ? "text-right pr-5" : "text-left"}
                          >
                            <div className={`flex items-center gap-1 ${isNumberHeader ? "justify-end" : "justify-between"}`}>
                              <span>{formatFieldName(field)}</span>

                              <div onClick={(e) => e.stopPropagation()}>
                                <ExcelFilter
                                  column={field}
                                  columnValues={columnValues}
                                  setColumnFilters={setColumnFilters}
                                />
                              </div>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td
                          colSpan={visibleColumns.length}
                          className="p-4 text-center text-muted-foreground"
                        >
                          No data found
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((row, index) => (
                        <tr key={index} className="hover:bg-muted/50">
                          {visibleColumns.map((field) => {
                            const value = row[field];

                            if (field === "EMP_NO") {
                              return (
                                <td
                                  key={field}
                                  className="p-2 border text-xs font-normal whitespace-nowrap text-center"
                                >
                                  {value}
                                </td>
                              );
                            }
                            const isNumber = typeof value === "number" || (!isNaN(value) && value !== "");

                            return (
                              <td
                                key={field}
                                className={`p-2 border text-xs font-normal whitespace-nowrap ${isNumber
                                  ? "text-right font-mono font-semibold pr-5"
                                  : "text-left font-sans"
                                  }`}
                              >
                                {isNumber
                                  ? Number(value).toFixed(2).toLocaleString()
                                  : value ?? "-"}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>

                  {/* ================= TOTAL ROW ================= */}
                  {paginatedData.length > 0 && (
                    <tfoot>
                      <tr className="bg-slate-200 border-t font-bold dark:bg-slate-700">
                        {visibleColumns.map((field, index) => {
                          const isNumeric = paginatedData.some(row =>
                            row[field] !== null &&
                            row[field] !== undefined &&
                            !isNaN(Number(row[field]))
                          );

                          const total = isNumeric
                            ? paginatedData.reduce((acc, row) => acc + (Number(row[field]) || 0), 0)
                            : null;

                          return (
                            <td
                              key={field}
                              className={`p-2 pr-5 whitespace-nowrap font-bold ${isNumeric ? "text-right font-mono" : "text-left"
                                }`}
                            >
                              {index === 0
                                ? "TOTAL"
                                : isNumeric
                                  ? total.toFixed(2).toLocaleString()
                                  : ""
                              }
                            </td>
                          );
                        })}
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>



              {/* Pagination */}
              <CardFooter className="border-t dark:border-gray-300 border-gray-400 px-3 py-1">
                <div className="flex flex-col md:flex-row items-center justify-between w-full gap-4">
                  <div className="text-xs text-muted-foreground">
                    Showing{" "}
                    <span className="font-medium">{startIndex + 1}</span>{" "}
                    to{" "}
                    <span className="font-medium">
                      {Math.min(endIndex, filteredData.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium">{filteredData.length}</span>{" "}
                    entries
                  </div>

                  <div className="flex items-center gap-2 sm:flex-row flex-col justify-between sm:whitespace-nowrap whitespace-wrap space-x-6 lg:space-x-8">
                    <div className="flex items-center space-x-2">
                      <p className="text-xs font-medium">Rows per page</p>
                      <Select
                        value={`${itemsPerPage}`}
                        onValueChange={(value) => {
                          setItemsPerPage(Number(value));
                          setCurrentPage(1);
                        }}
                      >
                        <SelectTrigger className="h-6 w-[70px] border dark:border-gray-300 border-gray-400">
                          <SelectValue placeholder={itemsPerPage} />
                        </SelectTrigger>
                        <SelectContent side="top">
                          {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                            <SelectItem key={pageSize} value={`${pageSize}`}>
                              {pageSize}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={prevPage}
                        disabled={currentPage === 1}
                        className="h-6 w-6 p-0"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </Button>

                      <div className="text-xs">
                        Page {currentPage} of {totalPages}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={nextPage}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className="h-6 w-6 p-0"
                      >
                        <ArrowLeft className="h-3 w-3 rotate-180" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardFooter>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Filter className="h-12 w-12 mb-4" />
              <p className="text-lg mb-2">No Data Found</p>
              <p className="text-sm text-center">
                {searchTerm
                  ? "No records match your search criteria"
                  : "No data available for the selected filters"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

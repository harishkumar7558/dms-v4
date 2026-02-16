// src/components/DataTable/DataTable.jsx
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  createContext,
  useContext,
} from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, Filter, Settings2, ChevronLeft } from "lucide-react";
import ExcelFilter from "./ExcelFilter";
import DownloadPDF from "./DownloadPDF";
import TimeRangeSelector from "@/components/TimeRangeSelector";

// === CONTEXT ===
const DataTableContext = createContext();

export const useDataTable = () => {
  const context = useContext(DataTableContext);
  if (!context) throw new Error("useDataTable must be used within DataTable");
  return context;
};

// Format date function (copied from your original code)
const formatDate = (date) => {
  if (!date) return "";

  const regex = /\/Date\((\d+)\)\//;
  const match = String(date).match(regex);

  if (match) {
    const timestamp = parseInt(match[1], 10);
    const dateObj = new Date(timestamp);
    return dateObj
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/ /g, "-");
  }

  const parsedDate = new Date(date);
  return isNaN(parsedDate.getTime())
    ? date
    : parsedDate
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");
};

// === PROVIDER & LOGIC ===
const DataTableProvider = ({
  children,
  rawData,
  defaultHiddenColumns = [],
  badgeTitle = "Data Table",
  fromDashboard = false,
  onBackToDashboard,
  enableRowSelection = true,
  searchCategoryField = null,
  initialFilterDays = "365",
  initialGlobalFilter = "",
}) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [columnFilters, setColumnFilters] = useState({});
  const [columnValues, setColumnValues] = useState({});
  const [globalFilter, setGlobalFilter] = useState(initialGlobalFilter);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filterDays, setFilterDays] = useState(initialFilterDays);
  const [columnTypes, setColumnTypes] = useState({});

  // Handle initial filter state changes
  useEffect(() => {
    if (initialGlobalFilter !== globalFilter) {
      setGlobalFilter(initialGlobalFilter);
    }
  }, [initialGlobalFilter]);

  useEffect(() => {
    if (initialFilterDays !== filterDays) {
      setFilterDays(initialFilterDays);
    }
  }, [initialFilterDays]);

  // Initialize columns & filters
  useEffect(() => {
    if (!rawData.length) {
      setVisibleColumns([]);
      setColumnValues({});
      setColumnFilters({});
      setColumnTypes({});
      return;
    }

    const allCols = Object.keys(rawData[0]);
    const visible = allCols.filter((c) => !defaultHiddenColumns.includes(c));
    setVisibleColumns(visible);

    const values = {};
    const filters = {};
    const types = {};

    allCols.forEach((col) => {
      const unique = [
        ...new Set(
          rawData.map((r) => {
            const val = r[col] ?? "";
            return col.toLowerCase().includes("date") ||
              col.toLowerCase().includes("expiry")
              ? formatDate(val)
              : String(val);
          })
        ),
      ].sort((a, b) => {
        const aN = parseFloat(a),
          bN = parseFloat(b);
        if (!isNaN(aN) && !isNaN(bN)) return aN - bN;
        return a.toString().localeCompare(b);
      });
      values[col] = unique;
      filters[col] = new Set(unique);

      // Determine column type (like original)
      types[col] = col.toLowerCase().includes("date")
        ? "date"
        : isNumericColumn(col, rawData)
        ? "numeric"
        : "text";
    });

    setColumnValues(values);
    setColumnFilters(filters);
    setColumnTypes(types);
    setData(rawData);
  }, [rawData, defaultHiddenColumns]);

  // Numeric column detection (from original)
  const isNumericValue = (value) => {
    if (value === null || value === undefined || value === "") return false;
    return !isNaN(parseFloat(value)) && isFinite(value);
  };

  const isNumericColumn = (key, dataArray) => {
    if (!dataArray.length) return false;

    const lowerKey = key.toLowerCase();
    const numericKeywords = [
      "amount",
      "price",
      "cost",
      "qty",
      "quantity",
      "total",
      "rate",
      "count",
    ];
    const isKeywordMatch = numericKeywords.some((kw) => lowerKey.includes(kw));
    if (!isKeywordMatch) return false;

    const numericCount = dataArray.reduce((count, row) => {
      const value = row[key];
      return isNumericValue(value) ? count + 1 : count;
    }, 0);

    return numericCount / dataArray.length > 0.7;
  };

  // Enhanced filtering logic (like original)
  useEffect(() => {
    let result = data;

    // Global search with category field support
    if (globalFilter) {
      const term = globalFilter.toLowerCase();
      result = result.filter(
        (row) =>
          Object.values(row).some((v) =>
            String(v).toLowerCase().includes(term)
          ) ||
          (searchCategoryField &&
            row[searchCategoryField] &&
            String(row[searchCategoryField]).toLowerCase().includes(term))
      );
    }

    // Column filters
    if (Object.keys(columnFilters).length) {
      result = result.filter((row) =>
        Object.entries(columnFilters).every(([col, set]) => {
          if (!set || set.size === 0) return true;
          const val = col.toLowerCase().includes("date")
            ? formatDate(row[col])
            : String(row[col] ?? "");
          return set.has(val);
        })
      );
    }

    // Date range (like original)
    if (filterDays && filterDays !== "365") {
      const now = new Date();
      let start,
        end = now;

      if (typeof filterDays === "object" && filterDays.type === "custom") {
        start = new Date(filterDays.startDate);
        end = new Date(filterDays.endDate);
      } else {
        const days = parseInt(filterDays, 10);
        start = new Date(now);
        start.setDate(now.getDate() - days);
      }
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      result = result.filter((row) =>
        Object.keys(row).some((k) => {
          if (!k.toLowerCase().includes("date")) return false;
          const d = new Date(row[k]);
          return d >= start && d <= end;
        })
      );
    }

    setFilteredData(result);
    setCurrentPage(1);
  }, [data, globalFilter, columnFilters, filterDays, searchCategoryField]);

  // Pagination with proper indices (like original)
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const resetFilters = useCallback(() => {
    const reset = {};
    Object.keys(columnValues).forEach(
      (k) => (reset[k] = new Set(columnValues[k]))
    );
    setColumnFilters(reset);
    setGlobalFilter("");
    setSelectedRows(new Set());
    setFilterDays("365");
  }, [columnValues]);

  const value = {
    data,
    filteredData: filteredData,
    paginated: currentItems,
    visibleColumns,
    setVisibleColumns,
    columnFilters,
    setColumnFilters,
    columnValues,
    columnTypes,
    globalFilter,
    setGlobalFilter,
    selectedRows,
    setSelectedRows,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalPages,
    filterDays,
    setFilterDays,
    resetFilters,
    badgeTitle,
    fromDashboard,
    onBackToDashboard,
    enableRowSelection,
    indexOfFirstItem,
  };

  return (
    <DataTableContext.Provider value={value}>
      {children}
    </DataTableContext.Provider>
  );
};

// === TOOLBAR ===
const DataTableToolbar = ({ tableRef }) => {
  const {
    globalFilter,
    setGlobalFilter,
    visibleColumns,
    setVisibleColumns,
    columnValues,
    columnFilters,
    resetFilters,
    filterDays,
    setFilterDays,
    selectedRows,
    filteredData,
    badgeTitle,
    fromDashboard,
    onBackToDashboard,
  } = useDataTable();

  const allColumns = Object.keys(columnValues);
  const activeFilterCount = Object.values(columnFilters).filter(
    (set, i) => set.size < columnValues[allColumns[i]]?.length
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
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b">
      <div className="flex flex-col sm:flex-row justify-between gap-3 w-full">
        {/* FIXED: Added proper responsive flex layout */}
        <div className="flex gap-2 w-full">
          <Button
            variant="outline"
            onClick={resetFilters}
            className="gap-2 flex-shrink-0 border dark:border-gray-300 border-gray-400"
          >
            <Filter className="h-4 w-4" />
            <span className="text-xs">Clear Filters</span>
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1 px-1.5">
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          <div className="relative w-full sm:w-70">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search records..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10 w-full text-xs border-b dark:border-gray-300 border-gray-400 truncate"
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

          {fromDashboard && onBackToDashboard && (
            <Button
              variant="outline"
              className="flex items-center gap-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50 transition-colors duration-200"
              onClick={onBackToDashboard}
            >
              <ChevronLeft className="w-4 h-4" /> Back To Dashboard
            </Button>
          )}
        </div>

        {/* FIXED: Moved TimeRangeSelector and buttons to proper responsive container */}
        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between sm:justify-end w-full sm:w-auto">
          <TimeRangeSelector onFilterChange={setFilterDays} />

          <div className="flex gap-2">
            <Popover>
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
                  {Object.keys(columnValues).map((col) => (
                    <div key={col} className="flex items-center gap-2">
                      <Checkbox
                        checked={visibleColumns.includes(col)}
                        onCheckedChange={(checked) => {
                          setVisibleColumns((prev) =>
                            checked
                              ? [...prev, col]
                              : prev.filter((c) => c !== col)
                          );
                        }}
                      />
                      <Label className="text-sm">{formatHeader(col)}</Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <DownloadPDF
              badgeTitle={badgeTitle}
              tableRef={tableRef}
              selectedRows={selectedRows}
              filteredData={filteredData}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// === HEADER ===
const DataTableHeader = () => {
  const {
    visibleColumns,
    columnValues,
    columnFilters,
    setColumnFilters,
    columnTypes,
    enableRowSelection,
  } = useDataTable();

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
    <TableRow>
      {enableRowSelection && <TableHead className="w-10 text-left"></TableHead>}
      {visibleColumns.map((col) => (
        <TableHead
          key={col}
          className={`whitespace-nowrap text-xs font-medium  border-b  dark:border-gray-300 border-gray-400 p-0 ${
            columnTypes[col] === "numeric" ? "text-left" : "text-left"
          } h-4`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="flex-1">{formatHeader(col)}</span>
            <ExcelFilter
              column={col}
              columnValues={columnValues}
              columnFilters={columnFilters}
              setColumnFilters={setColumnFilters}
            />
          </div>
        </TableHead>
      ))}
    </TableRow>
  );
};

// === BODY ===
const DataTableBody = () => {
  const {
    paginated,
    selectedRows,
    setSelectedRows,
    visibleColumns,
    columnTypes,
    indexOfFirstItem,
    enableRowSelection,
  } = useDataTable();

  if (!paginated.length) {
    return (
      <TableRow>
        <TableCell
          colSpan={visibleColumns.length + (enableRowSelection ? 1 : 0)}
          className="h-26 text-center text-muted-foreground"
        >
          No results found
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      {paginated.map((item, index) => {
        const rowIndex = indexOfFirstItem + index;
        return (
          <TableRow key={rowIndex} className="hover:bg-muted/50">
            {enableRowSelection && (
              <TableCell className="w-10 text-left">
                <Checkbox
                  checked={selectedRows.has(rowIndex)}
                  onCheckedChange={(checked) => {
                    const newSet = new Set(selectedRows);
                    checked ? newSet.add(rowIndex) : newSet.delete(rowIndex);
                    setSelectedRows(newSet);
                  }}
                />
              </TableCell>
            )}
            {visibleColumns.map((col) => (
              <TableCell
                key={col}
                className={`h-4 py-3 text-xs max-w-[200px] truncate border-b dark:border-gray-300 border-gray-400 ${
                  columnTypes[col] === "numeric" ? "text-left" : "text-left"
                }`}
              >
                {col.toLowerCase().includes("date") ||
                col.toLowerCase().includes("expiry")
                  ? formatDate(item[col]) || "-"
                  : item[col] || "-"}
              </TableCell>
            ))}
          </TableRow>
        );
      })}
    </>
  );
};

// === PAGINATION ===
const DataTablePagination = () => {
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    itemsPerPage,
    setItemsPerPage,
    filteredData,
  } = useDataTable();

  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, filteredData.length);

  const nextPage = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  return (
    <div className="border-t px-3 py-2 dark:border-gray-300 border-gray-400">
      {/* FIXED: Improved responsive layout for pagination */}
      <div className="flex flex-col md:flex-row items-center justify-between w-full gap-4">
        <div className="text-xs text-muted-foreground">
          Showing <strong>{start}</strong> to <strong>{end}</strong> of{" "}
          <strong>{filteredData.length}</strong> entries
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

          <Pagination className="w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={prevPage}
                  disabled={currentPage === 1}
                  className="text-xs"
                />
              </PaginationItem>
              <PaginationItem className="rounded-lg border dark:border-gray-300 border-gray-400">
                <div className="flex items-center justify-center h-5 w-5 text-xs rounded-md border bg-transparent font-medium">
                  {currentPage}
                </div>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  onClick={nextPage}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="text-xs"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
};

// === MAIN COMPONENT ===
const DataTable = ({
  rawData,
  defaultHiddenColumns = [],
  badgeTitle = "Data Table",
  fromDashboard = false,
  onBackToDashboard,
  enableRowSelection = true,
  searchCategoryField = null,
  initialFilterDays = "365",
  initialGlobalFilter = "",
}) => {
  const tableRef = useRef();

  return (
    <DataTableProvider
      rawData={rawData}
      defaultHiddenColumns={defaultHiddenColumns}
      badgeTitle={badgeTitle}
      fromDashboard={fromDashboard}
      onBackToDashboard={onBackToDashboard}
      enableRowSelection={enableRowSelection}
      searchCategoryField={searchCategoryField}
      initialFilterDays={initialFilterDays}
      initialGlobalFilter={initialGlobalFilter}
    >
      {/* FIXED: Added container class for better responsiveness */}
      <div className="container mx-auto px-4">
        <Card className="w-full p-0 bg-transparent border dark:border-gray-300 border-gray-400 rounded-lg shadow-sm hover:shadow-xl dark:bg-transparent hover:bg-slate-50 dark:hover:bg-slate-900 transition-shadow duration-300">
          <DataTableToolbar tableRef={tableRef} />
          <CardContent className="px-1 py-1 overflow-auto h-[calc(100vh-36vh)]">
            <Table ref={tableRef}>
              <TableHeader className="bg-muted/50">
                <DataTableHeader />
              </TableHeader>
              <TableBody>
                <DataTableBody />
              </TableBody>
            </Table>
          </CardContent>
          <DataTablePagination />
        </Card>
      </div>
    </DataTableProvider>
  );
};

export default DataTable;

// //correct but  without - responsive src/components/DataTable/DataTable.jsx
// import { useState, useEffect, useMemo, useCallback, useRef, createContext, useContext } from "react";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Badge } from "@/components/ui/badge";
// import {
//   Popover,
//   PopoverTrigger,
//   PopoverContent,
// } from "@/components/ui/popover";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Search, X, Filter, Settings2, ChevronLeft } from "lucide-react";
// import ExcelFilter from "./ExcelFilter";
// import DownloadPDF from "./DownloadPDF";
// import TimeRangeSelector from "@/components/TimeRangeSelector";

// // === CONTEXT ===
// const DataTableContext = createContext();

// export const useDataTable = () => {
//   const context = useContext(DataTableContext);
//   if (!context) throw new Error("useDataTable must be used within DataTable");
//   return context;
// };

// // Format date function (copied from your original code)
// const formatDate = (date) => {
//   if (!date) return "";

//   const regex = /\/Date\((\d+)\)\//;
//   const match = String(date).match(regex);

//   if (match) {
//     const timestamp = parseInt(match[1], 10);
//     const dateObj = new Date(timestamp);
//     return dateObj
//       .toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       })
//       .replace(/ /g, "-");
//   }

//   const parsedDate = new Date(date);
//   return isNaN(parsedDate.getTime())
//     ? date
//     : parsedDate
//         .toLocaleDateString("en-GB", {
//           day: "2-digit",
//           month: "short",
//           year: "numeric",
//         })
//         .replace(/ /g, "-");
// };

// // === PROVIDER & LOGIC ===
// const DataTableProvider = ({
//   children,
//   rawData,
//   defaultHiddenColumns = [],
//   badgeTitle = "Data Table",
//   fromDashboard = false,
//   onBackToDashboard,
//   enableRowSelection = true,
//   searchCategoryField = null,
//   // NEW: Add props for initial filter state
//   initialFilterDays = "365",
//   initialGlobalFilter = ""
// }) => {
//   const [data, setData] = useState([]);
//   const [filteredData, setFilteredData] = useState([]);
//   const [visibleColumns, setVisibleColumns] = useState([]);
//   const [columnFilters, setColumnFilters] = useState({});
//   const [columnValues, setColumnValues] = useState({});
//   const [globalFilter, setGlobalFilter] = useState(initialGlobalFilter); // Use initial value
//   const [selectedRows, setSelectedRows] = useState(new Set());
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);
//   const [filterDays, setFilterDays] = useState(initialFilterDays); // Use initial value
//   const [columnTypes, setColumnTypes] = useState({});

//   // NEW: Handle initial filter state changes
//   useEffect(() => {
//     if (initialGlobalFilter !== globalFilter) {
//       setGlobalFilter(initialGlobalFilter);
//     }
//   }, [initialGlobalFilter]);

//   useEffect(() => {
//     if (initialFilterDays !== filterDays) {
//       setFilterDays(initialFilterDays);
//     }
//   }, [initialFilterDays]);

//   // Initialize columns & filters
//   useEffect(() => {
//     if (!rawData.length) {
//       setVisibleColumns([]);
//       setColumnValues({});
//       setColumnFilters({});
//       setColumnTypes({});
//       return;
//     }

//     const allCols = Object.keys(rawData[0]);
//     const visible = allCols.filter(c => !defaultHiddenColumns.includes(c));
//     setVisibleColumns(visible);

//     const values = {};
//     const filters = {};
//     const types = {};

//     allCols.forEach(col => {
//       const unique = [...new Set(
//         rawData.map(r => {
//           const val = r[col] ?? "";
//           return col.toLowerCase().includes("date") || col.toLowerCase().includes("expiry")
//             ? formatDate(val)
//             : String(val);
//         })
//       )].sort((a, b) => {
//         const aN = parseFloat(a), bN = parseFloat(b);
//         if (!isNaN(aN) && !isNaN(bN)) return aN - bN;
//         return a.toString().localeCompare(b);
//       });
//       values[col] = unique;
//       filters[col] = new Set(unique);

//       // Determine column type (like original)
//       types[col] = col.toLowerCase().includes("date") ? "date" :
//                    isNumericColumn(col, rawData) ? "numeric" : "text";
//     });

//     setColumnValues(values);
//     setColumnFilters(filters);
//     setColumnTypes(types);
//     setData(rawData);
//   }, [rawData, defaultHiddenColumns]);

//   // Numeric column detection (from original)
//   const isNumericValue = (value) => {
//     if (value === null || value === undefined || value === "") return false;
//     return !isNaN(parseFloat(value)) && isFinite(value);
//   };

//   const isNumericColumn = (key, dataArray) => {
//     if (!dataArray.length) return false;

//     const lowerKey = key.toLowerCase();
//     const numericKeywords = [
//       "amount", "price", "cost", "qty", "quantity", "total", "rate", "count"
//     ];
//     const isKeywordMatch = numericKeywords.some(kw => lowerKey.includes(kw));
//     if (!isKeywordMatch) return false;

//     const numericCount = dataArray.reduce((count, row) => {
//       const value = row[key];
//       return isNumericValue(value) ? count + 1 : count;
//     }, 0);

//     return numericCount / dataArray.length > 0.7;
//   };

//   // Enhanced filtering logic (like original)
//   useEffect(() => {
//     let result = data;

//     // Global search with category field support
//     if (globalFilter) {
//       const term = globalFilter.toLowerCase();
//       result = result.filter(row =>
//         Object.values(row).some(v =>
//           String(v).toLowerCase().includes(term)
//         ) ||
//         (searchCategoryField && row[searchCategoryField] &&
//          String(row[searchCategoryField]).toLowerCase().includes(term))
//       );
//     }

//     // Column filters
//     if (Object.keys(columnFilters).length) {
//       result = result.filter(row =>
//         Object.entries(columnFilters).every(([col, set]) => {
//           if (!set || set.size === 0) return true;
//           const val = col.toLowerCase().includes("date")
//             ? formatDate(row[col])
//             : String(row[col] ?? "");
//           return set.has(val);
//         })
//       );
//     }

//     // Date range (like original)
//     if (filterDays && filterDays !== "365") {
//       const now = new Date();
//       let start, end = now;

//       if (typeof filterDays === "object" && filterDays.type === "custom") {
//         start = new Date(filterDays.startDate);
//         end = new Date(filterDays.endDate);
//       } else {
//         const days = parseInt(filterDays, 10);
//         start = new Date(now);
//         start.setDate(now.getDate() - days);
//       }
//       start.setHours(0, 0, 0, 0);
//       end.setHours(23, 59, 59, 999);

//       result = result.filter(row =>
//         Object.keys(row).some(k => {
//           if (!k.toLowerCase().includes("date")) return false;
//           const d = new Date(row[k]);
//           return d >= start && d <= end;
//         })
//       );
//     }

//     setFilteredData(result);
//     setCurrentPage(1);
//   }, [data, globalFilter, columnFilters, filterDays, searchCategoryField]);

//   // Pagination with proper indices (like original)
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
//   const totalPages = Math.ceil(filteredData.length / itemsPerPage);

//   const resetFilters = useCallback(() => {
//     const reset = {};
//     Object.keys(columnValues).forEach(k => reset[k] = new Set(columnValues[k]));
//     setColumnFilters(reset);
//     setGlobalFilter("");
//     setSelectedRows(new Set());
//     setFilterDays("365");
//   }, [columnValues]);

//   const value = {
//     data,
//     filteredData: filteredData,
//     paginated: currentItems,
//     visibleColumns,
//     setVisibleColumns,
//     columnFilters,
//     setColumnFilters,
//     columnValues,
//     columnTypes,
//     globalFilter,
//     setGlobalFilter,
//     selectedRows,
//     setSelectedRows,
//     currentPage,
//     setCurrentPage,
//     itemsPerPage,
//     setItemsPerPage,
//     totalPages,
//     filterDays,
//     setFilterDays,
//     resetFilters,
//     badgeTitle,
//     fromDashboard,
//     onBackToDashboard,
//     enableRowSelection,
//     indexOfFirstItem
//   };

//   return <DataTableContext.Provider value={value}>{children}</DataTableContext.Provider>;
// };

// // === TOOLBAR ===
// const DataTableToolbar = ({ tableRef }) => {
//   const {
//     globalFilter,
//     setGlobalFilter,
//     visibleColumns,
//     setVisibleColumns,
//     columnValues,
//     columnFilters,
//     resetFilters,
//     filterDays,
//     setFilterDays,
//     selectedRows,
//     filteredData,
//     badgeTitle,
//     fromDashboard,
//     onBackToDashboard
//   } = useDataTable();

//   const allColumns = Object.keys(columnValues);
//   const activeFilterCount = Object.values(columnFilters).filter(
//     (set, i) => set.size < columnValues[allColumns[i]]?.length
//   ).length;

//   const formatHeader = (key) =>
//     key
//       .replace(/[_-]/g, " ")
//       .split(" ")
//       .map((word, i) =>
//         i === 0
//           ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
//           : word.toLowerCase()
//       )
//       .join(" ");

//   return (
//     <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-2 border-b">
//       <div className="flex flex-col sm:flex-row gap-2 w-full">
//         <div className="flex gap-2 w-full">
//           <Button variant="outline" onClick={resetFilters} className="gap-2 flex-shrink-0 border dark:border-gray-300 border-gray-400">
//             <Filter className="h-4 w-4" />
//             <span className="text-xs">Clear Filters</span>
//             {activeFilterCount > 0 && (
//               <Badge variant="secondary" className="ml-1 px-1.5">
//                 {activeFilterCount}
//               </Badge>
//             )}
//           </Button>

//           <div className="relative w-full sm:w-64">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input
//               placeholder="Search records..."
//               value={globalFilter}
//               onChange={e => setGlobalFilter(e.target.value)}
//               className="pl-10 w-full text-xs border-b dark:border-gray-300 border-gray-400"
//             />
//             {globalFilter && (
//               <button
//                 onClick={() => setGlobalFilter("")}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground hover:text-foreground"
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             )}
//           </div>

//           {fromDashboard && onBackToDashboard && (
//             <Button
//               variant="outline"
//               className="flex items-center gap-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50 transition-colors duration-200"
//               onClick={onBackToDashboard}
//             >
//               <ChevronLeft className="w-4 h-4" /> Back To Dashboard
//             </Button>
//           )}
//         </div>
//       </div>

//       <div className="flex gap-2 items-center">
//         <TimeRangeSelector onFilterChange={setFilterDays} />

//         <Popover>
//           <PopoverTrigger asChild>
//             <Button size="sm" variant="outline" className="gap-1 border dark:border-gray-300 border-gray-400 rounded-lg">
//               <Settings2 className="h-4 w-4" />
//               <span>View</span>
//             </Button>
//           </PopoverTrigger>
//           <PopoverContent className="w-56 p-2" align="end" style={{ pointerEvents: "auto" }}>
//             <div className="max-h-64 overflow-y-auto space-y-1">
//               {Object.keys(columnValues).map(col => (
//                 <div key={col} className="flex items-center gap-2">
//                   <Checkbox
//                     checked={visibleColumns.includes(col)}
//                     onCheckedChange={checked => {
//                       setVisibleColumns(prev =>
//                         checked ? [...prev, col] : prev.filter(c => c !== col)
//                       );
//                     }}
//                   />
//                   <Label className="text-sm">
//                     {formatHeader(col)}
//                   </Label>
//                 </div>
//               ))}
//             </div>
//           </PopoverContent>
//         </Popover>

//         <DownloadPDF
//           badgeTitle={badgeTitle}
//           tableRef={tableRef}
//           selectedRows={selectedRows}
//           filteredData={filteredData}
//         />
//       </div>
//     </div>
//   );
// };

// // Rest of the component remains the same...
// // [HEADER, BODY, PAGINATION, MAIN COMPONENT - keep as before]

// // === HEADER ===
// const DataTableHeader = () => {
//   const { visibleColumns, columnValues, columnFilters, setColumnFilters, columnTypes, enableRowSelection } = useDataTable();

//   const formatHeader = (key) =>
//     key
//       .replace(/[_-]/g, " ")
//       .split(" ")
//       .map((word, i) =>
//         i === 0
//           ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
//           : word.toLowerCase()
//       )
//       .join(" ");

//   return (
//     <TableRow>
//       {enableRowSelection && <TableHead className="w-10 text-left"></TableHead>}
//       {visibleColumns.map(col => (
//         <TableHead
//           key={col}
//           className={`whitespace-nowrap text-xs font-medium border-b dark:border-gray-300 border-gray-400 ${
//             columnTypes[col] === "numeric" ? "text-left" : "text-left"
//           } h-4`}
//         >
//           <div className="flex items-center justify-between gap-1">
//             <span className="flex-1">{formatHeader(col)}</span>
//             <ExcelFilter
//               column={col}
//               columnValues={columnValues}
//               columnFilters={columnFilters}
//               setColumnFilters={setColumnFilters}
//             />
//           </div>
//         </TableHead>
//       ))}
//     </TableRow>
//   );
// };

// // === BODY ===
// const DataTableBody = () => {
//   const {
//     paginated,
//     selectedRows,
//     setSelectedRows,
//     visibleColumns,
//     columnTypes,
//     indexOfFirstItem,
//     enableRowSelection
//   } = useDataTable();

//   if (!paginated.length) {
//     return (
//       <TableRow>
//         <TableCell
//           colSpan={visibleColumns.length + (enableRowSelection ? 1 : 0)}
//           className="h-24 text-center text-muted-foreground"
//         >
//           No results found
//         </TableCell>
//       </TableRow>
//     );
//   }

//   return (
//     <>
//       {paginated.map((item, index) => {
//         const rowIndex = indexOfFirstItem + index;
//         return (
//           <TableRow key={rowIndex} className="hover:bg-muted/50">
//             {enableRowSelection && (
//               <TableCell className="w-10 text-left">
//                 <Checkbox
//                   checked={selectedRows.has(rowIndex)}
//                   onCheckedChange={checked => {
//                     const newSet = new Set(selectedRows);
//                     checked ? newSet.add(rowIndex) : newSet.delete(rowIndex);
//                     setSelectedRows(newSet);
//                   }}
//                 />
//               </TableCell>
//             )}
//             {visibleColumns.map(col => (
//               <TableCell
//                 key={col}
//                 className={`h-4 py-2 text-xs max-w-[200px] truncate border-b dark:border-gray-300 border-gray-400 ${
//                   columnTypes[col] === "numeric" ? "text-left" : "text-left"
//                 }`}
//               >
//                 {col.toLowerCase().includes("date") || col.toLowerCase().includes("expiry")
//                   ? formatDate(item[col]) || "-"
//                   : item[col] || "-"}
//               </TableCell>
//             ))}
//           </TableRow>
//         );
//       })}
//     </>
//   );
// };

// // === PAGINATION ===
// const DataTablePagination = () => {
//   const {
//     currentPage,
//     setCurrentPage,
//     totalPages,
//     itemsPerPage,
//     setItemsPerPage,
//     filteredData,
//   } = useDataTable();

//   const start = (currentPage - 1) * itemsPerPage + 1;
//   const end = Math.min(currentPage * itemsPerPage, filteredData.length);

//   const nextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
//   const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);

//   return (
//     <div className="border-t px-3 py-2 dark:border-gray-300 border-gray-400">
//       <div className="flex flex-col md:flex-row items-center justify-between w-full gap-4">
//         <div className="text-xs text-muted-foreground">
//           Showing <strong>{start}</strong> to <strong>{end}</strong> of <strong>{filteredData.length}</strong> entries
//         </div>

//         <div className="flex items-center gap-2 sm:flex-row flex-col justify-between sm:whitespace-nowrap whitespace-wrap space-x-6 lg:space-x-8">
//           <div className="flex items-center space-x-2">
//             <p className="text-xs font-medium">Rows per page</p>
//             <Select
//               value={`${itemsPerPage}`}
//               onValueChange={(value) => {
//                 setItemsPerPage(Number(value));
//                 setCurrentPage(1);
//               }}
//             >
//               <SelectTrigger className="h-6 w-[70px] border dark:border-gray-300 border-gray-400">
//                 <SelectValue placeholder={itemsPerPage} />
//               </SelectTrigger>
//               <SelectContent side="top">
//                 {[5, 10, 20, 30, 40, 50].map((pageSize) => (
//                   <SelectItem key={pageSize} value={`${pageSize}`}>
//                     {pageSize}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           <Pagination className="w-auto">
//             <PaginationContent>
//               <PaginationItem>
//                 <PaginationPrevious
//                   onClick={prevPage}
//                   disabled={currentPage === 1}
//                   className="text-xs"
//                 />
//               </PaginationItem>
//               <PaginationItem className="rounded-lg border dark:border-gray-300 border-gray-400">
//                 <div className="flex items-center justify-center h-5 w-5 text-xs rounded-md border bg-transparent font-medium">
//                   {currentPage}
//                 </div>
//               </PaginationItem>
//               <PaginationItem>
//                 <PaginationNext
//                   onClick={nextPage}
//                   disabled={currentPage === totalPages || totalPages === 0}
//                   className="text-xs"
//                 />
//               </PaginationItem>
//             </PaginationContent>
//           </Pagination>
//         </div>
//       </div>
//     </div>
//   );
// };

// // === MAIN COMPONENT ===
// const DataTable = ({
//   rawData,
//   defaultHiddenColumns = [],
//   badgeTitle = "Data Table",
//   fromDashboard = false,
//   onBackToDashboard,
//   enableRowSelection = true,
//   searchCategoryField = null,
//   // NEW: Add props for initial filter state
//   initialFilterDays = "365",
//   initialGlobalFilter = ""
// }) => {
//   const tableRef = useRef();

//   return (
//     <DataTableProvider
//       rawData={rawData}
//       defaultHiddenColumns={defaultHiddenColumns}
//       badgeTitle={badgeTitle}
//       fromDashboard={fromDashboard}
//       onBackToDashboard={onBackToDashboard}
//       enableRowSelection={enableRowSelection}
//       searchCategoryField={searchCategoryField}
//       initialFilterDays={initialFilterDays}
//       initialGlobalFilter={initialGlobalFilter}
//     >
//       <Card className="w-full p-0 bg-transparent border dark:border-gray-300 border-gray-400 rounded-lg shadow-sm hover:shadow-xl dark:bg-transparent hover:bg-slate-50 dark:hover:bg-slate-900 transition-shadow duration-300">
//         <DataTableToolbar tableRef={tableRef} />
//         <CardContent className="px-1 py-1 overflow-auto h-[calc(100vh-36vh)]">
//           <Table ref={tableRef}>
//             <TableHeader className="bg-muted/50">
//               <DataTableHeader />
//             </TableHeader>
//             <TableBody>
//               <DataTableBody />
//             </TableBody>
//           </Table>
//         </CardContent>
//         <DataTablePagination />
//       </Card>
//     </DataTableProvider>
//   );
// };

// export default DataTable;

// src/components/DataTable.jsx
// import { useState, useEffect, useMemo, useCallback, useRef, createContext, useContext } from "react";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Badge } from "@/components/ui/badge";
// import {
//   Popover,
//   PopoverTrigger,
//   PopoverContent,
// } from "@/components/ui/popover";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Search, X, Filter, Settings2, Download, Printer } from "lucide-react";
// import ExcelFilter from "@/components/ExcelFilter";
// import DownloadPDF from "@/components/DownloadPDF";
// import TimeRangeSelector from "@/components/TimeRangeSelector";
// import { formatDate } from "@/utils/dateUtils";

// // === CONTEXT ===
// const DataTableContext = createContext();

// const useDataTable = () => {
//   const context = useContext(DataTableContext);
//   if (!context) throw new Error("useDataTable must be used within DataTable");
//   return context;
// };

// // === PROVIDER & LOGIC ===
// const DataTableProvider = ({ children, rawData, defaultHiddenColumns = [] }) => {
//   const [data, setData] = useState([]);
//   const [filteredData, setFilteredData] = useState([]);
//   const [visibleColumns, setVisibleColumns] = useState([]);
//   const [columnFilters, setColumnFilters] = useState({});
//   const [columnValues, setColumnValues] = useState({});
//   const [globalFilter, setGlobalFilter] = useState("");
//   const [selectedRows, setSelectedRows] = useState(new Set());
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);
//   const [filterDays, setFilterDays] = useState("365");

//   // Initialize columns & filters
//   useEffect(() => {
//     if (!rawData.length) {
//       setVisibleColumns([]);
//       setColumnValues({});
//       setColumnFilters({});
//       return;
//     }

//     const allCols = Object.keys(rawData[0]);
//     const visible = allCols.filter(c => !defaultHiddenColumns.includes(c));
//     setVisibleColumns(visible);

//     const values = {};
//     const filters = {};
//     allCols.forEach(col => {
//       const unique = [...new Set(
//         rawData.map(r => {
//           const val = r[col] ?? "";
//           return col.toLowerCase().includes("date") || col.toLowerCase().includes("expiry")
//             ? formatDate(val)
//             : String(val);
//         })
//       )].sort((a, b) => {
//         const aN = parseFloat(a), bN = parseFloat(b);
//         if (!isNaN(aN) && !isNaN(bN)) return aN - bN;
//         return a.toString().localeCompare(b);
//       });
//       values[col] = unique;
//       filters[col] = new Set(unique);
//     });

//     setColumnValues(values);
//     setColumnFilters(filters);
//     setData(rawData);
//   }, [rawData, defaultHiddenColumns]);

//   // Filtering logic
//   useEffect(() => {
//     let result = data;

//     // Global search
//     if (globalFilter) {
//       const term = globalFilter.toLowerCase();
//       result = result.filter(row =>
//         Object.values(row).some(v => String(v).toLowerCase().includes(term))
//       );
//     }

//     // Column filters
//     if (Object.keys(columnFilters).length) {
//       result = result.filter(row =>
//         Object.entries(columnFilters).every(([col, set]) => {
//           if (!set || set.size === 0) return true;
//           const val = col.toLowerCase().includes("date")
//             ? formatDate(row[col])
//             : String(row[col] ?? "");
//           return set.has(val);
//         })
//       );
//     }

//     // Date range
//     if (filterDays && filterDays !== "365") {
//       const now = new Date();
//       let start, end = now;

//       if (typeof filterDays === "object" && filterDays.type === "custom") {
//         start = new Date(filterDays.startDate);
//         end = new Date(filterDays.endDate);
//       } else {
//         const days = parseInt(filterDays, 10);
//         start = new Date(now);
//         start.setDate(now.getDate() - days);
//       }
//       start.setHours(0, 0, 0, 0);
//       end.setHours(23, 59, 59, 999);

//       result = result.filter(row =>
//         Object.keys(row).some(k => {
//           if (!k.toLowerCase().includes("date")) return false;
//           const d = new Date(row[k]);
//           return d >= start && d <= end;
//         })
//       );
//     }

//     setFilteredData(result);
//     setCurrentPage(1);
//   }, [data, globalFilter, columnFilters, filterDays]);

//   // Pagination
//   const paginated = useMemo(() => {
//     const start = (currentPage - 1) * itemsPerPage;
//     return filteredData.slice(start, start + itemsPerPage);
//   }, [filteredData, currentPage, itemsPerPage]);

//   const totalPages = Math.ceil(filteredData.length / itemsPerPage);

//   const resetFilters = useCallback(() => {
//     const reset = {};
//     Object.keys(columnValues).forEach(k => reset[k] = new Set(columnValues[k]));
//     setColumnFilters(reset);
//     setGlobalFilter("");
//     setSelectedRows(new Set());
//     setFilterDays("365");
//   }, [columnValues]);

//   const value = {
//     data,
//     filteredData,
//     paginated,
//     visibleColumns,
//     setVisibleColumns,
//     columnFilters,
//     setColumnFilters,
//     columnValues,
//     globalFilter,
//     setGlobalFilter,
//     selectedRows,
//     setSelectedRows,
//     currentPage,
//     setCurrentPage,
//     itemsPerPage,
//     setItemsPerPage,
//     totalPages,
//     filterDays,
//     setFilterDays,
//     resetFilters,
//   };

//   return <DataTableContext.Provider value={value}>{children}</DataTableContext.Provider>;
// };

// // === TOOLBAR ===
// const DataTableToolbar = ({ tableRef, badgeTitle }) => {
//   const {
//     globalFilter,
//     setGlobalFilter,
//     visibleColumns,
//     setVisibleColumns,
//     columnValues,
//     columnFilters,
//     resetFilters,
//     filterDays,
//     selectedRows,
//     filteredData,
//   } = useDataTable();

//   const allColumns = Object.keys(columnValues);
//   const activeFilterCount = Object.values(columnFilters).filter(
//     (set, i) => set.size < columnValues[allColumns[i]]?.length
//   ).length;

//   return (
//     <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b">
//       <div className="flex flex-col sm:flex-row gap-3 w-full">
//         <Button variant="outline" onClick={resetFilters} className="gap-2">
//           <Filter className="h-4 w-4" />
//           Clear Filters
//           {activeFilterCount > 0 && (
//             <Badge variant="secondary" className="ml-1 px-1.5">
//               {activeFilterCount}
//             </Badge>
//           )}
//         </Button>

//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//           <Input
//             placeholder="Search records..."
//             value={globalFilter}
//             onChange={e => setGlobalFilter(e.target.value)}
//             className="pl-10 w-full sm:w-64"
//           />
//           {globalFilter && (
//             <button
//               onClick={() => setGlobalFilter("")}
//               className="absolute right-3 top-1/2 -translate-y-1/2"
//             >
//               <X className="h-4 w-4" />
//             </button>
//           )}
//         </div>
//       </div>

//       <div className="flex gap-2 items-center">
//         <TimeRangeSelector onFilterChange={setFilterDays} />

//         <Popover>
//           <PopoverTrigger asChild>
//             <Button size="sm" variant="outline" className="gap-1">
//               <Settings2 className="h-4 w-4" />
//               View
//             </Button>
//           </PopoverTrigger>
//           <PopoverContent className="w-56 p-2">
//             <div className="max-h-64 overflow-y-auto space-y-1">
//               {allColumns.map(col => (
//                 <div key={col} className="flex items-center gap-2">
//                   <Checkbox
//                     checked={visibleColumns.includes(col)}
//                     onCheckedChange={checked => {
//                       setVisibleColumns(prev =>
//                         checked ? [...prev, col] : prev.filter(c => c !== col)
//                       );
//                     }}
//                   />
//                   <Label className="text-sm capitalize">
//                     {col.toLowerCase().replace(/_/g, " ")}
//                   </Label>
//                 </div>
//               ))}
//             </div>
//           </PopoverContent>
//         </Popover>

//         <DownloadPDF
//           badgeTitle={badgeTitle}
//           dataToExport={filteredData}
//           visibleColumns={visibleColumns}
//           tableRef={tableRef}
//           selectedRows={selectedRows}
//           filteredData={filteredData}
//         />
//       </div>
//     </div>
//   );
// };

// // === HEADER ===
// const DataTableHeader = () => {
//   const { visibleColumns, columnValues, columnFilters, setColumnFilters } = useDataTable();

//   return (
//     <TableRow>
//       <TableHead className="w-10"></TableHead>
//       {visibleColumns.map(col => (
//         <TableHead key={col} className="text-xs font-medium">
//           <div className="flex items-center justify-between gap-1">
//             <span>{col.replace(/_/g, " ").toLowerCase()}</span>
//             <ExcelFilter
//               column={col}
//               columnValues={columnValues}
//               columnFilters={columnFilters}
//               setColumnFilters={setColumnFilters}
//             />
//           </div>
//         </TableHead>
//       ))}
//     </TableRow>
//   );
// };

// // === BODY ===
// const DataTableBody = () => {
//   const {
//     paginated,
//     selectedRows,
//     setSelectedRows,
//     visibleColumns,
//     filteredData,
//   } = useDataTable();

//   if (!paginated.length) {
//     return (
//       <TableRow>
//         <TableCell colSpan={visibleColumns.length + 1} className="h-24 text-center text-muted-foreground">
//           No results found
//         </TableCell>
//       </TableRow>
//     );
//   }

//   return (
//     <>
//       {paginated.map((row, idx) => {
//         const rowIndex = filteredData.indexOf(row);
//         return (
//           <TableRow key={rowIndex} className="hover:bg-muted/50">
//             <TableCell>
//               <Checkbox
//                 checked={selectedRows.has(rowIndex)}
//                 onCheckedChange={checked => {
//                   const newSet = new Set(selectedRows);
//                   checked ? newSet.add(rowIndex) : newSet.delete(rowIndex);
//                   setSelectedRows(newSet);
//                 }}
//               />
//             </TableCell>
//             {visibleColumns.map(col => (
//               <TableCell key={col} className="text-xs max-w-[200px] truncate">
//                 {col.toLowerCase().includes("date") || col.toLowerCase().includes("expiry")
//                   ? formatDate(row[col]) || "-"
//                   : row[col] ?? "-"}
//               </TableCell>
//             ))}
//           </TableRow>
//         );
//       })}
//     </>
//   );
// };

// // === PAGINATION ===
// const DataTablePagination = () => {
//   const {
//     currentPage,
//     setCurrentPage,
//     totalPages,
//     itemsPerPage,
//     setItemsPerPage,
//     filteredData,
//   } = useDataTable();

//   const start = (currentPage - 1) * itemsPerPage + 1;
//   const end = Math.min(currentPage * itemsPerPage, filteredData.length);

//   return (
//     <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2 px-4 text-xs text-muted-foreground">
//       <div>
//         Showing <strong>{start}</strong> to <strong>{end}</strong> of <strong>{filteredData.length}</strong> entries
//       </div>

//       <div className="flex items-center gap-4">
//         <div className="flex items-center gap-2">
//           <span>Rows per page</span>
//           <Select value={`${itemsPerPage}`} onValueChange={v => { setItemsPerPage(+v); setCurrentPage(1); }}>
//             <SelectTrigger className="h-8 w-16">
//               <SelectValue />
//             </SelectTrigger>
//             <SelectContent>
//               {[5, 10, 20, 30, 50].map(n => (
//                 <SelectItem key={n} value={`${n}`}>{n}</SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>

//         <Pagination>
//           <PaginationContent>
//             <PaginationItem>
//               <PaginationPrevious
//                 onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//                 disabled={currentPage === 1}
//               />
//             </PaginationItem>
//             <PaginationItem>
//               <div className="px-3 py-1 border rounded">{currentPage}</div>
//             </PaginationItem>
//             <PaginationItem>
//               <PaginationNext
//                 onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//                 disabled={currentPage === totalPages}
//               />
//             </PaginationItem>
//           </PaginationContent>
//         </Pagination>
//       </div>
//     </div>
//   );
// };

// // === MAIN COMPONENT ===
// const DataTable = ({ rawData, defaultHiddenColumns = [], badgeTitle = "Data Table" }) => {
//   const tableRef = useRef();

//   return (
//     <DataTableProvider rawData={rawData} defaultHiddenColumns={defaultHiddenColumns}>
//       <Card className="border rounded-lg shadow-sm">
//         <DataTableToolbar tableRef={tableRef} badgeTitle={badgeTitle} />
//         <CardContent className="p-0">
//           <div className="overflow-auto max-h-[60vh]">
//             <Table ref={tableRef}>
//               <TableHeader className="bg-muted/50">
//                 <DataTableHeader />
//               </TableHeader>
//               <TableBody>
//                 <DataTableBody />
//               </TableBody>
//             </Table>
//           </div>
//         </CardContent>
//         <div className="border-t">
//           <DataTablePagination />
//         </div>
//       </Card>
//     </DataTableProvider>
//   );
// };

// export default DataTable;

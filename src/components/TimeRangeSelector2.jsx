// // import { Button } from "@/components/ui/button";
// // import { useState, useRef, useEffect, useCallback } from "react";
// // import { Calendar, ChevronDown } from "lucide-react";

// // import {
// //   DropdownMenu,
// //   DropdownMenuContent,
// //   DropdownMenuGroup,
// //   DropdownMenuItem,
// //   DropdownMenuLabel,
// //   DropdownMenuSeparator,
// //   DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu";
// // const TimeRangeSelector2 = ({
// //   onFilterChange,
// //   onStartDateChange,
// //   onEndDateChange,
// // }) => {
// //   const [selectedFilter, setSelectedFilter] = useState("365");
// //   const [isDropdownOpen, setIsDropdownOpen] = useState(false);

// //   // Internal: DD-MM-YYYY
// //   const [startDate, setStartDate] = useState("");
// //   const [endDate, setEndDate] = useState("");

// //   // Native <input type="date"> values
// //   const [startDateInput, setStartDateInput] = useState("");
// //   const [endDateInput, setEndDateInput] = useState("");

// //   const [customDays, setCustomDays] = useState(null);
// //   const dropdownRef = useRef(null);
// //   const startTriggerRef = useRef(null);
// //   const endTriggerRef = useRef(null);

// //   const filterOptions = [
// //     { label: "All", value: "365" },
// //     { label: "Past 7 Days", value: "7" },
// //     { label: "Past 30 Days", value: "30" },
// //     { label: "Past 90 Days", value: "90" },
// //   ];

// //   const PLACEHOLDER = "DD-MMM-YYYY";

// //   /* --------------------------------------------------------------- */
// //   /* Close dropdown */
// //   /* --------------------------------------------------------------- */
// //   useEffect(() => {
// //     const handler = (e) => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
// //         setIsDropdownOpen(false);
// //       }
// //     };
// //     document.addEventListener("mousedown", handler);
// //     return () => document.removeEventListener("mousedown", handler);
// //   }, []);

// //   /* --------------------------------------------------------------- */
// //   /* Helpers */
// //   /* --------------------------------------------------------------- */
// //   const fmtDDMMYYYY = (d) =>
// //     `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

// //   const fmtDDMMMYYYY = (d) => {
// //     const months = [
// //       "Jan",
// //       "Feb",
// //       "Mar",
// //       "Apr",
// //       "May",
// //       "Jun",
// //       "Jul",
// //       "Aug",
// //       "Sep",
// //       "Oct",
// //       "Nov",
// //       "Dec",
// //     ];
// //     return `${String(d.getDate()).padStart(2, "0")}-${months[d.getMonth()]}-${d.getFullYear()}`;
// //   };

// //   const toNative = (d) => {
// //     const y = d.getFullYear();
// //     const m = String(d.getMonth() + 1).padStart(2, "0");
// //     const day = String(d.getDate()).padStart(2, "0");
// //     return `${y}-${m}-${day}`;
// //   };

// //   const parse = (s) => {
// //     if (!s) return null;
// //     const map = {
// //       Jan: 0,
// //       Feb: 1,
// //       Mar: 2,
// //       Apr: 3,
// //       May: 4,
// //       Jun: 5,
// //       Jul: 6,
// //       Aug: 7,
// //       Sep: 8,
// //       Oct: 9,
// //       Nov: 10,
// //       Dec: 11,
// //     };
// //     const [d, m, y] = s.split("-");
// //     const mi = isNaN(m) ? map[m] : parseInt(m, 10) - 1;
// //     if (mi === undefined) return null;
// //     const date = new Date(+y, mi, +d);
// //     return isNaN(date) ? null : date;
// //   };

// //   /* --------------------------------------------------------------- */
// //   /* Handlers */
// //   /* --------------------------------------------------------------- */
// //   const handleFilter = useCallback(
// //     (v) => {
// //       if (v === selectedFilter) return;
// //       setSelectedFilter(v);
// //       onFilterChange?.(v);
// //     },
// //     [selectedFilter, onFilterChange],
// //   );

// //   const calcDays = useCallback((s, e) => {
// //     const a = parse(s),
// //       b = parse(e);
// //     if (!a || !b || a > b) return null;
// //     return Math.ceil((b - a) / 86400000);
// //   }, []);

// //   const onStart = useCallback(
// //     (e) => {
// //       const v = e.target.value;
// //       const d = new Date(v);
// //       if (isNaN(d)) return;
// //       const internal = fmtDDMMYYYY(d);
// //       setStartDate(internal);
// //       setStartDateInput(v);
// //       onStartDateChange?.(v);
// //       setCustomDays(endDate ? calcDays(internal, endDate) : null);
// //     },
// //     [endDate, calcDays, onStartDateChange],
// //   );

// //   const onEnd = useCallback(
// //     (e) => {
// //       const v = e.target.value;
// //       const d = new Date(v);
// //       if (isNaN(d)) return;
// //       const internal = fmtDDMMYYYY(d);
// //       setEndDate(internal);
// //       setEndDateInput(v);
// //       onEndDateChange?.(v);
// //       setCustomDays(startDate ? calcDays(startDate, internal) : null);
// //     },
// //     [startDate, calcDays, onEndDateChange],
// //   );

// //   const apply = useCallback(() => {
// //     if (customDays && customDays > 0 && startDate && endDate) {
// //       setSelectedFilter("custom");
// //       onFilterChange?.(customDays.toString());
// //       setIsDropdownOpen(false);
// //     }
// //   }, [customDays, startDate, endDate, onFilterChange]);

// //   const clear = useCallback(() => {
// //     // Clear all dates to show placeholder
// //     setStartDate("");
// //     setEndDate("");
// //     setStartDateInput("");
// //     setEndDateInput("");
// //     setCustomDays(null);
// //     onStartDateChange?.(null);
// //     onEndDateChange?.(null);
// //     if (selectedFilter === "custom") {
// //       setSelectedFilter("365");
// //       onFilterChange?.("365");
// //     }
// //   }, [selectedFilter, onFilterChange, onStartDateChange, onEndDateChange]);

// //   const label = useCallback(() => {
// //     if (selectedFilter === "custom" && startDate && endDate && customDays > 0) {
// //       return `${fmtDDMMMYYYY(parse(startDate))} - ${fmtDDMMMYYYY(parse(endDate))}`;
// //     }
// //     return "More";
// //   }, [selectedFilter, startDate, endDate, customDays]);

// //   const today = toNative(new Date());
// //   const invalid = startDate && endDate && parse(startDate) > parse(endDate);
// //   const sameDate = startDate && endDate && startDate === endDate;
// //   const valid = startDate && endDate && customDays !== null && customDays > 0;

// //   return (
// //     <DropdownMenu>
// //       <DropdownMenuTrigger asChild>
// //         <Button variant="outline" className="h-8">
// //           <Calendar className="h-4 w-4" />
// //           Date Range Filter
// //         </Button>
// //       </DropdownMenuTrigger>
// //       <DropdownMenuContent
// //         className={` ${isDropdownOpen ? "h-[60vh] bg-transparent border-0 shadow-none overflow-hidden" : ""}`}
// //       >
// //         <DropdownMenuGroup>
// //           <DropdownMenuLabel
// //             className={` ${isDropdownOpen ? "h-[60vh] bg-transparent border-0 shadow-none overflow-hidden" : ""}`}
// //           >
// //             <div className="flex gap-2 w-full relative">
// //               {filterOptions.map((o) => (
// //                 <Button
// //                   key={o.value}
// //                   variant={o.value === selectedFilter ? "default" : "outline"}
// //                   size="sm"
// //                   onClick={() => handleFilter(o.value)}
// //                   className="whitespace-nowrap"
// //                 >
// //                   {o.label}
// //                 </Button>
// //               ))}

// //               <div className="relative" ref={dropdownRef}>
// //                 <Button
// //                   variant={selectedFilter === "custom" ? "default" : "outline"}
// //                   size="sm"
// //                   onClick={() => setIsDropdownOpen((v) => !v)}
// //                   className="whitespace-nowrap flex items-center gap-1 max-w-64"
// //                 >
// //                   <span className="truncate">{label()}</span>
// //                   <ChevronDown
// //                     className={`h-3 w-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
// //                   />
// //                 </Button>

// //                 {isDropdownOpen && (
// //                   <div className="absolute  top-full mt-1 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-4 w-80 dark:bg-gray-900 dark:border-gray-700">
// //                     <div className="space-y-4">
// //                       <div className="flex items-center gap-2 mb-3">
// //                         <Calendar className="h-4 w-4 text-gray-500" />
// //                         <span className="text-sm font-medium">
// //                           Custom Date Range
// //                         </span>
// //                       </div>

// //                       {/* START DATE */}
// //                       <div>
// //                         <label className="block text-xs font-medium mb-1">
// //                           Start Date
// //                         </label>
// //                         <div className="relative">
// //                           {/* Display + clickable trigger */}
// //                           <div
// //                             ref={startTriggerRef}
// //                             onClick={() =>
// //                               startTriggerRef.current?.nextElementSibling?.showPicker?.()
// //                             }
// //                             className={`
// //                       flex items-center w-full px-3 py-2 border rounded-md text-sm cursor-pointer transition-all
// //                       ${
// //                         startDateInput
// //                           ? "bg-blue-50 text-blue-900 font-medium border-blue-300 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700"
// //                           : "bg-gray-50 text-gray-500 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600"
// //                       }
// //                       hover:bg-blue-100 dark:hover:bg-blue-800/40 focus:outline-none focus:ring-2 focus:ring-blue-500
// //                     `}
// //                           >
// //                             <span className="flex-1">
// //                               {startDateInput
// //                                 ? fmtDDMMMYYYY(parse(startDate))
// //                                 : PLACEHOLDER}
// //                             </span>
// //                             <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
// //                           </div>
// //                           {/* Hidden native picker */}
// //                           <input
// //                             type="date"
// //                             value={startDateInput}
// //                             onChange={onStart}
// //                             max={endDateInput}
// //                             className="absolute inset-0 opacity-0 cursor-pointer"
// //                           />
// //                         </div>
// //                       </div>

// //                       {/* END DATE */}
// //                       <div>
// //                         <label className="block text-xs font-medium mb-1">
// //                           End Date
// //                         </label>
// //                         <div className="relative">
// //                           <div
// //                             ref={endTriggerRef}
// //                             onClick={() =>
// //                               endTriggerRef.current?.nextElementSibling?.showPicker?.()
// //                             }
// //                             className={`
// //                       flex items-center w-full px-3 py-2 border rounded-md text-sm cursor-pointer transition-all
// //                       ${
// //                         endDateInput
// //                           ? "bg-blue-50 text-blue-900 font-medium border-blue-300 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700"
// //                           : "bg-gray-50 text-gray-500 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600"
// //                       }
// //                       hover:bg-blue-100 dark:hover:bg-blue-800/40 focus:outline-none focus:ring-2 focus:ring-blue-500
// //                     `}
// //                           >
// //                             <span className="flex-1">
// //                               {endDateInput
// //                                 ? fmtDDMMMYYYY(parse(endDate))
// //                                 : PLACEHOLDER}
// //                             </span>
// //                             <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
// //                           </div>
// //                           <input
// //                             type="date"
// //                             value={endDateInput}
// //                             onChange={onEnd}
// //                             min={startDateInput}
// //                             // max={today}
// //                             className="absolute inset-0 opacity-0 cursor-pointer"
// //                           />
// //                         </div>
// //                       </div>

// //                       {/* Validation */}
// //                       {invalid && (
// //                         <div className="text-xs text-red-600 bg-red-50 p-2 rounded dark:bg-red-900/50 dark:text-red-200">
// //                           Start date cannot be after end date
// //                         </div>
// //                       )}
// //                       {sameDate && (
// //                         <div className="text-xs text-red-600 bg-red-50 p-2 rounded dark:bg-red-900/50 dark:text-red-200">
// //                           Start date and end date cannot be the same
// //                         </div>
// //                       )}

// //                       {customDays !== null && !sameDate && (
// //                         <div className="text-xs text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 p-2 rounded">
// //                           {customDays >= 0 ? (
// //                             <>
// //                               Selected range:{" "}
// //                               <span className="font-medium">
// //                                 {customDays} days
// //                               </span>
// //                               <br />
// //                               <span className="text-green-600 font-medium">
// //                                 {fmtDDMMMYYYY(parse(startDate))} to{" "}
// //                                 {fmtDDMMMYYYY(parse(endDate))}
// //                               </span>
// //                             </>
// //                           ) : (
// //                             <span className="text-red-600 dark:text-red-400">
// //                               Invalid range
// //                             </span>
// //                           )}
// //                         </div>
// //                       )}

// //                       <div className="flex gap-2 pt-2 border-t">
// //                         <Button
// //                           size="sm"
// //                           variant="outline"
// //                           onClick={clear}
// //                           className="flex-1 text-xs"
// //                         >
// //                           Clear
// //                         </Button>
// //                         <Button
// //                           size="sm"
// //                           onClick={apply}
// //                           disabled={!valid || invalid || sameDate}
// //                           className="flex-1 text-xs"
// //                         >
// //                           Apply
// //                         </Button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 )}
// //               </div>
// //             </div>
// //           </DropdownMenuLabel>
// //         </DropdownMenuGroup>
// //       </DropdownMenuContent>
// //     </DropdownMenu>
// //   );
// // };

// // export default TimeRangeSelector2;

// // import { Button } from "@/components/ui/button";
// // import { useState, useRef, useEffect } from "react";
// // import { Calendar, ChevronDown } from "lucide-react";
// // import {
// //   DropdownMenu,
// //   DropdownMenuContent,
// //   DropdownMenuGroup,
// //   DropdownMenuLabel,
// //   DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu";

// // const TimeRangeSelector2 = ({ onStartDateChange, onEndDateChange }) => {
// //   const [selectedFilter, setSelectedFilter] = useState("365");
// //   const [isDropdownOpen, setIsDropdownOpen] = useState(false);

// //   // Internal display format (DD-MMM-YYYY)
// //   const [startDate, setStartDate] = useState("");
// //   const [endDate, setEndDate] = useState("");

// //   // Native input values (YYYY-MM-DD)
// //   const [startDateInput, setStartDateInput] = useState("");
// //   const [endDateInput, setEndDateInput] = useState("");

// //   const dropdownRef = useRef(null);

// //   const filterOptions = [
// //     { label: "All", value: "365" },
// //     { label: "Past 7 Days", value: "7" },
// //     { label: "Past 30 Days", value: "30" },
// //     { label: "Past 90 Days", value: "90" },
// //   ];

// //   /* Close dropdown when clicking outside */
// //   useEffect(() => {
// //     const handler = (e) => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
// //         setIsDropdownOpen(false);
// //       }
// //     };
// //     document.addEventListener("mousedown", handler);
// //     return () => document.removeEventListener("mousedown", handler);
// //   }, []);

// //   /* ---------------- Helpers ---------------- */

// //   const months = [
// //     "Jan",
// //     "Feb",
// //     "Mar",
// //     "Apr",
// //     "May",
// //     "Jun",
// //     "Jul",
// //     "Aug",
// //     "Sep",
// //     "Oct",
// //     "Nov",
// //     "Dec",
// //   ];

// //   const fmtDDMMMYYYY = (d) =>
// //     `${String(d.getDate()).padStart(2, "0")}-${months[d.getMonth()]}-${d.getFullYear()}`;

// //   const toNative = (d) =>
// //     `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// //   const parseDDMMMYYYY = (s) => {
// //     if (!s) return null;
// //     const [day, mon, year] = s.split("-");
// //     const monthIndex = months.indexOf(mon);
// //     const date = new Date(+year, monthIndex, +day);
// //     return isNaN(date) ? null : date;
// //   };

// //   /* ---------------- Preset Filter Logic ---------------- */
// //   const handleFilter = (days) => {
// //     setSelectedFilter(days);

// //     if (days === "365") {
// //       clear();
// //       return;
// //     }

// //     const end = new Date();
// //     const start = new Date();
// //     start.setDate(end.getDate() - parseInt(days, 10));

// //     const startFmt = fmtDDMMMYYYY(start);
// //     const endFmt = fmtDDMMMYYYY(end);

// //     setStartDate(startFmt);
// //     setEndDate(endFmt);
// //     setStartDateInput(toNative(start));
// //     setEndDateInput(toNative(end));

// //     onStartDateChange?.(startFmt);
// //     onEndDateChange?.(endFmt);
// //   };

// //   /* ---------------- Custom Date Handlers ---------------- */
// //   const onStart = (e) => {
// //     const v = e.target.value;
// //     const d = new Date(v);
// //     if (isNaN(d)) return;

// //     const formatted = fmtDDMMMYYYY(d);
// //     setStartDate(formatted);
// //     setStartDateInput(v);
// //     onStartDateChange?.(formatted);
// //   };

// //   const onEnd = (e) => {
// //     const v = e.target.value;
// //     const d = new Date(v);
// //     if (isNaN(d)) return;

// //     const formatted = fmtDDMMMYYYY(d);
// //     setEndDate(formatted);
// //     setEndDateInput(v);
// //     onEndDateChange?.(formatted);
// //   };

// //   const apply = () => {
// //     if (startDate && endDate) {
// //       setSelectedFilter("custom");
// //       setIsDropdownOpen(false);
// //     }
// //   };

// //   const clear = () => {
// //     setStartDate("");
// //     setEndDate("");
// //     setStartDateInput("");
// //     setEndDateInput("");
// //     onStartDateChange?.(null);
// //     onEndDateChange?.(null);
// //   };

// //   const label = () => {
// //     if (selectedFilter === "custom" && startDate && endDate) {
// //       return `${startDate} - ${endDate}`;
// //     }
// //     return "More";
// //   };

// //   const invalid =
// //     startDate && endDate && parseDDMMMYYYY(startDate) > parseDDMMMYYYY(endDate);
// //   const sameDate = startDate && endDate && startDate === endDate;
// //   const valid = startDate && endDate && !invalid && !sameDate;

// //   return (
// //     <DropdownMenu>
// //       <DropdownMenuTrigger asChild>
// //         <Button variant="outline" className="h-8">
// //           <Calendar className="h-4 w-4" />
// //           Date Range Filter
// //         </Button>
// //       </DropdownMenuTrigger>

// //       <DropdownMenuContent>
// //         <DropdownMenuGroup>
// //           <DropdownMenuLabel>
// //             <div className="flex gap-2 w-full relative">
// //               {filterOptions.map((o) => (
// //                 <Button
// //                   key={o.value}
// //                   variant={o.value === selectedFilter ? "default" : "outline"}
// //                   size="sm"
// //                   onClick={() => handleFilter(o.value)}
// //                   className="whitespace-nowrap"
// //                 >
// //                   {o.label}
// //                 </Button>
// //               ))}

// //               <div className="relative" ref={dropdownRef}>
// //                 <Button
// //                   variant={selectedFilter === "custom" ? "default" : "outline"}
// //                   size="sm"
// //                   onClick={() => setIsDropdownOpen((v) => !v)}
// //                   className="whitespace-nowrap flex items-center gap-1 max-w-64"
// //                 >
// //                   <span className="truncate">{label()}</span>
// //                   <ChevronDown
// //                     className={`h-3 w-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
// //                   />
// //                 </Button>

// //                 {isDropdownOpen && (
// //                   <div className="absolute top-full mt-1 right-0 bg-white border rounded-md shadow-lg z-50 p-4 w-80 dark:bg-gray-900">
// //                     <div className="space-y-4">
// //                       <div>
// //                         <label className="block text-xs font-medium mb-1">
// //                           Start Date
// //                         </label>
// //                         <input
// //                           type="date"
// //                           value={startDateInput}
// //                           onChange={onStart}
// //                           max={endDateInput}
// //                           className="w-full border rounded-md px-2 py-1"
// //                         />
// //                       </div>

// //                       <div>
// //                         <label className="block text-xs font-medium mb-1">
// //                           End Date
// //                         </label>
// //                         <input
// //                           type="date"
// //                           value={endDateInput}
// //                           onChange={onEnd}
// //                           min={startDateInput}
// //                           className="w-full border rounded-md px-2 py-1"
// //                         />
// //                       </div>

// //                       {invalid && (
// //                         <div className="text-xs text-red-600">
// //                           Start date cannot be after end date
// //                         </div>
// //                       )}
// //                       {sameDate && (
// //                         <div className="text-xs text-red-600">
// //                           Start and End date cannot be same
// //                         </div>
// //                       )}

// //                       <div className="flex gap-2 pt-2 border-t">
// //                         <Button
// //                           size="sm"
// //                           variant="outline"
// //                           onClick={clear}
// //                           className="flex-1 text-xs"
// //                         >
// //                           Clear
// //                         </Button>
// //                         <Button
// //                           size="sm"
// //                           onClick={apply}
// //                           disabled={!valid}
// //                           className="flex-1 text-xs"
// //                         >
// //                           Apply
// //                         </Button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 )}
// //               </div>
// //             </div>
// //           </DropdownMenuLabel>
// //         </DropdownMenuGroup>
// //       </DropdownMenuContent>
// //     </DropdownMenu>
// //   );
// // };

// // export default TimeRangeSelector2;

// // import { Button } from "@/components/ui/button";
// // import { useState, useRef, useEffect } from "react";
// // import { Calendar, ChevronDown } from "lucide-react";
// // import {
// //   DropdownMenu,
// //   DropdownMenuContent,
// //   DropdownMenuGroup,
// //   DropdownMenuLabel,
// //   DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu";

// // const TimeRangeSelector2 = ({ onStartDateChange, onEndDateChange }) => {
// //   const [selectedFilter, setSelectedFilter] = useState("365");
// //   const [isDropdownOpen, setIsDropdownOpen] = useState(false);

// //   // Internal display format (DD-MMM-YYYY)
// //   const [startDate, setStartDate] = useState("");
// //   const [endDate, setEndDate] = useState("");

// //   // Native input values (YYYY-MM-DD)
// //   const [startDateInput, setStartDateInput] = useState("");
// //   const [endDateInput, setEndDateInput] = useState("");

// //   const dropdownRef = useRef(null);

// //   const filterOptions = [
// //     { label: "All", value: "365" },
// //     { label: "Past 7 Days", value: "7" },
// //     { label: "Past 30 Days", value: "30" },
// //     { label: "Past 90 Days", value: "90" },
// //   ];

// //   /* Close dropdown when clicking outside */
// //   useEffect(() => {
// //     const handler = (e) => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
// //         setIsDropdownOpen(false);
// //       }
// //     };
// //     document.addEventListener("mousedown", handler);
// //     return () => document.removeEventListener("mousedown", handler);
// //   }, []);

// //   /* ---------------- Helpers ---------------- */

// //   const months = [
// //     "Jan",
// //     "Feb",
// //     "Mar",
// //     "Apr",
// //     "May",
// //     "Jun",
// //     "Jul",
// //     "Aug",
// //     "Sep",
// //     "Oct",
// //     "Nov",
// //     "Dec",
// //   ];

// //   const fmtDDMMMYYYY = (d) =>
// //     `${String(d.getDate()).padStart(2, "0")}-${months[d.getMonth()]}-${d.getFullYear()}`;

// //   const toNative = (d) =>
// //     `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// //   const parseDDMMMYYYY = (s) => {
// //     if (!s) return null;
// //     const [day, mon, year] = s.split("-");
// //     const monthIndex = months.indexOf(mon);
// //     const date = new Date(+year, monthIndex, +day);
// //     return isNaN(date) ? null : date;
// //   };

// //   /* ---------------- Preset Filter Logic ---------------- */
// //   const handleFilter = (days) => {
// //     setSelectedFilter(days);

// //     if (days === "365") {
// //       clear();
// //       return;
// //     }

// //     const end = new Date();
// //     const start = new Date();
// //     start.setDate(end.getDate() - parseInt(days, 10));

// //     const startFmt = fmtDDMMMYYYY(start);
// //     const endFmt = fmtDDMMMYYYY(end);

// //     setStartDate(startFmt);
// //     setEndDate(endFmt);
// //     setStartDateInput(toNative(start));
// //     setEndDateInput(toNative(end));

// //     onStartDateChange?.(startFmt);
// //     onEndDateChange?.(endFmt);
// //   };

// //   /* ---------------- Custom Date Handlers ---------------- */
// //   const onStart = (e) => {
// //     const v = e.target.value;
// //     const d = new Date(v);
// //     if (isNaN(d)) return;

// //     const formatted = fmtDDMMMYYYY(d);
// //     setStartDate(formatted);
// //     setStartDateInput(v);
// //     onStartDateChange?.(formatted);
// //   };

// //   const onEnd = (e) => {
// //     const v = e.target.value;
// //     const d = new Date(v);
// //     if (isNaN(d)) return;

// //     const formatted = fmtDDMMMYYYY(d);
// //     setEndDate(formatted);
// //     setEndDateInput(v);
// //     onEndDateChange?.(formatted);
// //   };

// //   const apply = () => {
// //     if (startDate && endDate) {
// //       setSelectedFilter("custom");
// //       setIsDropdownOpen(false);
// //     }
// //   };

// //   const clear = () => {
// //     setStartDate("");
// //     setEndDate("");
// //     setStartDateInput("");
// //     setEndDateInput("");
// //     setSelectedFilter("365");
// //     onStartDateChange?.(null);
// //     onEndDateChange?.(null);
// //   };

// //   const label = () => {
// //     if (selectedFilter === "custom" && startDate && endDate) {
// //       return `${startDate} - ${endDate}`;
// //     }
// //     return "More";
// //   };

// //   const invalid =
// //     startDate && endDate && parseDDMMMYYYY(startDate) > parseDDMMMYYYY(endDate);
// //   const sameDate = startDate && endDate && startDate === endDate;
// //   const valid = startDate && endDate && !invalid && !sameDate;

// //   return (
// //     <DropdownMenu>
// //       <DropdownMenuTrigger asChild>
// //         <Button variant="outline" className="h-8">
// //           <Calendar className="h-4 w-4" />
// //           Date Range Filter
// //         </Button>
// //       </DropdownMenuTrigger>

// //       <DropdownMenuContent>
// //         <DropdownMenuGroup>
// //           <DropdownMenuLabel>
// //             <div className="flex gap-2 w-full relative">
// //               {filterOptions.map((o) => (
// //                 <Button
// //                   key={o.value}
// //                   variant={o.value === selectedFilter ? "default" : "outline"}
// //                   size="sm"
// //                   onClick={() => handleFilter(o.value)}
// //                   className="whitespace-nowrap"
// //                 >
// //                   {o.label}
// //                 </Button>
// //               ))}

// //               <div className="relative" ref={dropdownRef}>
// //                 <Button
// //                   variant={selectedFilter === "custom" ? "default" : "outline"}
// //                   size="sm"
// //                   onClick={() => setIsDropdownOpen((v) => !v)}
// //                   className="whitespace-nowrap flex items-center gap-1 max-w-64"
// //                 >
// //                   <span className="truncate">{label()}</span>
// //                   <ChevronDown
// //                     className={`h-3 w-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
// //                   />
// //                 </Button>

// //                 {isDropdownOpen && (
// //                   <div className="absolute top-full mt-1 right-0 bg-white border rounded-md shadow-lg z-50 p-4 w-80 dark:bg-gray-900">
// //                     <div className="space-y-4">
// //                       <div>
// //                         <label className="block text-xs font-medium mb-1">
// //                           Start Date
// //                         </label>
// //                         <input
// //                           type="date"
// //                           value={startDateInput}
// //                           onChange={onStart}
// //                           max={endDateInput}
// //                           className="w-full border rounded-md px-2 py-1"
// //                         />
// //                       </div>

// //                       <div>
// //                         <label className="block text-xs font-medium mb-1">
// //                           End Date
// //                         </label>
// //                         <input
// //                           type="date"
// //                           value={endDateInput}
// //                           onChange={onEnd}
// //                           min={startDateInput}
// //                           className="w-full border rounded-md px-2 py-1"
// //                         />
// //                       </div>

// //                       {invalid && (
// //                         <div className="text-xs text-red-600">
// //                           Start date cannot be after end date
// //                         </div>
// //                       )}
// //                       {sameDate && (
// //                         <div className="text-xs text-red-600">
// //                           Start and End date cannot be same
// //                         </div>
// //                       )}

// //                       <div className="flex gap-2 pt-2 border-t">
// //                         <Button
// //                           size="sm"
// //                           variant="outline"
// //                           onClick={clear}
// //                           className="flex-1 text-xs"
// //                         >
// //                           Clear
// //                         </Button>
// //                         <Button
// //                           size="sm"
// //                           onClick={apply}
// //                           disabled={!valid}
// //                           className="flex-1 text-xs"
// //                         >
// //                           Apply
// //                         </Button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 )}
// //               </div>
// //             </div>
// //           </DropdownMenuLabel>
// //         </DropdownMenuGroup>
// //       </DropdownMenuContent>
// //     </DropdownMenu>
// //   );
// // };

// // export default TimeRangeSelector2;

// import { Button } from "@/components/ui/button";
// import { useState, useRef, useEffect, useCallback } from "react";
// import { Calendar, ChevronDown } from "lucide-react";

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuGroup,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// const TimeRangeSelector2 = ({ onStartDateChange, onEndDateChange }) => {
//   const [selectedFilter, setSelectedFilter] = useState("365");
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);

//   // Internal: DD-MM-YYYY
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");

//   // Native <input type="date"> values
//   const [startDateInput, setStartDateInput] = useState("");
//   const [endDateInput, setEndDateInput] = useState("");

//   const [customDays, setCustomDays] = useState(null);
//   const dropdownRef = useRef(null);
//   const startTriggerRef = useRef(null);
//   const endTriggerRef = useRef(null);

//   const filterOptions = [
//     { label: "All", value: "365" },
//     { label: "Past 7 Days", value: "7" },
//     { label: "Past 30 Days", value: "30" },
//     { label: "Past 90 Days", value: "90" },
//   ];

//   const PLACEHOLDER = "DD-MMM-YYYY";

//   /* --------------------------------------------------------------- */
//   /* Close dropdown */
//   /* --------------------------------------------------------------- */
//   useEffect(() => {
//     const handler = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setIsDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   /* --------------------------------------------------------------- */
//   /* Helpers */
//   /* --------------------------------------------------------------- */
//   const fmtDDMMYYYY = (d) =>
//     `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

//   const fmtDDMMMYYYY = (d) => {
//     const months = [
//       "Jan",
//       "Feb",
//       "Mar",
//       "Apr",
//       "May",
//       "Jun",
//       "Jul",
//       "Aug",
//       "Sep",
//       "Oct",
//       "Nov",
//       "Dec",
//     ];
//     return `${String(d.getDate()).padStart(2, "0")}-${months[d.getMonth()]}-${d.getFullYear()}`;
//   };

//   const toNative = (d) => {
//     const y = d.getFullYear();
//     const m = String(d.getMonth() + 1).padStart(2, "0");
//     const day = String(d.getDate()).padStart(2, "0");
//     return `${y}-${m}-${day}`;
//   };

//   const parse = (s) => {
//     if (!s) return null;
//     const map = {
//       Jan: 0,
//       Feb: 1,
//       Mar: 2,
//       Apr: 3,
//       May: 4,
//       Jun: 5,
//       Jul: 6,
//       Aug: 7,
//       Sep: 8,
//       Oct: 9,
//       Nov: 10,
//       Dec: 11,
//     };
//     const [d, m, y] = s.split("-");
//     const mi = isNaN(m) ? map[m] : parseInt(m, 10) - 1;
//     if (mi === undefined) return null;
//     const date = new Date(+y, mi, +d);
//     return isNaN(date) ? null : date;
//   };

//   /* --------------------------------------------------------------- */
//   /* Calculate dates based on filter */
//   /* --------------------------------------------------------------- */
//   const calculateFilterDates = useCallback(
//     (filterValue) => {
//       const today = new Date();
//       today.setHours(0, 0, 0, 0);

//       let startDate = new Date(today);

//       if (filterValue === "custom") {
//         // For custom, dates are already set
//         return { startDate: parse(startDate), endDate: parse(endDate) };
//       }

//       const days = parseInt(filterValue, 10);

//       if (filterValue === "365") {
//         // For "All", set start date to a year ago
//         startDate.setFullYear(today.getFullYear() - 1);
//       } else if (!isNaN(days)) {
//         // Subtract days from today
//         startDate.setDate(today.getDate() - days);
//       }

//       return {
//         startDate: new Date(startDate),
//         endDate: new Date(today),
//       };
//     },
//     [startDate, endDate],
//   );

//   /* --------------------------------------------------------------- */
//   /* Update dates when filter changes */
//   /* --------------------------------------------------------------- */
//   const handleFilter = useCallback(
//     (filterValue) => {
//       if (filterValue === selectedFilter) return;

//       setSelectedFilter(filterValue);

//       if (filterValue === "custom") {
//         // For custom, we don't auto-update dates
//         return;
//       }

//       const { startDate: newStartDate, endDate: newEndDate } =
//         calculateFilterDates(filterValue);

//       if (newStartDate && newEndDate) {
//         // Update internal states
//         const startStr = fmtDDMMYYYY(newStartDate);
//         const endStr = fmtDDMMYYYY(newEndDate);

//         setStartDate(startStr);
//         setEndDate(endStr);
//         setStartDateInput(toNative(newStartDate));
//         setEndDateInput(toNative(newEndDate));

//         // Calculate custom days
//         const daysDiff = Math.ceil((newEndDate - newStartDate) / 86400000);
//         setCustomDays(daysDiff);

//         // Call callbacks with native format
//         onStartDateChange?.(toNative(newStartDate));
//         onEndDateChange?.(toNative(newEndDate));
//       }
//     },
//     [selectedFilter, calculateFilterDates, onStartDateChange, onEndDateChange],
//   );

//   /* --------------------------------------------------------------- */
//   /* Date change handlers */
//   /* --------------------------------------------------------------- */
//   const calcDays = useCallback((s, e) => {
//     const a = parse(s),
//       b = parse(e);
//     if (!a || !b || a > b) return null;
//     return Math.ceil((b - a) / 86400000);
//   }, []);

//   const onStart = useCallback(
//     (e) => {
//       const v = e.target.value;
//       const d = new Date(v);
//       if (isNaN(d)) return;

//       const internal = fmtDDMMYYYY(d);
//       setStartDate(internal);
//       setStartDateInput(v);

//       // Switch to custom mode when manually selecting dates
//       if (selectedFilter !== "custom") {
//         setSelectedFilter("custom");
//       }

//       onStartDateChange?.(v);
//       setCustomDays(endDate ? calcDays(internal, endDate) : null);
//     },
//     [endDate, calcDays, onStartDateChange, selectedFilter],
//   );

//   const onEnd = useCallback(
//     (e) => {
//       const v = e.target.value;
//       const d = new Date(v);
//       if (isNaN(d)) return;

//       const internal = fmtDDMMYYYY(d);
//       setEndDate(internal);
//       setEndDateInput(v);

//       // Switch to custom mode when manually selecting dates
//       if (selectedFilter !== "custom") {
//         setSelectedFilter("custom");
//       }

//       onEndDateChange?.(v);
//       setCustomDays(startDate ? calcDays(startDate, internal) : null);
//     },
//     [startDate, calcDays, onEndDateChange, selectedFilter],
//   );

//   /* --------------------------------------------------------------- */
//   /* Apply and Clear handlers */
//   /* --------------------------------------------------------------- */
//   const apply = useCallback(() => {
//     if (customDays && customDays > 0 && startDate && endDate) {
//       setSelectedFilter("custom");

//       // Call callbacks with current dates
//       const startNative = toNative(parse(startDate));
//       const endNative = toNative(parse(endDate));

//       onStartDateChange?.(startNative);
//       onEndDateChange?.(endNative);

//       setIsDropdownOpen(false);
//     }
//   }, [customDays, startDate, endDate, onStartDateChange, onEndDateChange]);

//   const clear = useCallback(() => {
//     // Clear all dates to show placeholder
//     setStartDate("");
//     setEndDate("");
//     setStartDateInput("");
//     setEndDateInput("");
//     setCustomDays(null);
//     onStartDateChange?.(null);
//     onEndDateChange?.(null);

//     // Reset to default filter
//     setSelectedFilter("365");

//     // Trigger default date calculation
//     const { startDate: newStartDate, endDate: newEndDate } =
//       calculateFilterDates("365");

//     if (newStartDate && newEndDate) {
//       const startStr = fmtDDMMYYYY(newStartDate);
//       const endStr = fmtDDMMYYYY(newEndDate);

//       setStartDate(startStr);
//       setEndDate(endStr);
//       setStartDateInput(toNative(newStartDate));
//       setEndDateInput(toNative(newEndDate));

//       const daysDiff = Math.ceil((newEndDate - newStartDate) / 86400000);
//       setCustomDays(daysDiff);

//       onStartDateChange?.(toNative(newStartDate));
//       onEndDateChange?.(toNative(newEndDate));
//     }
//   }, [onStartDateChange, onEndDateChange, calculateFilterDates]);

//   /* --------------------------------------------------------------- */
//   /* Label formatting */
//   /* --------------------------------------------------------------- */
//   const label = useCallback(() => {
//     if (selectedFilter === "custom" && startDate && endDate && customDays > 0) {
//       return `${fmtDDMMMYYYY(parse(startDate))} - ${fmtDDMMMYYYY(parse(endDate))}`;
//     }

//     // For preset filters, show the filter label
//     const filter = filterOptions.find((f) => f.value === selectedFilter);
//     return filter ? filter.label : "More";
//   }, [selectedFilter, startDate, endDate, customDays]);

//   /* --------------------------------------------------------------- */
//   /* Initialize default dates on mount */
//   /* --------------------------------------------------------------- */
//   useEffect(() => {
//     // Initialize with default filter (365 days)
//     const { startDate: defaultStartDate, endDate: defaultEndDate } =
//       calculateFilterDates("365");

//     if (defaultStartDate && defaultEndDate) {
//       const startStr = fmtDDMMYYYY(defaultStartDate);
//       const endStr = fmtDDMMYYYY(defaultEndDate);

//       setStartDate(startStr);
//       setEndDate(endStr);
//       setStartDateInput(toNative(defaultStartDate));
//       setEndDateInput(toNative(defaultEndDate));

//       const daysDiff = Math.ceil(
//         (defaultEndDate - defaultStartDate) / 86400000,
//       );
//       setCustomDays(daysDiff);

//       // Call callbacks with initial dates
//       onStartDateChange?.(toNative(defaultStartDate));
//       onEndDateChange?.(toNative(defaultEndDate));
//     }
//   }, []); // Empty dependency array - run once on mount

//   const today = toNative(new Date());
//   const invalid = startDate && endDate && parse(startDate) > parse(endDate);
//   const sameDate = startDate && endDate && startDate === endDate;
//   const valid = startDate && endDate && customDays !== null && customDays > 0;

//   return (
//     <DropdownMenu>
//       <DropdownMenuTrigger asChild>
//         <Button variant="outline" className="h-8">
//           <Calendar className="h-4 w-4" />
//           Date Range Filter
//         </Button>
//       </DropdownMenuTrigger>
//       <DropdownMenuContent
//         className={` ${isDropdownOpen ? "h-[60vh] bg-transparent border-0 shadow-none overflow-hidden" : ""}`}
//       >
//         <DropdownMenuGroup>
//           <DropdownMenuLabel
//             className={` ${isDropdownOpen ? "h-[60vh] bg-transparent border-0 shadow-none overflow-hidden" : ""}`}
//           >
//             <div className="flex gap-2 w-full relative">
//               {filterOptions.map((o) => (
//                 <Button
//                   key={o.value}
//                   variant={o.value === selectedFilter ? "default" : "outline"}
//                   size="sm"
//                   onClick={() => handleFilter(o.value)}
//                   className="whitespace-nowrap"
//                 >
//                   {o.label}
//                 </Button>
//               ))}

//               <div className="relative" ref={dropdownRef}>
//                 <Button
//                   variant={selectedFilter === "custom" ? "default" : "outline"}
//                   size="sm"
//                   onClick={() => setIsDropdownOpen((v) => !v)}
//                   className="whitespace-nowrap flex items-center gap-1 max-w-64"
//                 >
//                   <span className="truncate">{label()}</span>
//                   <ChevronDown
//                     className={`h-3 w-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
//                   />
//                 </Button>

//                 {isDropdownOpen && (
//                   <div className="absolute  top-full mt-1 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-4 w-80 dark:bg-gray-900 dark:border-gray-700">
//                     <div className="space-y-4">
//                       <div className="flex items-center gap-2 mb-3">
//                         <Calendar className="h-4 w-4 text-gray-500" />
//                         <span className="text-sm font-medium">
//                           Custom Date Range
//                         </span>
//                       </div>

//                       {/* START DATE */}
//                       <div>
//                         <label className="block text-xs font-medium mb-1">
//                           Start Date
//                         </label>
//                         <div className="relative">
//                           {/* Display + clickable trigger */}
//                           <div
//                             ref={startTriggerRef}
//                             onClick={() =>
//                               startTriggerRef.current?.nextElementSibling?.showPicker?.()
//                             }
//                             className={`
//                       flex items-center w-full px-3 py-2 border rounded-md text-sm cursor-pointer transition-all
//                       ${
//                         startDateInput
//                           ? "bg-blue-50 text-blue-900 font-medium border-blue-300 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700"
//                           : "bg-gray-50 text-gray-500 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600"
//                       }
//                       hover:bg-blue-100 dark:hover:bg-blue-800/40 focus:outline-none focus:ring-2 focus:ring-blue-500
//                     `}
//                           >
//                             <span className="flex-1">
//                               {startDateInput
//                                 ? fmtDDMMMYYYY(parse(startDate))
//                                 : PLACEHOLDER}
//                             </span>
//                             <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
//                           </div>
//                           {/* Hidden native picker */}
//                           <input
//                             type="date"
//                             value={startDateInput}
//                             onChange={onStart}
//                             max={endDateInput}
//                             className="absolute inset-0 opacity-0 cursor-pointer"
//                           />
//                         </div>
//                       </div>

//                       {/* END DATE */}
//                       <div>
//                         <label className="block text-xs font-medium mb-1">
//                           End Date
//                         </label>
//                         <div className="relative">
//                           <div
//                             ref={endTriggerRef}
//                             onClick={() =>
//                               endTriggerRef.current?.nextElementSibling?.showPicker?.()
//                             }
//                             className={`
//                       flex items-center w-full px-3 py-2 border rounded-md text-sm cursor-pointer transition-all
//                       ${
//                         endDateInput
//                           ? "bg-blue-50 text-blue-900 font-medium border-blue-300 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700"
//                           : "bg-gray-50 text-gray-500 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600"
//                       }
//                       hover:bg-blue-100 dark:hover:bg-blue-800/40 focus:outline-none focus:ring-2 focus:ring-blue-500
//                     `}
//                           >
//                             <span className="flex-1">
//                               {endDateInput
//                                 ? fmtDDMMMYYYY(parse(endDate))
//                                 : PLACEHOLDER}
//                             </span>
//                             <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
//                           </div>
//                           <input
//                             type="date"
//                             value={endDateInput}
//                             onChange={onEnd}
//                             min={startDateInput}
//                             className="absolute inset-0 opacity-0 cursor-pointer"
//                           />
//                         </div>
//                       </div>

//                       {/* Validation */}
//                       {invalid && (
//                         <div className="text-xs text-red-600 bg-red-50 p-2 rounded dark:bg-red-900/50 dark:text-red-200">
//                           Start date cannot be after end date
//                         </div>
//                       )}
//                       {sameDate && (
//                         <div className="text-xs text-red-600 bg-red-50 p-2 rounded dark:bg-red-900/50 dark:text-red-200">
//                           Start date and end date cannot be the same
//                         </div>
//                       )}

//                       {customDays !== null && !sameDate && (
//                         <div className="text-xs text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 p-2 rounded">
//                           {customDays >= 0 ? (
//                             <>
//                               Selected range:{" "}
//                               <span className="font-medium">
//                                 {customDays} days
//                               </span>
//                               <br />
//                               <span className="text-green-600 font-medium">
//                                 {fmtDDMMMYYYY(parse(startDate))} to{" "}
//                                 {fmtDDMMMYYYY(parse(endDate))}
//                               </span>
//                             </>
//                           ) : (
//                             <span className="text-red-600 dark:text-red-400">
//                               Invalid range
//                             </span>
//                           )}
//                         </div>
//                       )}

//                       <div className="flex gap-2 pt-2 border-t">
//                         <Button
//                           size="sm"
//                           variant="outline"
//                           onClick={clear}
//                           className="flex-1 text-xs"
//                         >
//                           Clear
//                         </Button>
//                         <Button
//                           size="sm"
//                           onClick={apply}
//                           disabled={!valid || invalid || sameDate}
//                           className="flex-1 text-xs"
//                         >
//                           Apply
//                         </Button>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </DropdownMenuLabel>
//         </DropdownMenuGroup>
//       </DropdownMenuContent>
//     </DropdownMenu>
//   );
// };

// export default TimeRangeSelector2;

import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect, useCallback } from "react";
import { Calendar, ChevronDown } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TimeRangeSelector2 = ({ onStartDateChange, onEndDateChange }) => {
  const [selectedFilter, setSelectedFilter] = useState("365");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Internal: DD-MM-YYYY
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Native <input type="date"> values
  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");

  const [customDays, setCustomDays] = useState(null);
  const dropdownRef = useRef(null);
  const startTriggerRef = useRef(null);
  const endTriggerRef = useRef(null);

  const filterOptions = [
    { label: "All", value: "365" },
    { label: "Past 7 Days", value: "7" },
    { label: "Past 30 Days", value: "30" },
    { label: "Past 90 Days", value: "90" },
  ];

  const PLACEHOLDER = "DD-MMM-YYYY";

  /* --------------------------------------------------------------- */
  /* Close dropdown */
  /* --------------------------------------------------------------- */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* --------------------------------------------------------------- */
  /* Helpers */
  /* --------------------------------------------------------------- */
  const fmtDDMMYYYY = (d) =>
    `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

  const fmtDDMMMYYYY = (d) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${String(d.getDate()).padStart(2, "0")}-${months[d.getMonth()]}-${d.getFullYear()}`;
  };

  const toNative = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const parse = (s) => {
    if (!s) return null;
    const map = {
      Jan: 0,
      Feb: 1,
      Mar: 2,
      Apr: 3,
      May: 4,
      Jun: 5,
      Jul: 6,
      Aug: 7,
      Sep: 8,
      Oct: 9,
      Nov: 10,
      Dec: 11,
    };
    const [d, m, y] = s.split("-");
    const mi = isNaN(m) ? map[m] : parseInt(m, 10) - 1;
    if (mi === undefined) return null;
    const date = new Date(+y, mi, +d);
    return isNaN(date) ? null : date;
  };

  /* --------------------------------------------------------------- */
  /* Calculate dates based on filter */
  /* --------------------------------------------------------------- */
  const calculateFilterDates = useCallback(
    (filterValue) => {
      // Get today's date
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Calculate end date: today + 1 day
      const endDate = new Date(today);
      endDate.setDate(today.getDate() + 1);

      let startDate = new Date(today);

      if (filterValue === "custom") {
        // For custom, dates are already set
        return { startDate: parse(startDate), endDate: parse(endDate) };
      }

      const days = parseInt(filterValue, 10);

      if (filterValue === "365") {
        // For "All", set start date to a year ago
        startDate.setFullYear(today.getFullYear() - 1);
      } else if (!isNaN(days)) {
        // Subtract days from today
        startDate.setDate(today.getDate() - days);
      }

      return {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      };
    },
    [startDate, endDate],
  );

  /* --------------------------------------------------------------- */
  /* Update dates when filter changes */
  /* --------------------------------------------------------------- */
  const handleFilter = useCallback(
    (filterValue) => {
      if (filterValue === selectedFilter) return;

      setSelectedFilter(filterValue);

      if (filterValue === "custom") {
        // For custom, we don't auto-update dates
        return;
      }

      const { startDate: newStartDate, endDate: newEndDate } =
        calculateFilterDates(filterValue);

      if (newStartDate && newEndDate) {
        // Update internal states
        const startStr = fmtDDMMYYYY(newStartDate);
        const endStr = fmtDDMMYYYY(newEndDate);

        setStartDate(startStr);
        setEndDate(endStr);
        setStartDateInput(toNative(newStartDate));
        setEndDateInput(toNative(newEndDate));

        // Calculate custom days
        const daysDiff = Math.ceil((newEndDate - newStartDate) / 86400000);
        setCustomDays(daysDiff);

        // Call callbacks with native format
        onStartDateChange?.(toNative(newStartDate));
        onEndDateChange?.(toNative(newEndDate));
      }
    },
    [selectedFilter, calculateFilterDates, onStartDateChange, onEndDateChange],
  );

  /* --------------------------------------------------------------- */
  /* Date change handlers */
  /* --------------------------------------------------------------- */
  const calcDays = useCallback((s, e) => {
    const a = parse(s),
      b = parse(e);
    if (!a || !b || a > b) return null;
    return Math.ceil((b - a) / 86400000);
  }, []);

  const onStart = useCallback(
    (e) => {
      const v = e.target.value;
      const d = new Date(v);
      if (isNaN(d)) return;

      const internal = fmtDDMMYYYY(d);
      setStartDate(internal);
      setStartDateInput(v);

      // Switch to custom mode when manually selecting dates
      if (selectedFilter !== "custom") {
        setSelectedFilter("custom");
      }

      onStartDateChange?.(v);
      setCustomDays(endDate ? calcDays(internal, endDate) : null);
    },
    [endDate, calcDays, onStartDateChange, selectedFilter],
  );

  const onEnd = useCallback(
    (e) => {
      const v = e.target.value;
      const d = new Date(v);
      if (isNaN(d)) return;

      const internal = fmtDDMMYYYY(d);
      setEndDate(internal);
      setEndDateInput(v);

      // Switch to custom mode when manually selecting dates
      if (selectedFilter !== "custom") {
        setSelectedFilter("custom");
      }

      onEndDateChange?.(v);
      setCustomDays(startDate ? calcDays(startDate, internal) : null);
    },
    [startDate, calcDays, onEndDateChange, selectedFilter],
  );

  /* --------------------------------------------------------------- */
  /* Apply and Clear handlers */
  /* --------------------------------------------------------------- */
  const apply = useCallback(() => {
    if (customDays && customDays > 0 && startDate && endDate) {
      setSelectedFilter("custom");

      // Call callbacks with current dates
      const startNative = toNative(parse(startDate));
      const endNative = toNative(parse(endDate));

      onStartDateChange?.(startNative);
      onEndDateChange?.(endNative);

      setIsDropdownOpen(false);
    }
  }, [customDays, startDate, endDate, onStartDateChange, onEndDateChange]);

  const clear = useCallback(() => {
    // Clear all dates to show placeholder
    setStartDate("");
    setEndDate("");
    setStartDateInput("");
    setEndDateInput("");
    setCustomDays(null);
    onStartDateChange?.(null);
    onEndDateChange?.(null);

    // Reset to default filter
    setSelectedFilter("365");

    // Trigger default date calculation
    const { startDate: newStartDate, endDate: newEndDate } =
      calculateFilterDates("365");

    if (newStartDate && newEndDate) {
      const startStr = fmtDDMMYYYY(newStartDate);
      const endStr = fmtDDMMYYYY(newEndDate);

      setStartDate(startStr);
      setEndDate(endStr);
      setStartDateInput(toNative(newStartDate));
      setEndDateInput(toNative(newEndDate));

      const daysDiff = Math.ceil((newEndDate - newStartDate) / 86400000);
      setCustomDays(daysDiff);

      onStartDateChange?.(toNative(newStartDate));
      onEndDateChange?.(toNative(newEndDate));
    }
  }, [onStartDateChange, onEndDateChange, calculateFilterDates]);

  /* --------------------------------------------------------------- */
  /* Label formatting */
  /* --------------------------------------------------------------- */
  const label = useCallback(() => {
    if (selectedFilter === "custom" && startDate && endDate && customDays > 0) {
      return `${fmtDDMMMYYYY(parse(startDate))} - ${fmtDDMMMYYYY(parse(endDate))}`;
    }

    // For preset filters, show the filter label
    const filter = filterOptions.find((f) => f.value === selectedFilter);
    return filter ? filter.label : "More";
  }, [selectedFilter, startDate, endDate, customDays]);

  /* --------------------------------------------------------------- */
  /* Initialize default dates on mount */
  /* --------------------------------------------------------------- */
  useEffect(() => {
    // Initialize with default filter (365 days)
    const { startDate: defaultStartDate, endDate: defaultEndDate } =
      calculateFilterDates("365");

    if (defaultStartDate && defaultEndDate) {
      const startStr = fmtDDMMYYYY(defaultStartDate);
      const endStr = fmtDDMMYYYY(defaultEndDate);

      setStartDate(startStr);
      setEndDate(endStr);
      setStartDateInput(toNative(defaultStartDate));
      setEndDateInput(toNative(defaultEndDate));

      const daysDiff = Math.ceil(
        (defaultEndDate - defaultStartDate) / 86400000,
      );
      setCustomDays(daysDiff);

      // Call callbacks with initial dates
      onStartDateChange?.(toNative(defaultStartDate));
      onEndDateChange?.(toNative(defaultEndDate));
    }
  }, []); // Empty dependency array - run once on mount

  // Get tomorrow's date for max date restriction
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toNative(tomorrow);
  };

  const tomorrow = getTomorrowDate();
  const invalid = startDate && endDate && parse(startDate) > parse(endDate);
  const sameDate = startDate && endDate && startDate === endDate;
  const valid = startDate && endDate && customDays !== null && customDays > 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-8">
          <Calendar className="h-4 w-4" />
          Date Range Filter
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className={` ${isDropdownOpen ? "h-[60vh] bg-transparent border-0 shadow-none overflow-hidden" : ""}`}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel
            className={` ${isDropdownOpen ? "h-[60vh] bg-transparent border-0 shadow-none overflow-hidden" : ""}`}
          >
            <div className="flex gap-2 w-full relative">
              {filterOptions.map((o) => (
                <Button
                  key={o.value}
                  variant={o.value === selectedFilter ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleFilter(o.value)}
                  className="whitespace-nowrap"
                >
                  {o.label}
                </Button>
              ))}

              <div className="relative" ref={dropdownRef}>
                <Button
                  variant={selectedFilter === "custom" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setIsDropdownOpen((v) => !v)}
                  className="whitespace-nowrap flex items-center gap-1 max-w-64"
                >
                  <span className="truncate">More</span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                  />
                </Button>

                {isDropdownOpen && (
                  <div className="absolute top-full mt-1 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-4 w-80 dark:bg-gray-900 dark:border-gray-700">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium">
                          Custom Date Range
                        </span>
                      </div>

                      {/* START DATE */}
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Start Date
                        </label>
                        <div className="relative">
                          {/* Display + clickable trigger */}
                          <div
                            ref={startTriggerRef}
                            onClick={() =>
                              startTriggerRef.current?.nextElementSibling?.showPicker?.()
                            }
                            className={`
                      flex items-center w-full px-3 py-2 border rounded-md text-sm cursor-pointer transition-all
                      ${
                        startDateInput
                          ? "bg-blue-50 text-blue-900 font-medium border-blue-300 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700"
                          : "bg-gray-50 text-gray-500 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600"
                      }
                      hover:bg-blue-100 dark:hover:bg-blue-800/40 focus:outline-none focus:ring-2 focus:ring-blue-500
                    `}
                          >
                            <span className="flex-1">
                              {startDateInput
                                ? fmtDDMMMYYYY(parse(startDate))
                                : PLACEHOLDER}
                            </span>
                            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          {/* Hidden native picker */}
                          <input
                            type="date"
                            value={startDateInput}
                            onChange={onStart}
                            max={endDateInput || tomorrow}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* END DATE */}
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          End Date
                        </label>
                        <div className="relative">
                          <div
                            ref={endTriggerRef}
                            onClick={() =>
                              endTriggerRef.current?.nextElementSibling?.showPicker?.()
                            }
                            className={`
                      flex items-center w-full px-3 py-2 border rounded-md text-sm cursor-pointer transition-all
                      ${
                        endDateInput
                          ? "bg-blue-50 text-blue-900 font-medium border-blue-300 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700"
                          : "bg-gray-50 text-gray-500 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600"
                      }
                      hover:bg-blue-100 dark:hover:bg-blue-800/40 focus:outline-none focus:ring-2 focus:ring-blue-500
                    `}
                          >
                            <span className="flex-1">
                              {endDateInput
                                ? fmtDDMMMYYYY(parse(endDate))
                                : PLACEHOLDER}
                            </span>
                            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <input
                            type="date"
                            value={endDateInput}
                            onChange={onEnd}
                            min={startDateInput}
                            max={tomorrow}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Validation */}
                      {invalid && (
                        <div className="text-xs text-red-600 bg-red-50 p-2 rounded dark:bg-red-900/50 dark:text-red-200">
                          Start date cannot be after end date
                        </div>
                      )}
                      {sameDate && (
                        <div className="text-xs text-red-600 bg-red-50 p-2 rounded dark:bg-red-900/50 dark:text-red-200">
                          Start date and end date cannot be the same
                        </div>
                      )}

                      {customDays !== null && !sameDate && (
                        <div className="text-xs text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 p-2 rounded">
                          {customDays >= 0 ? (
                            <>
                              Selected range:{" "}
                              <span className="font-medium">
                                {customDays} days
                              </span>
                              <br />
                              <span className="text-green-600 font-medium">
                                {fmtDDMMMYYYY(parse(startDate))} to{" "}
                                {fmtDDMMMYYYY(parse(endDate))}
                              </span>
                            </>
                          ) : (
                            <span className="text-red-600 dark:text-red-400">
                              Invalid range
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2 pt-2 border-t">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={clear}
                          className="flex-1 text-xs"
                        >
                          Clear
                        </Button>
                        <Button
                          size="sm"
                          onClick={apply}
                          disabled={!valid || invalid || sameDate}
                          className="flex-1 text-xs"
                        >
                          Apply
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default TimeRangeSelector2;

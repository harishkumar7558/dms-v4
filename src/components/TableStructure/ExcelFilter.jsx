// // ExcelFilter.jsx
// import { useState, useEffect, useRef, useCallback } from "react";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Button } from "@/components/ui/button";
// import { ChevronDown, Search } from "lucide-react";

// const ExcelFilter = ({
//   column,
//   columnValues,
//   columnFilters,
//   setColumnFilters,
// }) => {
//   const [searchFilter, setSearchFilter] = useState("");
//   const [filterMode, setFilterMode] = useState("checkbox");
//   const [operator, setOperator] = useState("=");
//   const [filterValue, setFilterValue] = useState("");
//   const [tempSelectedValues, setTempSelectedValues] = useState([]);
//   const [sortOrder, setSortOrder] = useState("asc");
//   const [isOpen, setIsOpen] = useState(false);
//   const [position, setPosition] = useState("bottom-right");
//   const dropdownRef = useRef(null);
//   const buttonRef = useRef(null);

//   const values = columnValues[column] || [];

//   // Get current filter values for this column - FIXED: columnFilters is an array
//   const currentFilter = columnFilters.find(filter => filter.id === column);
//   const selectedValues = currentFilter?.value || [];

//   // Determine dropdown placement
//   useEffect(() => {
//     if (isOpen && buttonRef.current) {
//       const rect = buttonRef.current.getBoundingClientRect();
//       const viewportWidth = window.innerWidth;
//       if (rect.left > viewportWidth / 2) setPosition("bottom-left");
//       else setPosition("bottom-right");
//     }
//   }, [isOpen]);

//   // Sorting logic (A→Z / Z→A)
//   const sortedValues = [...values].sort((a, b) => {
//     const aNum = parseFloat(a);
//     const bNum = parseFloat(b);
//     if (!isNaN(aNum) && !isNaN(bNum))
//       return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
//     const comparison = a.localeCompare(b);
//     return sortOrder === "asc" ? comparison : -comparison;
//   });

//   // Search filter logic
//   const filteredValues = sortedValues.filter((value) =>
//     String(value ?? "")
//       .toLowerCase()
//       .includes(String(searchFilter ?? "").toLowerCase())
//   );

//   // Checkbox selection states - FIXED: Use array length instead of Set size
//   const isAllSelected = tempSelectedValues.length === values.length;
//   const isIndeterminate =
//     tempSelectedValues.length > 0 && tempSelectedValues.length < values.length;

//   // Close filter when clicking outside
//   // useEffect(() => {
//   //   const handleClickOutside = (event) => {
//   //     if (
//   //       dropdownRef.current &&
//   //       !dropdownRef.current.contains(event.target) &&
//   //       buttonRef.current &&
//   //       !buttonRef.current.contains(event.target)
//   //     ) {
//   //       setIsOpen(false);
//   //     }
//   //   };

//   //   if (isOpen) {
//   //     document.addEventListener("mousedown", handleClickOutside);
//   //     return () => document.removeEventListener("mousedown", handleClickOutside);
//   //   }
//   // }, [isOpen]);

//   // Replace the entire useEffect for click outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       // Only close if clicking outside BOTH the dropdown AND the trigger button
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target) &&
//         buttonRef.current &&
//         !buttonRef.current.contains(event.target)
//       ) {
//         // Only close if we're not clicking on any checkbox or filter element
//         const isCheckbox = event.target.type === 'checkbox';
//         const isFilterInput = event.target.type === 'text' ||
//                             event.target.type === 'search' ||
//                             event.target.tagName === 'SELECT';

//         if (!isCheckbox && !isFilterInput) {
//           setIsOpen(false);
//         }
//       }
//     };

//     if (isOpen) {
//       // Use a longer timeout to ensure event propagation is complete
//       const timer = setTimeout(() => {
//         document.addEventListener('mousedown', handleClickOutside);
//       }, 100);

//       return () => {
//         clearTimeout(timer);
//         document.removeEventListener('mousedown', handleClickOutside);
//       };
//     }
//   }, [isOpen]);

//   // Open filter dropdown - FIXED: Initialize with array, not Set
//   const handleToggle = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     if (!isOpen) {
//       setTempSelectedValues([...selectedValues]); // Ensure we copy the array
//     }
//     setIsOpen(!isOpen);
//   };

//   // Checkbox filter selection - FIXED: Use array operations instead of Set
//   const handleTempFilterChange = useCallback((value, checked) => {
//     // Don't stop propagation here - we want the checkbox to work normally
//     setTempSelectedValues((prev) => {
//       if (checked) {
//         return [...prev, value];
//       } else {
//         return prev.filter(v => v !== value);
//       }
//     });
//   }, []);

//   const handleTempSelectAll = useCallback(
//     (checked) => {
//       if (checked) setTempSelectedValues(values);
//       else setTempSelectedValues([]);
//     },
//     [values]
//   );

//   // Apply checkbox filter - FIXED: Use array format for columnFilters
//   const handleApplyFilter = useCallback(
//     (e) => {
//       if (e) {
//         e.preventDefault();
//         e.stopPropagation();
//       }

//       if (setColumnFilters) {
//         const newFilters = columnFilters.filter(filter => filter.id !== column);

//         // Only add filter if some values are selected (not all)
//         if (tempSelectedValues.length > 0 && tempSelectedValues.length < values.length) {
//           newFilters.push({
//             id: column,
//             value: tempSelectedValues,
//           });
//         }

//         setColumnFilters(newFilters);
//       }
//       setIsOpen(false);
//     },
//     [column, setColumnFilters, tempSelectedValues, columnFilters, values.length]
//   );

//   // Clear filter for this column - FIXED: Use array operations
//   const handleClearFilter = useCallback(
//     (e) => {
//       if (e) {
//         e.preventDefault();
//         e.stopPropagation();
//       }

//       if (setColumnFilters) {
//         const newFilters = columnFilters.filter(filter => filter.id !== column);
//         setColumnFilters(newFilters);
//       }
//       setTempSelectedValues([]);
//       setIsOpen(false);
//     },
//     [column, setColumnFilters, columnFilters]
//   );

//   // Cancel filter - FIXED: Use array, not Set
//   const handleCancelFilter = useCallback(
//     (e) => {
//       if (e) {
//         e.preventDefault();
//         e.stopPropagation();
//       }

//       setTempSelectedValues([...selectedValues]);
//       setSearchFilter("");
//       setIsOpen(false);
//     },
//     [selectedValues]
//   );

//   // Advanced filter logic - FIXED: Return array, not Set
//   const applyAdvancedFilter = useCallback(
//     (e) => {
//       if (e) e.stopPropagation();
//       if (!filterValue.trim()) return;

//       const matchingValues = [];
//       values.forEach((itemValue) => {
//         let match = false;
//         switch (operator) {
//           // case "=":
//           //   match = itemValue === filterValue;
//           //   break;
//           case "=":
//             match = String(itemValue ?? "").toLowerCase() === String(filterValue ?? "").toLowerCase();
//             break;

//           case "!=":
//             match = itemValue !== filterValue;
//             break;
//           case "contains":
//             match = String(itemValue ?? "")
//               .toLowerCase()
//               .includes(String(filterValue ?? "").toLowerCase());
//             break;
//           case "startsWith":
//             match = String(itemValue ?? "")
//               .toLowerCase()
//               .startsWith(String(filterValue ?? "").toLowerCase());
//             break;
//           case "endsWith":
//             match = String(itemValue ?? "")
//               .toLowerCase()
//               .endsWith(String(filterValue ?? "").toLowerCase());
//             break;
//           case "in":
//             match = filterValue
//               .split(",")
//               .map((v) => v.trim())
//               .includes(itemValue);
//             break;
//           case "notIn":
//             match = !filterValue
//               .split(",")
//               .map((v) => v.trim())
//               .includes(itemValue);
//             break;
//           default:
//             match = true;
//         }
//         if (match) matchingValues.push(itemValue);
//       });

//       if (setColumnFilters) {
//         const newFilters = columnFilters.filter(filter => filter.id !== column);

//         if (matchingValues.length > 0) {
//           newFilters.push({
//             id: column,
//             value: matchingValues,
//           });
//         }

//         setColumnFilters(newFilters);
//       }
//       setIsOpen(false);
//     },
//     [column, setColumnFilters, filterValue, operator, values, columnFilters]
//   );

//   const resetAdvancedFilter = useCallback(
//     (e) => {
//       if (e) e.stopPropagation();
//       setFilterValue("");
//       setOperator("=");
//       if (setColumnFilters) {
//         const newFilters = columnFilters.filter(filter => filter.id !== column);
//         setColumnFilters(newFilters);
//       }
//     },
//     [column, setColumnFilters, columnFilters]
//   );

//   const handleFilterClick = useCallback((e) => e.stopPropagation(), []);

//   return (
//     <Popover open={isOpen} onOpenChange={setIsOpen}>
//       <PopoverTrigger asChild>
//         <button
//           ref={buttonRef}
//           onClick={handleToggle}
//           className={`h-3 w-3 transition-transform ${
//             isOpen ? "rotate-180" : ""
//           } ${selectedValues.length > 0 ? 'text-blue-600' : 'text-gray-500'}`}
//           aria-label={`Filter column ${column}`}
//         >
//           <ChevronDown className="h-3 w-3" />
//         </button>
//       </PopoverTrigger>

//       <PopoverContent
//         ref={dropdownRef}
//         className={`absolute mt-1 w-80 bg-gray-200 dark:bg-slate-900 border border-gray-400 dark:border-gray-700 rounded-lg shadow-lg z-[9999] ${
//           position === "bottom-left" ? "right-0" : "left-0"
//         }`}
//         style={{ maxWidth: "calc(100vw - 20px)" }}
//       >
//         {/* Header Buttons */}
//         <div
//           className="p-2 border-b border-gray-200 dark:border-gray-700"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <div className="flex gap-1 mb-1">
//             <button
//               onClick={(e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 setFilterMode("checkbox");
//               }}
//               className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                 filterMode === "checkbox"
//                   ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                   : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//               }`}
//             >
//               Checkbox Filter
//             </button>
//             <button
//               onClick={(e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 setFilterMode("advanced");
//               }}
//               className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                 filterMode === "advanced"
//                   ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                   : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//               }`}
//             >
//               Advanced Filter
//             </button>
//           </div>

//           {/* Sort Buttons */}
//           <div className="flex gap-1">
//             <button
//               onClick={(e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 setSortOrder("asc");
//               }}
//               className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                 sortOrder === "asc"
//                   ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                   : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//               }`}
//             >
//               A→Z
//             </button>
//             <button
//               onClick={(e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 setSortOrder("desc");
//               }}
//               className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                 sortOrder === "desc"
//                   ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                   : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//               }`}
//             >
//               Z→A
//             </button>
//           </div>

//           {/* Search Box */}
//           {filterMode === "checkbox" && (
//             <div className="relative mt-2">
//               <Search className="absolute left-2 top-2 h-3 w-3 text-gray-800 dark:text-white pointer-events-none" />
//               <input
//                 type="text"
//                 placeholder="Search values..."
//                 value={searchFilter}
//                 onChange={(e) => {
//                   e.stopPropagation();
//                   setSearchFilter(e.target.value)
//                 }}
//                  onClick={(e) => e.stopPropagation()}
//                 className="w-full pl-7 h-7 text-sm text-gray-800 dark:text-white border dark:border-gray-300 border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//           )}
//         </div>

//         {/* Filter Content */}
//         {filterMode === "checkbox" ? (
//           <>
//             <div
//               className="p-2 border-b border-gray-400 dark:border-gray-700"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="flex items-center space-x-2">
//                 <input
//                   type="checkbox"
//                   id={`select-all-${column}`}
//                   checked={isAllSelected}
//                   ref={(el) => el && (el.indeterminate = isIndeterminate)}
//                   onChange={(e) => {
//                     e.stopPropagation();
//                     handleTempSelectAll(e.target.checked)
//                   }}
//                   className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
//                 />
//                 <label
//                   htmlFor={`select-all-${column}`}
//                   className="text-xs text-gray-800 dark:text-white font-medium"
//                 >
//                   Select All
//                 </label>
//                 {selectedValues.length > 0 && (
//                   <button
//                     onClick={handleClearFilter}
//                     className="text-xs text-blue-600 hover:text-blue-800 ml-auto"
//                   >
//                     Clear
//                   </button>
//                 )}
//               </div>
//             </div>

//             <div
//               className="max-h-32 overflow-y-auto"
//               onClick={(e) => e.stopPropagation()}
//             >
//               {filteredValues.length === 0 ? (
//                 <div className="p-3 text-xs text-center text-gray-800 dark:text-white">
//                   ❌ Sorry, no matching data found.
//                 </div>
//               ) : (
//                 filteredValues.map((value) => (
//                   <div
//                     key={value}
//                     onClick={(e) => e.stopPropagation()}
//                     className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700"
//                   >
//                     <input
//                       type="checkbox"
//                       id={`${column}-${value}`}
//                       // FIXED: Use array includes instead of Set has
//                       checked={tempSelectedValues.includes(value)}
//                       onChange={(e) =>{
//                         e.stopPropagation();
//                         handleTempFilterChange(value, e.target.checked)
//                       }}
//                       onClick={(e) => e.stopPropagation()}
//                       className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
//                     />
//                     <label
//                       htmlFor={`${column}-${value}`}
//                       className="text-xs text-gray-800 dark:text-white flex-1 cursor-pointer truncate"
//                       title={value}
//                     >
//                       {value}
//                     </label>
//                   </div>
//                 ))
//               )}
//             </div>

//             <div
//               className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <button
//                 onClick={handleApplyFilter}
//                 className="flex-1 h-8 text-sm bg-black text-white dark:bg-white dark:text-black rounded hover:bg-blue-600 transition-colors"
//               >
//                 OK
//               </button>
//               <button
//                 onClick={handleCancelFilter}
//                 className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//               >
//                 Cancel
//               </button>
//             </div>
//           </>
//         ) : (
//           // Advanced Filter Section
//           <div className="p-3 space-y-3" onClick={(e) => e.stopPropagation()}>
//             <div>
//               <label className="text-sm font-medium mb-1 block">Operator</label>
//               <select
//                 value={operator}
//                 onChange={(e) => setOperator(e.target.value)}
//                 className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="=">Equal (=)</option>
//                 <option value="!=">Not Equal (!=)</option>
//                 <option value="contains">Contains</option>
//                 <option value="startsWith">Starts With</option>
//                 <option value="endsWith">Ends With</option>
//                 <option value="in">In (comma separated)</option>
//                 <option value="notIn">Not In (comma separated)</option>
//               </select>
//             </div>

//             <div>
//               <label className="text-sm font-medium mb-1 block">Value</label>
//               <input
//                 type="text"
//                 placeholder={
//                   operator === "in" || operator === "notIn"
//                     ? "value1, value2, value3"
//                     : "Enter value..."
//                 }
//                 value={filterValue}
//                 onChange={(e) => setFilterValue(e.target.value)}
//                 onKeyPress={(e) => e.key === "Enter" && applyAdvancedFilter(e)}
//                 className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             <div className="flex gap-2">
//               <button
//                 onClick={applyAdvancedFilter}
//                 disabled={!filterValue.trim()}
//                 className="flex-1 h-8 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//               >
//                 Apply
//               </button>
//               <button
//                 onClick={resetAdvancedFilter}
//                 className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//               >
//                 Reset
//               </button>
//             </div>

//             {/* Preview Section */}
//             <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
//               <label className="text-xs font-medium text-gray-500">
//                 Preview ({operator} "{filterValue}"):
//               </label>
//               <div className="max-h-24 overflow-y-auto mt-1 text-xs">
//                 {values
//                   .filter((itemValue) => {
//                     switch (operator) {
//                       case "=":
//                         return itemValue === filterValue;
//                       case "!=":
//                         return itemValue !== filterValue;
//                       case "contains":
//                         return String(itemValue ?? "")
//                           .toLowerCase()
//                           .includes(String(filterValue ?? "").toLowerCase());
//                       case "startsWith":
//                         return String(itemValue ?? "")
//                           .toLowerCase()
//                           .startsWith(String(filterValue ?? "").toLowerCase());
//                       case "endsWith":
//                         return String(itemValue ?? "")
//                           .toLowerCase()
//                           .endsWith(String(filterValue ?? "").toLowerCase());
//                       case "in":
//                         return filterValue
//                           .split(",")
//                           .map((v) => v.trim())
//                           .includes(itemValue);
//                       case "notIn":
//                         return !filterValue
//                           .split(",")
//                           .map((v) => v.trim())
//                           .includes(itemValue);
//                       default:
//                         return true;
//                     }
//                   })
//                   .slice(0, 10)
//                   .map((value, idx) => (
//                     <div key={idx} className="text-gray-500 py-0.5">
//                       {value}
//                     </div>
//                   ))}
//               </div>
//             </div>
//           </div>
//         )}
//       </PopoverContent>
//     </Popover>
//   );
// };

// export default ExcelFilter;

// ExcelFilter.jsx - WITH ORIGINAL STYLING
// import { useState, useEffect, useRef, useCallback } from "react";
// import { ChevronDown, Search } from "lucide-react";

// const ExcelFilter = ({
//   column,
//   columnValues,
//   columnFilters,
//   setColumnFilters,
// }) => {
//   const [searchFilter, setSearchFilter] = useState("");
//   const [filterMode, setFilterMode] = useState("checkbox");
//   const [operator, setOperator] = useState("=");
//   const [filterValue, setFilterValue] = useState("");
//   const [tempSelectedValues, setTempSelectedValues] = useState([]);
//   const [sortOrder, setSortOrder] = useState("asc");
//   const [isOpen, setIsOpen] = useState(false);
//   const [position, setPosition] = useState("bottom-right");
//   const dropdownRef = useRef(null);
//   const buttonRef = useRef(null);
//   const initializedRef = useRef(false);

//   const values = columnValues[column] || [];

//   // Get current filter values for this column
//   const currentFilter = columnFilters.find(filter => filter.id === column);
//   const selectedValues = currentFilter?.value || [];

//   // Initialize when opening
//   useEffect(() => {
//     if (isOpen && !initializedRef.current) {
//       setTempSelectedValues([...selectedValues]);
//       initializedRef.current = true;
//     }
//     if (!isOpen) {
//       initializedRef.current = false;
//     }
//   }, [isOpen, selectedValues]);

//   // Determine dropdown placement
//   useEffect(() => {
//     if (isOpen && buttonRef.current) {
//       const rect = buttonRef.current.getBoundingClientRect();
//       const viewportWidth = window.innerWidth;
//       if (rect.left > viewportWidth / 2) setPosition("bottom-left");
//       else setPosition("bottom-right");
//     }
//   }, [isOpen]);

//   // Sorting logic (A→Z / Z→A)
//   const sortedValues = [...values].sort((a, b) => {
//     const aNum = parseFloat(a);
//     const bNum = parseFloat(b);
//     if (!isNaN(aNum) && !isNaN(bNum))
//       return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
//     const comparison = a.localeCompare(b);
//     return sortOrder === "asc" ? comparison : -comparison;
//   });

//   // Search filter logic
//   const filteredValues = sortedValues.filter((value) =>
//     String(value ?? "")
//       .toLowerCase()
//       .includes(String(searchFilter ?? "").toLowerCase())
//   );

//   // Checkbox selection states
//   const isAllSelected = tempSelectedValues.length === values.length && values.length > 0;
//   const isIndeterminate = tempSelectedValues.length > 0 && tempSelectedValues.length < values.length;

//   // Close when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target) &&
//         buttonRef.current &&
//         !buttonRef.current.contains(event.target)
//       ) {
//         setIsOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Toggle dropdown
//   const handleToggle = (e) => {
//     e.stopPropagation();
//     setIsOpen(!isOpen);
//   };

//   // Checkbox filter selection
//   const handleTempFilterChange = useCallback((value, checked) => {
//     setTempSelectedValues((prev) => {
//       if (checked) {
//         return [...prev, value];
//       } else {
//         return prev.filter(v => v !== value);
//       }
//     });
//   }, []);

//   const handleTempSelectAll = useCallback(
//     (checked) => {
//       if (checked) setTempSelectedValues(values);
//       else setTempSelectedValues([]);
//     },
//     [values]
//   );

//   // Apply checkbox filter
//   const handleApplyFilter = useCallback(() => {
//     if (setColumnFilters) {
//       const newFilters = columnFilters.filter(filter => filter.id !== column);

//       // Only add filter if some values are selected (not all)
//       if (tempSelectedValues.length > 0 && tempSelectedValues.length < values.length) {
//         newFilters.push({
//           id: column,
//           value: tempSelectedValues,
//         });
//       }

//       setColumnFilters(newFilters);
//     }
//     setIsOpen(false);
//   }, [column, setColumnFilters, tempSelectedValues, columnFilters, values.length]);

//   // Clear filter for this column
//   const handleClearFilter = useCallback(() => {
//     if (setColumnFilters) {
//       const newFilters = columnFilters.filter(filter => filter.id !== column);
//       setColumnFilters(newFilters);
//     }
//     setTempSelectedValues([]);
//     setIsOpen(false);
//   }, [column, setColumnFilters, columnFilters]);

//   // Cancel filter
//   const handleCancelFilter = useCallback(() => {
//     setTempSelectedValues([...selectedValues]);
//     setSearchFilter("");
//     setIsOpen(false);
//   }, [selectedValues]);

//   // Advanced filter logic
//   const applyAdvancedFilter = useCallback(() => {
//     if (!filterValue.trim()) return;

//     const matchingValues = [];
//     values.forEach((itemValue) => {
//       let match = false;
//       switch (operator) {
//         case "=":
//           match = String(itemValue ?? "").toLowerCase() === String(filterValue ?? "").toLowerCase();
//           break;
//         case "!=":
//           match = itemValue !== filterValue;
//           break;
//         case "contains":
//           match = String(itemValue ?? "")
//             .toLowerCase()
//             .includes(String(filterValue ?? "").toLowerCase());
//           break;
//         case "startsWith":
//           match = String(itemValue ?? "")
//             .toLowerCase()
//             .startsWith(String(filterValue ?? "").toLowerCase());
//           break;
//         case "endsWith":
//           match = String(itemValue ?? "")
//             .toLowerCase()
//             .endsWith(String(filterValue ?? "").toLowerCase());
//           break;
//         case "in":
//           match = filterValue
//             .split(",")
//             .map((v) => v.trim())
//             .includes(itemValue);
//           break;
//         case "notIn":
//           match = !filterValue
//             .split(",")
//             .map((v) => v.trim())
//             .includes(itemValue);
//           break;
//         default:
//           match = true;
//       }
//       if (match) matchingValues.push(itemValue);
//     });

//     if (setColumnFilters) {
//       const newFilters = columnFilters.filter(filter => filter.id !== column);

//       if (matchingValues.length > 0) {
//         newFilters.push({
//           id: column,
//           value: matchingValues,
//         });
//       }

//       setColumnFilters(newFilters);
//     }
//     setIsOpen(false);
//   }, [column, setColumnFilters, filterValue, operator, values, columnFilters]);

//   const resetAdvancedFilter = useCallback(() => {
//     setFilterValue("");
//     setOperator("=");
//     if (setColumnFilters) {
//       const newFilters = columnFilters.filter(filter => filter.id !== column);
//       setColumnFilters(newFilters);
//     }
//   }, [column, setColumnFilters, columnFilters]);

//   // Handle Enter key in advanced filter
//   const handleKeyPress = (e) => {
//     if (e.key === "Enter") {
//       applyAdvancedFilter();
//     }
//   };

//   return (
//     <div className="relative inline-block">
//       <button
//         ref={buttonRef}
//         onClick={handleToggle}
//         className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""} ${selectedValues.length > 0 ? 'text-blue-600' : 'text-gray-500'}`}
//       >
//         <ChevronDown className="h-3 w-3" />
//       </button>

//       {isOpen && (
//         <div
//           ref={dropdownRef}
//           className={`fixed inset-0 z-[9998]`}
//           onClick={() => setIsOpen(false)}
//         >
//           <div
//             className={`absolute mt-1 w-80 bg-gray-200 dark:bg-slate-900 border border-gray-400 dark:border-gray-700 rounded-lg shadow-lg z-[9999] ${
//               position === "bottom-left" ? "right-0" : "left-0"
//             }`}
//             style={{ maxWidth: "calc(100vw - 20px)" }}
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Header Buttons */}
//             <div className="p-2 border-b border-gray-200 dark:border-gray-700">
//               <div className="flex gap-1 mb-1">
//                 <button
//                   onClick={() => setFilterMode("checkbox")}
//                   className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                     filterMode === "checkbox"
//                       ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                       : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//                   }`}
//                 >
//                   Checkbox Filter
//                 </button>
//                 <button
//                   onClick={() => setFilterMode("advanced")}
//                   className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                     filterMode === "advanced"
//                       ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                       : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//                   }`}
//                 >
//                   Advanced Filter
//                 </button>
//               </div>

//               {/* Sort Buttons */}
//               <div className="flex gap-1">
//                 <button
//                   onClick={() => setSortOrder("asc")}
//                   className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                     sortOrder === "asc"
//                       ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                       : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//                   }`}
//                 >
//                   A→Z
//                 </button>
//                 <button
//                   onClick={() => setSortOrder("desc")}
//                   className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
//                     sortOrder === "desc"
//                       ? "bg-black dark:bg-gray-100 text-white dark:text-black"
//                       : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
//                   }`}
//                 >
//                   Z→A
//                 </button>
//               </div>

//               {/* Search Box */}
//               {filterMode === "checkbox" && (
//                 <div className="relative mt-2">
//                   <Search className="absolute left-2 top-2 h-3 w-3 text-gray-800 dark:text-white pointer-events-none" />
//                   <input
//                     type="text"
//                     placeholder="Search values..."
//                     value={searchFilter}
//                     onChange={(e) => setSearchFilter(e.target.value)}
//                     className="w-full pl-7 h-7 text-sm text-gray-800 dark:text-white border dark:border-gray-300 border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />
//                 </div>
//               )}
//             </div>

//             {/* Filter Content */}
//             {filterMode === "checkbox" ? (
//               <>
//                 <div className="p-2 border-b border-gray-400 dark:border-gray-700">
//                   <div className="flex items-center space-x-2">
//                     <input
//                       type="checkbox"
//                       id={`select-all-${column}`}
//                       checked={isAllSelected}
//                       ref={(el) => el && (el.indeterminate = isIndeterminate)}
//                       onChange={(e) => handleTempSelectAll(e.target.checked)}
//                       className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
//                     />
//                     <label
//                       htmlFor={`select-all-${column}`}
//                       className="text-xs text-gray-800 dark:text-white font-medium"
//                     >
//                       Select All
//                     </label>
//                     {selectedValues.length > 0 && (
//                       <button
//                         onClick={handleClearFilter}
//                         className="text-xs text-blue-600 hover:text-blue-800 ml-auto"
//                       >
//                         Clear
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 <div className="max-h-32 overflow-y-auto">
//                   {filteredValues.length === 0 ? (
//                     <div className="p-3 text-xs text-center text-gray-800 dark:text-white">
//                       ❌ Sorry, no matching data found.
//                     </div>
//                   ) : (
//                     filteredValues.map((value) => (
//                       <div
//                         key={value}
//                         className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700"
//                       >
//                         <input
//                           type="checkbox"
//                           id={`${column}-${value}`}
//                           checked={tempSelectedValues.includes(value)}
//                           onChange={(e) =>
//                             handleTempFilterChange(value, e.target.checked)
//                           }
//                           className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
//                         />
//                         <label
//                           htmlFor={`${column}-${value}`}
//                           className="text-xs text-gray-800 dark:text-white flex-1 cursor-pointer truncate"
//                           title={value}
//                         >
//                           {value}
//                         </label>
//                       </div>
//                     ))
//                   )}
//                 </div>

//                 <div className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2">
//                   <button
//                     onClick={handleApplyFilter}
//                     className="flex-1 h-8 text-sm bg-black text-white dark:bg-white dark:text-black rounded hover:bg-blue-600 transition-colors"
//                   >
//                     OK
//                   </button>
//                   <button
//                     onClick={handleCancelFilter}
//                     className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               </>
//             ) : (
//               // Advanced Filter Section
//               <div className="p-3 space-y-3">
//                 <div>
//                   <label className="text-sm font-medium mb-1 block">Operator</label>
//                   <select
//                     value={operator}
//                     onChange={(e) => setOperator(e.target.value)}
//                     className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   >
//                     <option value="=">Equal (=)</option>
//                     <option value="!=">Not Equal (!=)</option>
//                     <option value="contains">Contains</option>
//                     <option value="startsWith">Starts With</option>
//                     <option value="endsWith">Ends With</option>
//                     <option value="in">In (comma separated)</option>
//                     <option value="notIn">Not In (comma separated)</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className="text-sm font-medium mb-1 block">Value</label>
//                   <input
//                     type="text"
//                     placeholder={
//                       operator === "in" || operator === "notIn"
//                         ? "value1, value2, value3"
//                         : "Enter value..."
//                     }
//                     value={filterValue}
//                     onChange={(e) => setFilterValue(e.target.value)}
//                     onKeyPress={handleKeyPress}
//                     className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />
//                 </div>

//                 <div className="flex gap-2">
//                   <button
//                     onClick={applyAdvancedFilter}
//                     disabled={!filterValue.trim()}
//                     className="flex-1 h-8 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                   >
//                     Apply
//                   </button>
//                   <button
//                     onClick={resetAdvancedFilter}
//                     className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                   >
//                     Reset
//                   </button>
//                 </div>

//                 {/* Preview Section */}
//                 <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
//                   <label className="text-xs font-medium text-gray-500">
//                     Preview ({operator} "{filterValue}"):
//                   </label>
//                   <div className="max-h-24 overflow-y-auto mt-1 text-xs">
//                     {values
//                       .filter((itemValue) => {
//                         switch (operator) {
//                           case "=":
//                             return itemValue === filterValue;
//                           case "!=":
//                             return itemValue !== filterValue;
//                           case "contains":
//                             return String(itemValue ?? "")
//                               .toLowerCase()
//                               .includes(String(filterValue ?? "").toLowerCase());
//                           case "startsWith":
//                             return String(itemValue ?? "")
//                               .toLowerCase()
//                               .startsWith(String(filterValue ?? "").toLowerCase());
//                           case "endsWith":
//                             return String(itemValue ?? "")
//                               .toLowerCase()
//                               .endsWith(String(filterValue ?? "").toLowerCase());
//                           case "in":
//                             return filterValue
//                               .split(",")
//                               .map((v) => v.trim())
//                               .includes(itemValue);
//                           case "notIn":
//                             return !filterValue
//                               .split(",")
//                               .map((v) => v.trim())
//                               .includes(itemValue);
//                           default:
//                             return true;
//                         }
//                       })
//                       .slice(0, 10)
//                       .map((value, idx) => (
//                         <div key={idx} className="text-gray-500 py-0.5">
//                           {value}
//                         </div>
//                       ))}
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ExcelFilter;

// ExcelFilter.jsx - FIXED POSITIONING VERSION
import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronDown, Search } from "lucide-react";

const ExcelFilter = ({
  column,
  columnValues,
  columnFilters,
  setColumnFilters,
}) => {
  const [searchFilter, setSearchFilter] = useState("");
  const [filterMode, setFilterMode] = useState("checkbox");
  const [operator, setOperator] = useState("=");
  const [filterValue, setFilterValue] = useState("");
  const [tempSelectedValues, setTempSelectedValues] = useState([]);
  const [sortOrder, setSortOrder] = useState("asc");
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState("bottom-right");
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  const initializedRef = useRef(false);

  const values = columnValues[column] || [];

  // Get current filter values for this column
  const currentFilter = columnFilters.find((filter) => filter.id === column);
  const selectedValues = currentFilter?.value || [];

  // Initialize when opening
  useEffect(() => {
    if (isOpen && !initializedRef.current) {
      setTempSelectedValues([...selectedValues]);
      initializedRef.current = true;
    }
    if (!isOpen) {
      initializedRef.current = false;
    }
  }, [isOpen, selectedValues]);

  // Determine dropdown placement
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
    String(value ?? "")
      .toLowerCase()
      .includes(String(searchFilter ?? "").toLowerCase())
  );

  // Checkbox selection states
  const isAllSelected =
    tempSelectedValues.length === values.length && values.length > 0;
  const isIndeterminate =
    tempSelectedValues.length > 0 && tempSelectedValues.length < values.length;

  // Close when clicking outside - FIXED
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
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

  // Toggle dropdown
  const handleToggle = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  // Checkbox filter selection
  const handleTempFilterChange = useCallback((value, checked) => {
    setTempSelectedValues((prev) => {
      if (checked) {
        return [...prev, value];
      } else {
        return prev.filter((v) => v !== value);
      }
    });
  }, []);

  const handleTempSelectAll = useCallback(
    (checked) => {
      if (checked) setTempSelectedValues(values);
      else setTempSelectedValues([]);
    },
    [values]
  );

  // Apply checkbox filter
  const handleApplyFilter = useCallback(() => {
    if (setColumnFilters) {
      const newFilters = columnFilters.filter((filter) => filter.id !== column);

      // Only add filter if some values are selected (not all)
      if (
        tempSelectedValues.length > 0 &&
        tempSelectedValues.length < values.length
      ) {
        newFilters.push({
          id: column,
          value: tempSelectedValues,
        });
      }

      setColumnFilters(newFilters);
    }
    setIsOpen(false);
  }, [
    column,
    setColumnFilters,
    tempSelectedValues,
    columnFilters,
    values.length,
  ]);

  // Clear filter for this column
  const handleClearFilter = useCallback(() => {
    if (setColumnFilters) {
      const newFilters = columnFilters.filter((filter) => filter.id !== column);
      setColumnFilters(newFilters);
    }
    setTempSelectedValues([]);
    setIsOpen(false);
  }, [column, setColumnFilters, columnFilters]);

  // Cancel filter
  const handleCancelFilter = useCallback(() => {
    setTempSelectedValues([...selectedValues]);
    setSearchFilter("");
    setIsOpen(false);
  }, [selectedValues]);

  // Advanced filter logic
  const applyAdvancedFilter = useCallback(() => {
    if (!filterValue.trim()) return;

    const matchingValues = [];
    values.forEach((itemValue) => {
      let match = false;
      switch (operator) {
        case "=":
          match =
            String(itemValue ?? "").toLowerCase() ===
            String(filterValue ?? "").toLowerCase();
          break;
        case "!=":
          match = itemValue !== filterValue;
          break;
        case "contains":
          match = String(itemValue ?? "")
            .toLowerCase()
            .includes(String(filterValue ?? "").toLowerCase());
          break;
        case "startsWith":
          match = String(itemValue ?? "")
            .toLowerCase()
            .startsWith(String(filterValue ?? "").toLowerCase());
          break;
        case "endsWith":
          match = String(itemValue ?? "")
            .toLowerCase()
            .endsWith(String(filterValue ?? "").toLowerCase());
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
      if (match) matchingValues.push(itemValue);
    });

    if (setColumnFilters) {
      const newFilters = columnFilters.filter((filter) => filter.id !== column);

      if (matchingValues.length > 0) {
        newFilters.push({
          id: column,
          value: matchingValues,
        });
      }

      setColumnFilters(newFilters);
    }
    setIsOpen(false);
  }, [column, setColumnFilters, filterValue, operator, values, columnFilters]);

  const resetAdvancedFilter = useCallback(() => {
    setFilterValue("");
    setOperator("=");
    if (setColumnFilters) {
      const newFilters = columnFilters.filter((filter) => filter.id !== column);
      setColumnFilters(newFilters);
    }
  }, [column, setColumnFilters, columnFilters]);

  // Handle Enter key in advanced filter
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      applyAdvancedFilter();
    }
  };

  return (
    <div className="relative inline-block ">
      <button
        ref={buttonRef}
        onClick={handleToggle}
        className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""
          } ${selectedValues.length > 0 ? "text-blue-600" : "text-gray-500"}`}
      >
        <ChevronDown className="h-3 w-3" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 "
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown positioned relative to button */}
          <div
            ref={dropdownRef}
            className={`fixed z-[99999999] ${position === "bottom-left" ? "right-0" : "left-0"
              }  mt-1 w-80 bg-gray-200  dark:bg-slate-900 border  border-gray-400 dark:border-gray-700 rounded-lg shadow-lg `}
            style={{
              maxWidth: "calc(100vw - 20px)",
              // Ensure it doesn't go off screen
              ...(position === "bottom-left" ? { right: 0 } : { left: 0 }),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Buttons */}
            <div className="p-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex gap-1 mb-1">
                <button
                  onClick={() => setFilterMode("checkbox")}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${filterMode === "checkbox"
                    ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                    : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
                    }`}
                >
                  Checkbox Filter
                </button>
                <button
                  onClick={() => setFilterMode("advanced")}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${filterMode === "advanced"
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
                  onClick={() => setSortOrder("asc")}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${sortOrder === "asc"
                    ? "bg-black dark:bg-gray-100 text-white dark:text-black"
                    : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
                    }`}
                >
                  A→Z
                </button>
                <button
                  onClick={() => setSortOrder("desc")}
                  className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${sortOrder === "desc"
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
                    className="w-full pl-7 h-7 text-sm text-gray-800 dark:text-white border dark:border-gray-300 border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            {/* Filter Content */}
            {filterMode === "checkbox" ? (
              <>
                <div className="p-2    border-b border-gray-400 dark:border-gray-700">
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
                    {selectedValues.length > 0 && (
                      <button
                        onClick={handleClearFilter}
                        className="text-xs text-blue-600 hover:text-blue-800 ml-auto"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-32 overflow-y-auto">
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
                          checked={tempSelectedValues.includes(value)}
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

                <div className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2">
                  <button
                    onClick={handleApplyFilter}
                    className="flex-1 h-8 text-sm bg-black text-white dark:bg-white dark:text-black rounded hover:bg-gray-600 transition-colors"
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
              <div className="p-3 space-y-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Operator
                  </label>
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
                  <label className="text-sm font-medium mb-1 block">
                    Value
                  </label>
                  <input
                    type="text"
                    placeholder={
                      operator === "in" || operator === "notIn"
                        ? "value1, value2, value3"
                        : "Enter value..."
                    }
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={applyAdvancedFilter}
                    disabled={!filterValue.trim()}
                    className="flex-1 h-8 text-sm bg-gray-900 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                  <label className="text-xs font-medium text-gray-500">
                    Preview ({operator} "{filterValue}"):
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
                            return String(itemValue ?? "")
                              .toLowerCase()
                              .includes(
                                String(filterValue ?? "").toLowerCase()
                              );
                          case "startsWith":
                            return String(itemValue ?? "")
                              .toLowerCase()
                              .startsWith(
                                String(filterValue ?? "").toLowerCase()
                              );
                          case "endsWith":
                            return String(itemValue ?? "")
                              .toLowerCase()
                              .endsWith(
                                String(filterValue ?? "").toLowerCase()
                              );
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
                        <div key={idx} className="text-gray-500 py-0.5">
                          {value}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ExcelFilter;

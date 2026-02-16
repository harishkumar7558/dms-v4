import React from 'react';
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CustomPagination = ({
  currentPage = 1,
  totalItems = 0,
  itemsPerPage = 10,
  itemsPerPageOptions = [5, 10, 25, 50, 100],
  onPageChange,
  onItemsPerPageChange,
  className = "",
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const handlePrevious = (e) => {
    e?.preventDefault?.();
    if (currentPage > 1) {
      onPageChange?.(currentPage - 1);
    }
  };

  const handleNext = (e) => {
    e?.preventDefault?.();
    if (currentPage < totalPages) {
      onPageChange?.(currentPage + 1);
    }
  };

  const handleItemsPerPageChange = (value) => {
    const newItemsPerPage = Number(value);
    onItemsPerPageChange?.(newItemsPerPage);
    
    // Reset to first page when items per page changes
    onPageChange?.(1);
  };

  if (totalItems === 0) return null;

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className={`flex flex-col md:flex-row px-2 py-1 rounded-lg bg-gray-50 dark:bg-gray-800 items-center justify-between w-full gap-4 ${className}`}>
      {/* Left side: Showing entries info */}
      <div className="text-xs text-muted-foreground whitespace-nowrap">
        Showing{" "}
        <span className="font-medium">{startItem}</span> to{" "}
        <span className="font-medium">{endItem}</span>{" "}
        of <span className="font-medium">{totalItems}</span>{" "}
        {totalItems === 1 ? 'entry' : 'entries'}
      </div>

      {/* Right side: Rows per page + Pagination buttons */}
      <div className="flex items-center gap-4">
        {/* Rows per page selector */}
        <div className="flex items-center space-x-2">
          <p className="text-xs font-medium whitespace-nowrap">Rows per page</p>
          <Select
            value={`${itemsPerPage}`}
            onValueChange={handleItemsPerPageChange}
          >
            <SelectTrigger className="h-8 w-[70px] text-xs border border-gray-400 dark:border-gray-600">
              <SelectValue placeholder={itemsPerPage} />
            </SelectTrigger>
            <SelectContent>
              {itemsPerPageOptions.map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`} className="text-xs">
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Pagination buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevious}
            disabled={!hasPrevious}
            className="h-7 px-3 text-xs"
          >
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>

          <span className="text-xs mx-2 min-w-[60px] text-center">
            {currentPage} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNext}
            disabled={!hasNext}
            className="h-7 px-3 text-xs"
          >
           <ChevronRight className="ml-2 h-4 w-4" />  Next
          </Button>
        </div>
      </div>
    </div>
  );
};

// Alternative simpler version without the "X of Y" in middle
const CustomPaginationSimple = ({
  currentPage = 1,
  totalItems = 0,
  itemsPerPage = 10,
  itemsPerPageOptions = [5, 10, 25, 50, 100],
  onPageChange,
  onItemsPerPageChange,
  className = "",
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange?.(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange?.(currentPage + 1);
    }
  };

  const handleItemsPerPageChange = (value) => {
    const newItemsPerPage = Number(value);
    onItemsPerPageChange?.(newItemsPerPage);
    onPageChange?.(1);
  };

  if (totalItems === 0) return null;

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className={`flex flex-col md:flex-row bg-gray-50 dark:bg-gray-800 items-center justify-between w-full gap-4 ${className}`}>
      {/* Left side: Showing entries info */}
      <div className="text-xs text-muted-foreground whitespace-nowrap">
        Showing{" "}
        <span className="font-medium">{startItem}</span> to{" "}
        <span className="font-medium">{endItem}</span>{" "}
        of <span className="font-medium">{totalItems}</span>{" "}
        {totalItems === 1 ? 'entry' : 'entries'}
      </div>

      {/* Right side: Rows per page + Pagination buttons */}
      <div className="flex items-center gap-4">
        {/* Rows per page selector */}
        <div className="flex items-center space-x-2">
          <p className="text-xs font-medium whitespace-nowrap">Rows per page</p>
          <Select
            value={`${itemsPerPage}`}
            onValueChange={handleItemsPerPageChange}
          >
            <SelectTrigger className="h-8 w-[70px] text-xs border border-gray-400 dark:border-gray-600">
              <SelectValue placeholder={itemsPerPage} />
            </SelectTrigger>
            <SelectContent>
              {itemsPerPageOptions.map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`} className="text-xs">
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Pagination buttons - No "X of Y" in middle */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevious}
            disabled={!hasPrevious}
            className="h-7 px-3 text-xs"
          >
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNext}
            disabled={!hasNext}
            className="h-7 px-3 text-xs"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};

// Set default export
CustomPagination.defaultProps = {
  currentPage: 1,
  totalItems: 0,
  itemsPerPage: 10,
  itemsPerPageOptions: [5,10, 25, 50, 100],
  className: "",
};

export default CustomPagination;
export { CustomPaginationSimple };









// Not same like "GrossSalaryBatchart.jsx"
// import React from 'react';
// import {
//   Pagination as UIPagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationPrevious,
//   PaginationNext,
//   PaginationLink,
//   PaginationEllipsis,
// } from "@/components/ui/pagination";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import PropTypes from 'prop-types'

// const CustomPagination = ({
//   currentPage = 1,
//   totalItems = 0,
//   itemsPerPage = 10,
//   itemsPerPageOptions = [5, 10, 20, 30, 40, 50],
//   onPageChange,
//   onItemsPerPageChange,
//   showItemsPerPage = true,
//   showPageNumbers = true,
//   maxVisiblePages = 5,
//   className = "",
// }) => {
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
  
//   // Calculate visible page numbers
//   const getVisiblePages = () => {
//     if (totalPages <= maxVisiblePages) {
//       return Array.from({ length: totalPages }, (_, i) => i + 1);
//     }
    
//     const half = Math.floor(maxVisiblePages / 2);
//     let start = Math.max(currentPage - half, 1);
//     let end = Math.min(start + maxVisiblePages - 1, totalPages);
    
//     if (end - start + 1 < maxVisiblePages) {
//       start = Math.max(end - maxVisiblePages + 1, 1);
//     }
    
//     const pages = [];
//     for (let i = start; i <= end; i++) {
//       pages.push(i);
//     }
    
//     return pages;
//   };

//   const handlePrevious = (e) => {
//     e.preventDefault();
//     if (currentPage > 1) {
//       onPageChange?.(currentPage - 1);
//     }
//   };

//   const handleNext = (e) => {
//     e.preventDefault();
//     if (currentPage < totalPages) {
//       onPageChange?.(currentPage + 1);
//     }
//   };

//   const handlePageClick = (e, page) => {
//     e.preventDefault();
//     if (page >= 1 && page <= totalPages && page !== currentPage) {
//       onPageChange?.(page);
//     }
//   };

//   const handleItemsPerPageChange = (value) => {
//     const newItemsPerPage = Number(value);
//     onItemsPerPageChange?.(newItemsPerPage);
    
//     // Adjust current page if needed
//     const newTotalPages = Math.ceil(totalItems / newItemsPerPage);
//     if (currentPage > newTotalPages) {
//       onPageChange?.(newTotalPages || 1);
//     }
//   };

//   if (totalItems === 0) return null;

//   const visiblePages = getVisiblePages();
//   const hasPrevious = currentPage > 1;
//   const hasNext = currentPage < totalPages;
//   const startItem = (currentPage - 1) * itemsPerPage + 1;
//   const endItem = Math.min(currentPage * itemsPerPage, totalItems);

//   return (
//     <div className={`flex flex-col md:flex-row items-center justify-between w-full gap-4 ${className}`}>
//       {/* Showing items info */}
//       <div className="text-xs text-muted-foreground">
//         Showing{" "}
//         <span className="font-medium">{startItem}</span> to{" "}
//         <span className="font-medium">{endItem}</span>{" "}
//         of <span className="font-medium">{totalItems}</span>{" "}
//         {totalItems === 1 ? 'entry' : 'entries'}
//       </div>

//       <div className="flex items-center gap-4 sm:flex-row flex-col">
//         {/* Items per page selector */}
//         {showItemsPerPage && (
//           <div className="flex items-center space-x-2">
//             <p className="text-xs font-medium">Rows per page</p>
//             <Select
//               value={`${itemsPerPage}`}
//               onValueChange={handleItemsPerPageChange}
//             >
//               <SelectTrigger className="h-8 w-[70px] border dark:border-gray-300 border-gray-400">
//                 <SelectValue placeholder={itemsPerPage} />
//               </SelectTrigger>
//               <SelectContent side="top">
//                 {itemsPerPageOptions.map((pageSize) => (
//                   <SelectItem key={pageSize} value={`${pageSize}`}>
//                     {pageSize}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//         )}

//         {/* Pagination controls */}
//         <UIPagination className="w-auto">
//           <PaginationContent>
//             {/* Previous button */}
//             <PaginationItem>
//               <PaginationPrevious
//                 href="#"
//                 className="text-xs"
//                 onClick={handlePrevious}
//                 disabled={!hasPrevious}
//               />
//             </PaginationItem>

//             {/* Page numbers */}
//             {showPageNumbers && (
//               <>
//                 {/* First page */}
//                 {visiblePages[0] > 1 && (
//                   <>
//                     <PaginationItem>
//                       <PaginationLink
//                         href="#"
//                         onClick={(e) => handlePageClick(e, 1)}
//                         className="h-8 w-8"
//                       >
//                         1
//                       </PaginationLink>
//                     </PaginationItem>
//                     {visiblePages[0] > 2 && (
//                       <PaginationItem>
//                         <PaginationEllipsis />
//                       </PaginationItem>
//                     )}
//                   </>
//                 )}

//                 {/* Visible pages */}
//                 {visiblePages.map((page) => (
//                   <PaginationItem key={page}>
//                     <PaginationLink
//                       href="#"
//                       onClick={(e) => handlePageClick(e, page)}
//                       isActive={page === currentPage}
//                       className={`h-8 w-8 ${
//                         page === currentPage
//                           ? 'bg-primary text-primary-foreground'
//                           : ''
//                       }`}
//                     >
//                       {page}
//                     </PaginationLink>
//                   </PaginationItem>
//                 ))}

//                 {/* Last page */}
//                 {visiblePages[visiblePages.length - 1] < totalPages && (
//                   <>
//                     {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
//                       <PaginationItem>
//                         <PaginationEllipsis />
//                       </PaginationItem>
//                     )}
//                     <PaginationItem>
//                       <PaginationLink
//                         href="#"
//                         onClick={(e) => handlePageClick(e, totalPages)}
//                         className="h-8 w-8"
//                       >
//                         {totalPages}
//                       </PaginationLink>
//                     </PaginationItem>
//                   </>
//                 )}
//               </>
//             )}

//             {/* Current page display (simple version) */}
//             {!showPageNumbers && (
//               <PaginationItem className="rounded-lg border dark:border-gray-300 border-gray-400">
//                 <div className="flex items-center justify-center h-8 w-8 text-xs rounded-md border bg-transparent font-medium">
//                   {currentPage}
//                 </div>
//               </PaginationItem>
//             )}

//             {/* Next button */}
//             <PaginationItem>
//               <PaginationNext
//                 href="#"
//                 className="text-xs"
//                 onClick={handleNext}
//                 disabled={!hasNext}
//               />
//             </PaginationItem>
//           </PaginationContent>
//         </UIPagination>
//       </div>
//     </div>
//   );
// };

// // Prop types for better development experience
// CustomPagination.prototype = {
//   currentPage: PropTypes.number,
//   totalItems: PropTypes.number,
//   itemsPerPage: PropTypes.number,
//   itemsPerPageOptions: PropTypes.array,
//   onPageChange: PropTypes.func,
//   onItemsPerPageChange: PropTypes.func,
//   showItemsPerPage: PropTypes.bool,
//   showPageNumbers: PropTypes.bool,
//   maxVisiblePages: PropTypes.number,
//   className: PropTypes.string,
// };

// CustomPagination.defaultProps = {
//   currentPage: 1,
//   totalItems: 0,
//   itemsPerPage: 10,
//   itemsPerPageOptions: [5, 10, 20, 30, 40, 50],
//   showItemsPerPage: true,
//   showPageNumbers: true,
//   maxVisiblePages: 5,
//   className: "",
// };

// export default CustomPagination;
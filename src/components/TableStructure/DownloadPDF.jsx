import * as XLSX from "xlsx";
import { useCallback, useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Download, Printer } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "../ui/button";

const DownloadPDF = ({
  badgeTitle,
  visibleColumns = [],
  tableRef,
  formatHeader,
  formatDate,
  columnTypes = {},
  selectedRows = new Set(),
  filteredData = [],
}) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const { userData } = useAuth();

  const dropdownRef = useRef(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // FIXED: Better data handling
  const getDataToExport = useCallback(() => {
    console.log("🔍 DOWNLOAD DEBUG:");
    console.log("Selected rows:", Array.from(selectedRows));
    console.log("Filtered data count:", filteredData?.length || 0);
    console.log("Visible columns:", visibleColumns);

    // If no filtered data, return empty array
    if (!filteredData || filteredData.length === 0) {
      console.log("No filtered data available");
      return [];
    }

    // If rows are selected, try to resolve them intelligently. Selected rows
    // could be a Set of numeric indices (relative to filteredData), or a Set
    // of ids/keys. Try numeric indices first, then fallback to id-matching.
    if (selectedRows && selectedRows.size > 0) {
      const selArr = Array.from(selectedRows);

      // If every selected value is a number, treat them as indices
      const allNumbers = selArr.every((v) => typeof v === "number");
      if (allNumbers) {
        const selectedData = selArr
          .map((idx) => filteredData[idx])
          .filter(Boolean);
        console.log("Exporting selected data by index:", selectedData.length);
        if (selectedData.length > 0) return selectedData;
      }

      // Fallback: if selected values are strings/numbers that match an id
      // property on the data rows, try to match. Determine candidate id
      // fields by common names
      const candidates = ["id", "ID", "event_id", "EVENT_ID", "key", "Key"];
      const dataSample = filteredData[0] || {};
      const idField = candidates.find((c) =>
        Object.prototype.hasOwnProperty.call(dataSample, c)
      );

      if (idField) {
        const selectedSet = new Set(selArr.map((v) => String(v)));
        const selectedData = filteredData.filter((row) =>
          selectedSet.has(String(row[idField]))
        );
        console.log(
          "Exporting selected data by id field (",
          idField,
          "):",
          selectedData.length
        );
        if (selectedData.length > 0) return selectedData;
      }

      // Last fallback: interpret selected values as indices into the current
      // page (if tableConsumer stored page-local indices). Try to map by
      // position if the number of selected items is <= filteredData.length.
      const numericCandidates = selArr.filter((v) => typeof v === "number");
      if (numericCandidates.length > 0) {
        const selectedData = numericCandidates
          .map((idx) => filteredData[idx])
          .filter(Boolean);
        console.log(
          "Exporting selected data fallback by numeric positions:",
          selectedData.length
        );
        if (selectedData.length > 0) return selectedData;
      }

      console.log(
        "No selected rows matched, falling back to all filtered data."
      );
    }

    console.log("Exporting all filtered data:", filteredData.length);
    return filteredData;
  }, [selectedRows, filteredData, visibleColumns]);

  const handleDownloadExcel = useCallback((e) => {
    e?.stopPropagation?.();
    e?.preventDefault?.();

    const exportData = getDataToExport();

    console.log("Excel export data count:", exportData?.length || 0);

    if (!exportData || exportData.length === 0) {
      alert("No data to export!");
      return;
    }

    // Use visibleColumns to determine what to export
    const formattedData = exportData.map((item) => {
      const formattedItem = {};
      visibleColumns.forEach((key) => {
        if (key && item) {
          // Format dates if needed
          formattedItem[key] =
            key.toLowerCase().includes("date") && formatDate
              ? formatDate(item[key])
              : item[key] || "";
        }
      });
      return formattedItem;
    });

    // Ensure we have at least one row of data
    if (formattedData.length === 0) {
      alert("No data to export after formatting!");
      return;
    }

    try {
      const ws = XLSX.utils.json_to_sheet(formattedData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Document Data");
      XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
    } catch (error) {
      console.error("Error generating Excel:", error);
      alert("Error generating Excel file: " + error.message);
    }
  }, [getDataToExport, visibleColumns, formatDate, badgeTitle]);

  const exportToPDF = useCallback(async (e) => {
    e?.stopPropagation?.();
    e?.preventDefault?.();

    try {
      setIsGeneratingPDF(true);

      const exportData = getDataToExport();

      console.log("PDF export data count:", exportData?.length || 0);

      if (!exportData || exportData.length === 0) {
        alert("No data to export!");
        setIsGeneratingPDF(false);
        return;
      }

      // Check if visibleColumns is empty
      if (!visibleColumns || visibleColumns.length === 0) {
        alert(
          "No columns selected for export. Please select columns in the View settings."
        );
        setIsGeneratingPDF(false);
        return;
      }

      // Get company data from userData
      const currentUserName = userData?.userName || "";
      const companyLogoData = userData?.companyLogo
        ? userData.companyLogo.startsWith("data:")
          ? userData.companyLogo
          : `data:image/jpeg;base64,${userData.companyLogo}`
        : null;

      const ROWS_PER_PAGE = 45;
      const totalPages = Math.ceil(exportData.length / ROWS_PER_PAGE);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });
      const pdfWidth = 210;
      const pdfHeight = 297;

      // Function to create header content with company information
      const createHeaderContent = () => {
        const headerContainer = document.createElement("div");
        headerContainer.style.width = "750px";
        headerContainer.style.padding = "15px";
        headerContainer.style.paddingBottom = "12px";
        headerContainer.style.backgroundColor = "white";
        headerContainer.style.boxSizing = "border-box";
        headerContainer.style.color = "#000000";
        headerContainer.style.fontFamily = "Arial, sans-serif";

        const header = document.createElement("div");
        header.style.display = "flex";
        header.style.flexDirection = "column";
        header.style.alignItems = "center";
        header.style.borderBottom = "1px solid #e0e0e0";
        header.style.paddingBottom = "12px";

        // Top row - Company logo on left, company details on right
        const topRow = document.createElement("div");
        topRow.style.display = "flex";
        topRow.style.justifyContent = "space-between";
        topRow.style.alignItems = "flex-start";
        topRow.style.width = "100%";
        topRow.style.marginBottom = "10px";

        // Left column - Company logo only
        const leftColumn = document.createElement("div");
        leftColumn.style.flex = "0 0 auto";
        leftColumn.style.display = "flex";
        leftColumn.style.alignItems = "flex-start";

        if (companyLogoData) {
          const companyLogo = document.createElement("img");
          companyLogo.src = companyLogoData;
          companyLogo.style.width = "120px";
          companyLogo.style.height = "40px";
          companyLogo.style.objectFit = "cover";
          leftColumn.appendChild(companyLogo);
        }

        // Right column - Company details only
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
        companyTitle.style.marginBottom = "3px";
        companyTitle.style.color = "#1e40af";

        const companyAddress = document.createElement("div");
        companyAddress.innerHTML = `Address: ${userData?.companyAddress || "N/A"
          }<br>`;
        companyAddress.style.fontSize = "9px";
        companyAddress.style.lineHeight = "1.2";
        companyAddress.style.marginBottom = "3px";

        rightColumn.appendChild(companyTitle);
        rightColumn.appendChild(companyAddress);

        // Add both columns to topRow
        topRow.appendChild(leftColumn);
        topRow.appendChild(rightColumn);
        header.appendChild(topRow);

        // Bottom row - PDF title (centered)
        const titleRow = document.createElement("div");
        titleRow.style.textAlign = "center";
        titleRow.style.width = "100%";

        const pdfTitle = document.createElement("h3");
        pdfTitle.textContent = `${badgeTitle} ${selectedRows.size > 0 ? `(Selected ${selectedRows.size} rows)` : ""
          }`;
        pdfTitle.style.fontSize = "16px";
        pdfTitle.style.fontWeight = "bold";
        pdfTitle.style.margin = "0";
        pdfTitle.style.color = "black";

        titleRow.appendChild(pdfTitle);
        header.appendChild(titleRow);
        headerContainer.appendChild(header);

        return headerContainer;
      };

      const createTableForPage = (pageData) => {
        const tableContainer = document.createElement("div");
        tableContainer.style.width = "750px";
        tableContainer.style.padding = "15px";
        tableContainer.style.paddingTop = "8px";
        tableContainer.style.backgroundColor = "#ffffff";
        tableContainer.style.color = "#000000";
        tableContainer.style.fontFamily = "Arial, sans-serif";
        tableContainer.style.boxSizing = "border-box";

        const table = document.createElement("table");
        table.style.width = "100%";
        table.style.borderCollapse = "collapse";
        table.style.fontFamily = "Arial, sans-serif";
        table.style.fontSize = "10px";
        table.style.marginTop = "8px";
        table.style.color = "#000000";
        table.style.boxSizing = "border-box";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        headerRow.style.backgroundColor = "#ffffff";
        headerRow.style.border = "1px solid #d0d0d0";
        headerRow.style.boxSizing = "border-box";

        // Create headers for visibleColumns
        visibleColumns.forEach((key) => {
          const th = document.createElement("th");
          th.textContent = formatHeader ? formatHeader(key) : key;
          th.style.padding = "6px 4px";
          th.style.textAlign =
            columnTypes[key] === "numeric" ? "right" : "left";
          th.style.border = "1px solid #d0d0d0";
          th.style.fontWeight = "bold";
          th.style.fontSize = "12px";
          th.style.whiteSpace = "nowrap";
          th.style.backgroundColor = "#ffffff";
          th.style.color = "#000000";
          th.style.fontFamily = "Arial, sans-serif";
          th.style.boxSizing = "border-box";
          headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        pageData.forEach((row, index) => {
          const tr = document.createElement("tr");
          tr.style.border = "1px solid #d0d0d0";
          tr.style.backgroundColor = index % 2 === 0 ? "#ffffff" : "#f8f8f8";
          tr.style.boxSizing = "border-box";

          // Create cells for visibleColumns
          visibleColumns.forEach((key) => {
            const td = document.createElement("td");
            const cellValue =
              key.toLowerCase().includes("date") && formatDate
                ? formatDate(row[key])
                : row[key];
            td.textContent =
              cellValue !== undefined && cellValue !== null
                ? cellValue.toString()
                : "";
            td.style.padding = "4px 3px";
            td.style.textAlign =
              columnTypes[key] === "numeric" ? "right" : "left";
            td.style.border = "1px solid #d0d0d0";
            td.style.fontSize = "10px";
            td.style.maxWidth = "80px";
            td.style.overflow = "hidden";
            td.style.textOverflow = "ellipsis";
            td.style.whiteSpace = "nowrap";
            td.style.backgroundColor = index % 2 === 0 ? "#ffffff" : "#f8f8f8";
            td.style.color = "#000000";
            td.style.fontFamily = "Arial, sans-serif";
            td.style.boxSizing = "border-box";
            tr.appendChild(td);
          });

          tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        tableContainer.appendChild(table);
        return tableContainer;
      };

      const createFooter = (pageNumber, totalPages) => {
        const footerContainer = document.createElement("div");
        footerContainer.style.width = "750px";
        footerContainer.style.padding = "15px";
        footerContainer.style.paddingTop = "8px";
        footerContainer.style.backgroundColor = "#ffffff";
        footerContainer.style.color = "#000000";
        footerContainer.style.fontFamily = "Arial, sans-serif";
        footerContainer.style.boxSizing = "border-box";

        const currentDate = new Date();
        const formattedDateTime = currentDate.toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });

        const footer = document.createElement("div");
        footer.style.display = "flex";
        footer.style.justifyContent = "space-between";
        footer.style.alignItems = "center";
        footer.style.marginTop = "15px";
        footer.style.paddingTop = "8px";
        footer.style.borderTop = "1px solid #e0e0e0";
        footer.style.fontSize = "10px";
        footer.style.color = "#666666";
        footer.style.fontFamily = "Arial, sans-serif";
        footer.style.boxSizing = "border-box";

        const dateTimeFooter = document.createElement("div");
        dateTimeFooter.textContent = `Generated on: ${formattedDateTime}`;
        dateTimeFooter.style.color = "#666666";
        dateTimeFooter.style.fontFamily = "Arial, sans-serif";

        const pageInfo = document.createElement("div");
        pageInfo.textContent = `Page ${pageNumber} of ${totalPages}`;
        pageInfo.style.textAlign = "center";
        pageInfo.style.flex = "1";
        pageInfo.style.color = "#666666";
        pageInfo.style.fontFamily = "Arial, sans-serif";

        footer.appendChild(dateTimeFooter);
        footer.appendChild(pageInfo);
        footerContainer.appendChild(footer);
        return footerContainer;
      };

      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
        const startIndex = (pageNumber - 1) * ROWS_PER_PAGE;
        const endIndex = startIndex + ROWS_PER_PAGE;
        const pageData = exportData.slice(startIndex, endIndex);

        const tempContainer = document.createElement("div");
        tempContainer.style.position = "fixed";
        tempContainer.style.left = "-9999px";
        tempContainer.style.top = "0";
        tempContainer.style.backgroundColor = "#ffffff";
        tempContainer.style.boxSizing = "border-box";

        tempContainer.appendChild(createHeaderContent());
        tempContainer.appendChild(createTableForPage(pageData));
        tempContainer.appendChild(createFooter(pageNumber, totalPages));
        document.body.appendChild(tempContainer);

        const canvas = await html2canvas(tempContainer, {
          scale: 2,
          logging: false,
          useCORS: true,
          backgroundColor: "#ffffff",
          width: 750,
        });

        if (pageNumber > 1) {
          pdf.addPage();
        }

        const imgData = canvas.toDataURL("image/png");
        const margin = 10;
        const usableWidth = pdfWidth - margin * 2;
        const imgWidth = usableWidth;
        const imgHeight = (canvas.height * usableWidth) / canvas.width;

        pdf.addImage(
          imgData,
          "PNG",
          margin,
          margin,
          imgWidth,
          Math.min(imgHeight, pdfHeight - margin * 2),
          undefined,
          "FAST"
        );

        document.body.removeChild(tempContainer);
      }

      setTimeout(() => {
        pdf.save(
          `${badgeTitle.replace(/\s+/g, "_")}${selectedRows.size > 0 ? "_selected_rows" : ""
          }.pdf`
        );
        setIsGeneratingPDF(false);
        setIsPopoverOpen(false); // Close popover after download
      }, 500);
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      alert("Error generating PDF: " + error.message);
      setIsGeneratingPDF(false);
    }
  }, [getDataToExport, visibleColumns, userData, badgeTitle, selectedRows, formatHeader, formatDate, columnTypes]);

  // return (
  //   <div className="flex gap-2">
  //     <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
  //       <PopoverTrigger asChild>
  //         <div>
  //           <Button
  //             size="sm"
  //             className="gap-1"
  //             disabled={!filteredData || filteredData.length === 0}
  //           >
  //             <Download className="h-4 w-4" />
  //             <span className="sr-only sm:not-sr-only">Download</span>
  //           </Button>
  //         </div>
  //       </PopoverTrigger>

  //       <PopoverContent
  //         className="w-40 p-1"
  //         align="end"
  //         onInteractOutside={(e) => {
  //           // Prevent closing when clicking on the download buttons
  //           // but allow closing when clicking outside
  //           if (e.target.closest('[data-no-close]')) {
  //             e.preventDefault();
  //           }
  //         }}
  //       >
  //         <div className="space-y-1">
  //           <Button
  //             variant="ghost"
  //             size="sm"
  //             data-no-close // Add this attribute
  //             onClick={(e) => {
  //               exportToPDF(e);
  //             }}
  //             disabled={
  //               isGeneratingPDF || !filteredData || filteredData.length === 0
  //             }
  //             className="w-full justify-start gap-2 h-8"
  //           >
  //             {isGeneratingPDF ? (
  //               <>
  //                 <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
  //                 <span>Generating...</span>
  //               </>
  //             ) : (
  //               <>
  //                 <Printer className="h-3 w-3" />
  //                 <span>Print PDF</span>
  //               </>
  //             )}
  //           </Button>
  //           <Button
  //             variant="ghost"
  //             size="sm"
  //             data-no-close // Add this attribute
  //             onClick={(e) => {
  //               handleDownloadExcel(e);
  //             }}
  //             disabled={!filteredData || filteredData.length === 0}
  //             className="w-full justify-start gap-2 h-8"
  //           >
  //             <Download className="h-3 w-3" />
  //             <span>Export Excel</span>
  //           </Button>
  //         </div>
  //       </PopoverContent>
  //     </Popover>
  //   </div>
  // );
  return (
    <div className="flex gap-2 relative" ref={dropdownRef}>
      <Button
        size="sm"
        className="gap-1"
        disabled={!filteredData || filteredData.length === 0}
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
      >
        <Download className="h-4 w-4" />
        <span className="sr-only sm:not-sr-only">Download</span>
      </Button>

      {isDropdownOpen && (
        <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-1 space-y-1">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                exportToPDF(e);
                setIsDropdownOpen(false);
              }}
              disabled={isGeneratingPDF || !filteredData || filteredData.length === 0}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingPDF ? (
                <>
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Printer className="h-3 w-3" />
                  <span>Print PDF</span>
                </>
              )}
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDownloadExcel(e);
                setIsDropdownOpen(false);
              }}
              disabled={!filteredData || filteredData.length === 0}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-3 w-3" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DownloadPDF;

// Without changes
// import { useState, useCallback } from "react";
// import * as XLSX from "xlsx";
// import html2canvas from "html2canvas";
// import { jsPDF } from "jspdf";
// import { Button } from "@/components/ui/button";
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// import { Download, Printer } from "lucide-react";
// import { useAuth } from "@/contexts/AuthContext";

// const DownloadPDF = ({
//   badgeTitle,
//   visibleColumns = [],
//   tableRef,
//   formatHeader,
//   formatDate,
//   columnTypes = {},
//   selectedRows = new Set(),
//   filteredData = [],
// }) => {
//   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
//   const { userData } = useAuth();

//   // FIXED: Use filteredData directly for export
//   const getDataToExport = useCallback(() => {
//     console.log("🔍 DOWNLOAD DEBUG:");
//     console.log("Selected rows:", Array.from(selectedRows));
//     console.log("Filtered data received:", filteredData.length);

//     // If rows are selected, use them; otherwise use all filtered data
//     if (selectedRows.size > 0) {
//       const selectedData = Array.from(selectedRows).map((rowIndex) => {
//         return filteredData[rowIndex];
//       });
//       console.log("Exporting selected data:", selectedData.length);
//       return selectedData;
//     }

//     // Return the filtered data (not all data)
//     console.log("Exporting all filtered data:", filteredData.length);
//     return filteredData;
//   }, [selectedRows, filteredData]);

//   const handleDownloadExcel = () => {
//     const exportData = getDataToExport();

//     console.log("Excel export data:", exportData);
//     console.log("Export data count:", exportData.length);

//     if (!exportData || exportData.length === 0) {
//       alert("No data to export!");
//       return;
//     }

//     // Use visibleColumns to determine what to export
//     const formattedData = exportData.map((item) => {
//       const formattedItem = {};
//       visibleColumns.forEach((key) => {
//         // Format dates if needed
//         formattedItem[key] = (key.toLowerCase().includes("date") && formatDate)
//           ? formatDate(item[key])
//           : item[key];
//       });
//       return formattedItem;
//     });

//     const ws = XLSX.utils.json_to_sheet(formattedData);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Document Data");
//     XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
//   };

//   const exportToPDF = async () => {
//     try {
//       setIsGeneratingPDF(true);

//       const exportData = getDataToExport();

//       console.log("PDF export data:", exportData);
//       console.log("PDF export data length:", exportData.length);

//       if (!exportData || exportData.length === 0) {
//         alert("No data to export!");
//         setIsGeneratingPDF(false);
//         return;
//       }

//       // FIX: Check if tableRef exists but don't fail
//       const tableElement = tableRef?.current;
//       if (!tableElement) {
//         console.warn("Table element not found, generating PDF without table reference");
//         // Continue with PDF generation using the data we have
//       }

//       // Get company data from userData
//       const currentUserImageData = userData?.userAvatar
//         ? (userData.userAvatar.startsWith('data:') ? userData.userAvatar : `data:image/jpeg;base64,${userData.userAvatar}`)
//         : null;
//       const currentUserName = userData?.userName || '';
//       const companyLogoData = userData?.companyLogo
//         ? (userData.companyLogo.startsWith('data:') ? userData.companyLogo : `data:image/jpeg;base64,${userData.companyLogo}`)
//         : null;

//       const ROWS_PER_PAGE = 45;
//       const totalPages = Math.ceil(exportData.length / ROWS_PER_PAGE);
//       const pdf = new jsPDF({
//         orientation: "portrait",
//         unit: "mm",
//         format: "a4",
//         compress: true
//       });
//       const pdfWidth = 210;
//       const pdfHeight = 297;

//       // Function to create header content with company information
//       const createHeaderContent = () => {
//         const headerContainer = document.createElement('div');
//         headerContainer.style.width = '750px';
//         headerContainer.style.padding = '15px';
//         headerContainer.style.paddingBottom = '12px';
//         headerContainer.style.backgroundColor = 'white';
//         headerContainer.style.boxSizing = 'border-box';
//         headerContainer.style.color = '#000000';
//         headerContainer.style.fontFamily = 'Arial, sans-serif';

//         const header = document.createElement('div');
//         header.style.display = 'flex';
//         header.style.flexDirection = 'column';
//         header.style.alignItems = 'center';
//         header.style.borderBottom = '1px solid #e0e0e0';
//         header.style.paddingBottom = '12px';

//         // Top row - Company logo on left, company details on right
//         const topRow = document.createElement('div');
//         topRow.style.display = 'flex';
//         topRow.style.justifyContent = 'space-between';
//         topRow.style.alignItems = 'flex-start';
//         topRow.style.width = '100%';
//         topRow.style.marginBottom = '10px';

//         // Left column - Company logo only
//         const leftColumn = document.createElement('div');
//         leftColumn.style.flex = '0 0 auto';
//         leftColumn.style.display = 'flex';
//         leftColumn.style.alignItems = 'flex-start';

//         if (companyLogoData) {
//           const companyLogo = document.createElement('img');
//           companyLogo.src = companyLogoData;
//           companyLogo.style.width = '120px';
//           companyLogo.style.height = '40px';
//           companyLogo.style.objectFit = 'cover';
//           leftColumn.appendChild(companyLogo);
//         }

//         // Right column - Company details only
//         const rightColumn = document.createElement('div');
//         rightColumn.style.flex = '0 0 auto';
//         rightColumn.style.textAlign = 'right';
//         rightColumn.style.display = 'flex';
//         rightColumn.style.flexDirection = 'column';
//         rightColumn.style.alignItems = 'flex-end';

//         const companyTitle = document.createElement('h3');
//         companyTitle.textContent = userData?.companyName || 'Company Name';
//         companyTitle.style.fontSize = '14px';
//         companyTitle.style.fontWeight = 'bold';
//         companyTitle.style.marginBottom = '3px';
//         companyTitle.style.color = '#1e40af';

//         const companyAddress = document.createElement('div');
//         companyAddress.innerHTML = `Address: ${userData?.companyAddress || 'N/A'}<br>`;
//         companyAddress.style.fontSize = '9px';
//         companyAddress.style.lineHeight = '1.2';
//         companyAddress.style.marginBottom = '3px';

//         rightColumn.appendChild(companyTitle);
//         rightColumn.appendChild(companyAddress);

//         // Add both columns to topRow
//         topRow.appendChild(leftColumn);
//         topRow.appendChild(rightColumn);
//         header.appendChild(topRow);

//         // Bottom row - PDF title (centered)
//         const titleRow = document.createElement('div');
//         titleRow.style.textAlign = 'center';
//         titleRow.style.width = '100%';

//         const pdfTitle = document.createElement('h3');
//         pdfTitle.textContent = `${badgeTitle} ${selectedRows.size > 0 ? `(Selected ${selectedRows.size} rows)` : ''}`;
//         pdfTitle.style.fontSize = '16px';
//         pdfTitle.style.fontWeight = 'bold';
//         pdfTitle.style.margin = '0';
//         pdfTitle.style.color = 'black';

//         titleRow.appendChild(pdfTitle);
//         header.appendChild(titleRow);
//         headerContainer.appendChild(header);

//         return headerContainer;
//       };

//       const createTableForPage = (pageData) => {
//         const tableContainer = document.createElement("div");
//         tableContainer.style.width = "750px";
//         tableContainer.style.padding = "15px";
//         tableContainer.style.paddingTop = "8px";
//         tableContainer.style.backgroundColor = "#ffffff";
//         tableContainer.style.color = "#000000";
//         tableContainer.style.fontFamily = "Arial, sans-serif";
//         tableContainer.style.boxSizing = "border-box";

//         const table = document.createElement("table");
//         table.style.width = "100%";
//         table.style.borderCollapse = "collapse";
//         table.style.fontFamily = "Arial, sans-serif";
//         table.style.fontSize = "10px";
//         table.style.marginTop = "8px";
//         table.style.color = "#000000";
//         table.style.boxSizing = "border-box";

//         const thead = document.createElement("thead");
//         const headerRow = document.createElement("tr");
//         headerRow.style.backgroundColor = "#ffffff";
//         headerRow.style.border = "1px solid #d0d0d0";
//         headerRow.style.boxSizing = "border-box";

//         // Only create headers for visibleColumns
//         if (visibleColumns.length > 0 && pageData[0]) {
//           visibleColumns.forEach((key) => {
//             const th = document.createElement("th");
//             th.textContent = formatHeader ? formatHeader(key) : key;
//             th.style.padding = "6px 4px";
//             th.style.textAlign = columnTypes[key] === "numeric" ? "right" : "left";
//             th.style.border = "1px solid #d0d0d0";
//             th.style.fontWeight = "bold";
//             th.style.fontSize = "12px";
//             th.style.whiteSpace = "nowrap";
//             th.style.backgroundColor = "#ffffff";
//             th.style.color = "#000000";
//             th.style.fontFamily = "Arial, sans-serif";
//             th.style.boxSizing = "border-box";
//             headerRow.appendChild(th);
//           });
//         }

//         thead.appendChild(headerRow);
//         table.appendChild(thead);

//         const tbody = document.createElement("tbody");
//         pageData.forEach((row, index) => {
//           const tr = document.createElement("tr");
//           tr.style.border = "1px solid #d0d0d0";
//           tr.style.backgroundColor = index % 2 === 0 ? "#ffffff" : "#f8f8f8";
//           tr.style.boxSizing = "border-box";

//           // Only create cells for visibleColumns
//           visibleColumns.forEach((key) => {
//             const td = document.createElement("td");
//             const cellValue = key.toLowerCase().includes("date") && formatDate
//               ? formatDate(row[key])
//               : row[key];
//             td.textContent = cellValue || "";
//             td.style.padding = "4px 3px";
//             td.style.textAlign = columnTypes[key] === "numeric" ? "right" : "left";
//             td.style.border = "1px solid #d0d0d0";
//             td.style.fontSize = "10px";
//             td.style.maxWidth = "80px";
//             td.style.overflow = "hidden";
//             td.style.textOverflow = "ellipsis";
//             td.style.whiteSpace = "nowrap";
//             td.style.backgroundColor = index % 2 === 0 ? "#ffffff" : "#f8f8f8";
//             td.style.color = "#000000";
//             td.style.fontFamily = "Arial, sans-serif";
//             td.style.boxSizing = "border-box";
//             tr.appendChild(td);
//           });

//           tbody.appendChild(tr);
//         });

//         table.appendChild(tbody);
//         tableContainer.appendChild(table);
//         return tableContainer;
//       };

//       const createFooter = (pageNumber, totalPages) => {
//         const footerContainer = document.createElement("div");
//         footerContainer.style.width = "750px";
//         footerContainer.style.padding = "15px";
//         footerContainer.style.paddingTop = "8px";
//         footerContainer.style.backgroundColor = "#ffffff";
//         footerContainer.style.color = "#000000";
//         footerContainer.style.fontFamily = "Arial, sans-serif";
//         footerContainer.style.boxSizing = "border-box";

//         const currentDate = new Date();
//         const formattedDateTime = currentDate.toLocaleString("en-US", {
//           year: "numeric",
//           month: "long",
//           day: "numeric",
//           hour: "2-digit",
//           minute: "2-digit",
//           second: "2-digit",
//           hour12: true,
//         });

//         const footer = document.createElement("div");
//         footer.style.display = "flex";
//         footer.style.justifyContent = "space-between";
//         footer.style.alignItems = "center";
//         footer.style.marginTop = "15px";
//         footer.style.paddingTop = "8px";
//         footer.style.borderTop = "1px solid #e0e0e0";
//         footer.style.fontSize = "10px";
//         footer.style.color = "#666666";
//         footer.style.fontFamily = "Arial, sans-serif";
//         footer.style.boxSizing = "border-box";

//         const dateTimeFooter = document.createElement("div");
//         dateTimeFooter.textContent = `Generated on: ${formattedDateTime}`;
//         dateTimeFooter.style.color = "#666666";
//         dateTimeFooter.style.fontFamily = "Arial, sans-serif";

//         const pageInfo = document.createElement("div");
//         pageInfo.textContent = `Page ${pageNumber} of ${totalPages}`;
//         pageInfo.style.textAlign = "center";
//         pageInfo.style.flex = "1";
//         pageInfo.style.color = "#666666";
//         pageInfo.style.fontFamily = "Arial, sans-serif";

//         footer.appendChild(dateTimeFooter);
//         footer.appendChild(pageInfo);
//         footerContainer.appendChild(footer);
//         return footerContainer;
//       };

//       for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
//         const startIndex = (pageNumber - 1) * ROWS_PER_PAGE;
//         const endIndex = startIndex + ROWS_PER_PAGE;
//         const pageData = exportData.slice(startIndex, endIndex);

//         const tempContainer = document.createElement("div");
//         tempContainer.style.position = "fixed";
//         tempContainer.style.left = "-9999px";
//         tempContainer.style.top = "0";
//         tempContainer.style.backgroundColor = "#ffffff";
//         tempContainer.style.boxSizing = "border-box";

//         tempContainer.appendChild(createHeaderContent());
//         tempContainer.appendChild(createTableForPage(pageData));
//         tempContainer.appendChild(createFooter(pageNumber, totalPages));
//         document.body.appendChild(tempContainer);

//         const canvas = await html2canvas(tempContainer, {
//           scale: 2,
//           logging: false,
//           useCORS: true,
//           backgroundColor: "#ffffff",
//           width: 750,
//           onclone: (clonedDoc, element) => {
//             const ensureRGBColors = (el) => {
//               if (!el) return;

//               if (el.style) {
//                 if (!el.style.backgroundColor || el.style.backgroundColor.includes('oklch')) {
//                   el.style.backgroundColor = '#ffffff';
//                 }
//                 if (!el.style.color || el.style.color.includes('oklch')) {
//                   el.style.color = '#000000';
//                 }
//                 if (!el.style.borderColor || el.style.borderColor.includes('oklch')) {
//                   el.style.borderColor = '#d0d0d0';
//                 }
//               }

//               if (el.children) {
//                 Array.from(el.children).forEach(child => ensureRGBColors(child));
//               }
//             };

//             ensureRGBColors(element);
//           }
//         });

//         if (pageNumber > 1) {
//           pdf.addPage();
//         }

//         const imgData = canvas.toDataURL("image/png");
//         const margin = 10;
//         const usableWidth = pdfWidth - margin * 2;
//         const imgWidth = usableWidth;
//         const imgHeight = (canvas.height * usableWidth) / canvas.width;

//         pdf.addImage(
//           imgData,
//           "PNG",
//           margin,
//           margin,
//           imgWidth,
//           Math.min(imgHeight, pdfHeight - margin * 2),
//           undefined,
//           "FAST"
//         );

//         document.body.removeChild(tempContainer);
//       }

//       setTimeout(() => {
//         pdf.save(`${badgeTitle.replace(/\s+/g, "_")}${selectedRows.size > 0 ? '_selected_rows' : ''}.pdf`);
//         setIsGeneratingPDF(false);
//       }, 500);

//     } catch (error) {
//       console.error("Error exporting to PDF:", error);
//       setIsGeneratingPDF(false);
//     }
//   };

//   return (
//     <div className="flex gap-2">
//       <Popover>
//         <PopoverTrigger asChild>
//           <div>
//             <Button size="sm" className="gap-1">
//               <Download className="h-4 w-4" />
//               <span className="sr-only sm:not-sr-only">Download</span>
//             </Button>
//           </div>
//         </PopoverTrigger>

//         <PopoverContent className="w-40 p-1" align="end"  onClick={(e) => e.stopPropagation()}>
//           <div className="space-y-1 relative z-50" onClick={(e) => e.stopPropagation()}>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 exportToPDF();
//               }}
//               disabled={isGeneratingPDF}
//               className="w-full justify-start gap-2 h-8"
//             >
//               {isGeneratingPDF ? (
//                 <>
//                   <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
//                   <span>Generating...</span>
//                 </>
//               ) : (
//                 <>
//                   <Printer className="h-3 w-3" />
//                   <span> Print PDF </span>
//                 </>
//               )}
//             </Button>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 handleDownloadExcel();
//               }}
//               className="w-full justify-start gap-2 h-8"
//             >
//               <Download className="h-3 w-3" />
//               <span>Export Excel </span>
//             </Button>
//           </div>
//         </PopoverContent>
//       </Popover>
//     </div>
//   );
// };

// export default DownloadPDF;

import { useState, useCallback } from "react";
import * as XLSX from "xlsx";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Download, Printer } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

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

  // FIXED: Use filteredData directly for export
  const getDataToExport = useCallback(() => {
    console.log("🔍 DOWNLOAD DEBUG:");
    console.log("Selected rows:", Array.from(selectedRows));
    console.log("Filtered data received:", filteredData.length);

    // If rows are selected, use them; otherwise use all filtered data
    if (selectedRows.size > 0) {
      const selectedData = Array.from(selectedRows).map((rowIndex) => {
        return filteredData[rowIndex];
      });
      console.log("Exporting selected data:", selectedData.length);
      return selectedData;
    }

    // Return the filtered data (not all data)
    console.log("Exporting all filtered data:", filteredData.length);
    return filteredData;
  }, [selectedRows, filteredData]);

  const handleDownloadExcel = () => {
    const exportData = getDataToExport();

    console.log("Excel export data:", exportData);
    console.log("Export data count:", exportData.length);

    if (!exportData || exportData.length === 0) {
      alert("No data to export!");
      return;
    }

    // Use visibleColumns to determine what to export
    const formattedData = exportData.map((item) => {
      const formattedItem = {};
      visibleColumns.forEach((key) => {
        // Format dates if needed
        formattedItem[key] =
          key.toLowerCase().includes("date") && formatDate
            ? formatDate(item[key])
            : item[key];
      });
      return formattedItem;
    });

    const ws = XLSX.utils.json_to_sheet(formattedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Document Data");
    XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
  };

  const exportToPDF = async () => {
    try {
      setIsGeneratingPDF(true);

      const exportData = getDataToExport();

      console.log("PDF export data:", exportData);
      console.log("PDF export data length:", exportData.length);

      if (!exportData || exportData.length === 0) {
        alert("No data to export!");
        setIsGeneratingPDF(false);
        return;
      }

      // FIX: Check if tableRef exists but don't fail
      const tableElement = tableRef?.current;
      if (!tableElement) {
        console.warn(
          "Table element not found, generating PDF without table reference",
        );
        // Continue with PDF generation using the data we have
      }

      // Get company data from userData
      const currentUserImageData = userData?.userAvatar
        ? userData.userAvatar.startsWith("data:")
          ? userData.userAvatar
          : `data:image/jpeg;base64,${userData.userAvatar}`
        : null;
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
        companyAddress.innerHTML = `Address: ${userData?.companyAddress || "N/A"}<br>`;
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
        pdfTitle.textContent = `${badgeTitle} ${selectedRows.size > 0 ? `(Selected ${selectedRows.size} rows)` : ""}`;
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

        // Only create headers for visibleColumns
        if (visibleColumns.length > 0 && pageData[0]) {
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
        }

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        pageData.forEach((row, index) => {
          const tr = document.createElement("tr");
          tr.style.border = "1px solid #d0d0d0";
          tr.style.backgroundColor = index % 2 === 0 ? "#ffffff" : "#f8f8f8";
          tr.style.boxSizing = "border-box";

          // Only create cells for visibleColumns
          visibleColumns.forEach((key) => {
            const td = document.createElement("td");
            const cellValue =
              key.toLowerCase().includes("date") && formatDate
                ? formatDate(row[key])
                : row[key];
            td.textContent = cellValue || "";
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
          onclone: (clonedDoc, element) => {
            const ensureRGBColors = (el) => {
              if (!el) return;

              if (el.style) {
                if (
                  !el.style.backgroundColor ||
                  el.style.backgroundColor.includes("oklch")
                ) {
                  el.style.backgroundColor = "#ffffff";
                }
                if (!el.style.color || el.style.color.includes("oklch")) {
                  el.style.color = "#000000";
                }
                if (
                  !el.style.borderColor ||
                  el.style.borderColor.includes("oklch")
                ) {
                  el.style.borderColor = "#d0d0d0";
                }
              }

              if (el.children) {
                Array.from(el.children).forEach((child) =>
                  ensureRGBColors(child),
                );
              }
            };

            ensureRGBColors(element);
          },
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
          "FAST",
        );

        document.body.removeChild(tempContainer);
      }

      setTimeout(() => {
        pdf.save(
          `${badgeTitle.replace(/\s+/g, "_")}${selectedRows.size > 0 ? "_selected_rows" : ""}.pdf`,
        );
        setIsGeneratingPDF(false);
      }, 500);
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            size="sm"
            className="h-8 text-blue-900 bg-transparent border-blue-500 cursor-pointer hover:bg-blue-600 hover:text-white"
          >
            <Download className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Download</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-40 p-1" align="end">
          <div className="space-y-1 relative z-50">
            <Button
              variant="ghost"
              size="sm"
              onClick={exportToPDF}
              disabled={isGeneratingPDF}
              className="w-full justify-start gap-2 h-8"
            >
              {isGeneratingPDF ? (
                <>
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Printer className="h-3 w-3" />
                  <span> Print PDF </span>
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownloadExcel}
              className="w-full justify-start gap-2 h-8"
            >
              <Download className="h-3 w-3" />
              <span>Export Excel </span>
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DownloadPDF;

// excel is
// import { useState, useCallback } from "react";
// import * as XLSX from "xlsx";
// import html2canvas from "html2canvas";
// import { jsPDF } from "jspdf";
// import { Button } from "@/components/ui/button";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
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

//   // const getDataToExport = useCallback(() => {
//   //   if (selectedRows.size > 0) {
//   //     return Array.from(selectedRows).map((idx) => filteredData[idx]);
//   //   }
//   //   return dataToExport;
//   // }, [selectedRows, filteredData, dataToExport]);
// const getDataToExport = useCallback(() => {
//   console.log("🔍 DOWNLOAD DEBUG:");
//   console.log("Selected rows:", Array.from(selectedRows));
//   console.log("Filtered data received:", filteredData.length);
//   console.log("Filtered data sample:", filteredData.slice(0, 3));

//   // If specific rows are selected, use them
//   if (selectedRows.size > 0) {
//     const selectedData = Array.from(selectedRows).map((rowIndex) => {
//       return filteredData[rowIndex];
//     });
//     console.log("Exporting selected data:", selectedData.length);
//     return selectedData;
//   }

//   // Otherwise export all filtered data
//   console.log("Exporting all filtered data:", filteredData.length);
//   return filteredData;
// }, [selectedRows, filteredData]); // REMOVE dataToExport from dependencies
//   const handleDownloadExcel = () => {
//     const exportData = getDataToExport();

//     console.log("Excel export data:", exportData);

//     if (!exportData || exportData.length === 0) {
//       alert("No data to export!");
//       return;
//     }

//     const formattedData = exportData.map((item) => {
//       const formattedItem = {};
//       visibleColumns.forEach((key) => {
//         formattedItem[key] =
//           key.toLowerCase().includes("date") && formatDate
//             ? formatDate(item[key])
//             : item[key];
//       });
//       return formattedItem;
//     });

//     const ws = XLSX.utils.json_to_sheet(formattedData);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Dashboard Data");
//     XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
//   };

//   const createCleanClone = useCallback((element) => {
//     if (!element) return null;

//     const clone = element.cloneNode(true);

//     const removeOklchFromClone = (clonedElement) => {
//       if (!clonedElement) return;

//       if (clonedElement.style) {
//         const styleProps = [
//           "backgroundColor",
//           "color",
//           "borderColor",
//           "borderTopColor",
//           "borderRightColor",
//           "borderBottomColor",
//           "borderLeftColor",
//           "background",
//           "border",
//           "borderTop",
//           "borderRight",
//           "borderBottom",
//           "borderLeft",
//         ];

//         styleProps.forEach((prop) => {
//           if (
//             clonedElement.style[prop] &&
//             typeof clonedElement.style[prop] === "string" &&
//             clonedElement.style[prop].includes("oklch")
//           ) {
//             if (prop.includes("background")) {
//               clonedElement.style[prop] = "#ffffff";
//             } else if (prop === "color") {
//               clonedElement.style[prop] = "#000000";
//             } else if (prop.includes("border")) {
//               clonedElement.style[prop] = "#d0d0d0";
//             }
//           }
//         });
//       }

//       if (clonedElement.children) {
//         Array.from(clonedElement.children).forEach((child) =>
//           removeOklchFromClone(child)
//         );
//       }
//     };

//     removeOklchFromClone(clone);
//     return clone;
//   }, []);

//   const exportToPDF = async () => {
//     try {
//       setIsGeneratingPDF(true);

//       const exportData = getDataToExport();

//       console.log("PDF export data:", exportData);
//       console.log("Export data length:", exportData.length);

//       if (!exportData || exportData.length === 0) {
//         alert("No data to export!");
//         setIsGeneratingPDF(false);
//         return;
//       }

//       const tableElement = tableRef?.current;
//       if (!tableElement) {
//         console.error("Table element not found");
//         // setIsGeneratingPDF(false);
//         // return;
//       }

//       // Get company data from userData
//       const currentUserImageData = userData?.userAvatar
//         ? userData.userAvatar.startsWith("data:")
//           ? userData.userAvatar
//           : `data:image/jpeg;base64,${userData.userAvatar}`
//         : null;
//       const currentUserName = userData?.userName || "";
//       const companyLogoData = userData?.companyLogo
//         ? userData.companyLogo.startsWith("data:")
//           ? userData.companyLogo
//           : `data:image/jpeg;base64,${userData.companyLogo}`
//         : null;

//       const ROWS_PER_PAGE = 45;
//       const totalPages = Math.ceil(exportData.length / ROWS_PER_PAGE);
//       const pdf = new jsPDF({
//         orientation: "portrait",
//         unit: "mm",
//         format: "a4",
//         compress: true,
//       });
//       const pdfWidth = 210;
//       const pdfHeight = 297;

//       // Function to create header content with company information
//       const createHeaderContent = () => {
//         const headerContainer = document.createElement("div");
//         headerContainer.style.width = "750px";
//         headerContainer.style.padding = "15px";
//         headerContainer.style.paddingBottom = "12px";
//         headerContainer.style.backgroundColor = "white";
//         headerContainer.style.boxSizing = "border-box";
//         headerContainer.style.color = "#000000";
//         headerContainer.style.fontFamily = "Arial, sans-serif";

//         const header = document.createElement("div");
//         header.style.display = "flex";
//         header.style.flexDirection = "column";
//         header.style.alignItems = "center";
//         header.style.borderBottom = "1px solid #e0e0e0";
//         header.style.paddingBottom = "12px";

//         // Top row - Company logo on left, company details on right
//         const topRow = document.createElement("div");
//         topRow.style.display = "flex";
//         topRow.style.justifyContent = "space-between";
//         topRow.style.alignItems = "flex-start";
//         topRow.style.width = "100%";
//         topRow.style.marginBottom = "10px";

//         // Left column - Company logo only
//         const leftColumn = document.createElement("div");
//         leftColumn.style.flex = "0 0 auto";
//         leftColumn.style.display = "flex";
//         leftColumn.style.alignItems = "flex-start";

//         if (companyLogoData) {
//           const companyLogo = document.createElement("img");
//           companyLogo.src = companyLogoData;
//           companyLogo.style.width = "120px";
//           companyLogo.style.height = "40px";
//           companyLogo.style.objectFit = "cover";
//           leftColumn.appendChild(companyLogo);
//         }

//         // Right column - Company details only
//         const rightColumn = document.createElement("div");
//         rightColumn.style.flex = "0 0 auto";
//         rightColumn.style.textAlign = "right";
//         rightColumn.style.display = "flex";
//         rightColumn.style.flexDirection = "column";
//         rightColumn.style.alignItems = "flex-end";

//         const companyTitle = document.createElement("h3");
//         companyTitle.textContent = userData?.companyName || "Company Name";
//         companyTitle.style.fontSize = "14px";
//         companyTitle.style.fontWeight = "bold";
//         companyTitle.style.marginBottom = "3px";
//         companyTitle.style.color = "#1e40af";

//         const companyAddress = document.createElement("div");
//         companyAddress.innerHTML = `Address: ${
//           userData?.companyAddress || "N/A"
//         }<br>`;
//         companyAddress.style.fontSize = "9px";
//         companyAddress.style.lineHeight = "1.2";
//         companyAddress.style.marginBottom = "3px";

//         rightColumn.appendChild(companyTitle);
//         rightColumn.appendChild(companyAddress);

//         // Add both columns to topRow
//         topRow.appendChild(leftColumn);
//         topRow.appendChild(rightColumn);
//         header.appendChild(topRow);

//         // Bottom row - PDF title (centered)
//         const titleRow = document.createElement("div");
//         titleRow.style.textAlign = "center";
//         titleRow.style.width = "100%";

//         const pdfTitle = document.createElement("h3");
//         pdfTitle.textContent = `${badgeTitle} ${
//           selectedRows.size > 0 ? `(Selected ${selectedRows.size} rows)` : ""
//         }`;
//         pdfTitle.style.fontSize = "16px";
//         pdfTitle.style.fontWeight = "bold";
//         pdfTitle.style.margin = "0";
//         pdfTitle.style.color = "black";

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
//             th.style.textAlign =
//               columnTypes[key] === "numeric" ? "right" : "left";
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
//             const cellValue =
//               key.toLowerCase().includes("date") && formatDate
//                 ? formatDate(row[key])
//                 : row[key];
//             td.textContent = cellValue || "";
//             td.style.padding = "4px 3px";
//             td.style.textAlign =
//               columnTypes[key] === "numeric" ? "right" : "left";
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
//                 if (
//                   !el.style.backgroundColor ||
//                   el.style.backgroundColor.includes("oklch")
//                 ) {
//                   el.style.backgroundColor = "#ffffff";
//                 }
//                 if (!el.style.color || el.style.color.includes("oklch")) {
//                   el.style.color = "#000000";
//                 }
//                 if (
//                   !el.style.borderColor ||
//                   el.style.borderColor.includes("oklch")
//                 ) {
//                   el.style.borderColor = "#d0d0d0";
//                 }
//               }

//               if (el.children) {
//                 Array.from(el.children).forEach((child) =>
//                   ensureRGBColors(child)
//                 );
//               }
//             };

//             ensureRGBColors(element);
//           },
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
//         pdf.save(
//           `${badgeTitle.replace(/\s+/g, "_")}${
//             selectedRows.size > 0 ? "_selected_rows" : ""
//           }.pdf`
//         );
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
//           <Button size="sm" className="gap-1">
//             <Download className="h-4 w-4" />
//             <span className="sr-only sm:not-sr-only">Download</span>
//           </Button>
//         </PopoverTrigger>
//         <PopoverContent className="w-40 p-1" align="end">
//           <div className="space-y-1 relative z-50">
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={exportToPDF}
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
//               onClick={handleDownloadExcel}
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
//   dataToExport = [],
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

//   // FIXED: Function to get data for export (selected rows or all data)
//   // const getDataToExport = useCallback(() => {
//   //   console.log("Selected rows:", Array.from(selectedRows));
//   //   console.log("Filtered data length:", filteredData.length);

//   //   if (selectedRows.size > 0) {
//   //     // Export only selected rows - use the indices to get actual data from filteredData
//   //     const selectedData = Array.from(selectedRows).map((rowIndex) => {
//   //       console.log(`Getting row ${rowIndex} from filteredData`);
//   //       return filteredData[rowIndex];
//   //     });

//   //     console.log("Selected data to export:", selectedData);
//   //     return selectedData;
//   //   }

//   //   console.log("Exporting all filtered data");
//   //   // Export all filtered data
//   //   return dataToExport;
//   // }, [selectedRows, filteredData, dataToExport]);
// const getDataToExport = useCallback(() => {
//     if (selectedRows.size > 0) {
//       return Array.from(selectedRows).map(idx => filteredData[idx]);
//     }
//     return dataToExport;
//   }, [selectedRows, filteredData, dataToExport]);
//   const handleDownloadExcel = () => {
//     const exportData = getDataToExport();

//     console.log("Excel export data:", exportData);

//     if (!exportData || exportData.length === 0) {
//       alert("No data to export!");
//       return;
//     }

//     const formattedData = exportData.map((item) => {
//       const formattedItem = {};
//       visibleColumns.forEach((key) => {
//         formattedItem[key] = (key.toLowerCase().includes("date") && formatDate)
//           ? formatDate(item[key])
//           : item[key];
//       });
//       return formattedItem;
//     });

//     const ws = XLSX.utils.json_to_sheet(formattedData);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Dashboard Data");
//     XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
//   };

//   // Function to create a deep clone and remove oklch colors from the clone ONLY
//   const createCleanClone = useCallback((element) => {
//     if (!element) return null;

//     const clone = element.cloneNode(true);

//     const removeOklchFromClone = (clonedElement) => {
//       if (!clonedElement) return;

//       if (clonedElement.style) {
//         const styleProps = [
//           'backgroundColor', 'color', 'borderColor', 'borderTopColor',
//           'borderRightColor', 'borderBottomColor', 'borderLeftColor',
//           'background', 'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'
//         ];

//         styleProps.forEach(prop => {
//           if (clonedElement.style[prop] && typeof clonedElement.style[prop] === 'string' &&
//               clonedElement.style[prop].includes('oklch')) {
//             if (prop.includes('background')) {
//               clonedElement.style[prop] = '#ffffff';
//             } else if (prop === 'color') {
//               clonedElement.style[prop] = '#000000';
//             } else if (prop.includes('border')) {
//               clonedElement.style[prop] = '#d0d0d0';
//             }
//           }
//         });
//       }

//       if (clonedElement.children) {
//         Array.from(clonedElement.children).forEach(child => removeOklchFromClone(child));
//       }
//     };

//     removeOklchFromClone(clone);
//     return clone;
//   }, []);

//   const exportToPDF = async () => {
//     try {
//       setIsGeneratingPDF(true);

//       const exportData = getDataToExport();

//       console.log("PDF export data:", exportData);
//       console.log("Export data length:", exportData.length);

//       if (!exportData || exportData.length === 0) {
//         alert("No data to export!");
//         setIsGeneratingPDF(false);
//         return;
//       }

//       const tableElement = tableRef?.current;
//       if (!tableElement) {
//         console.error("Table element not found");
//         setIsGeneratingPDF(false);
//         return;
//       }

//       // Get company data from userData
//       const currentUserImageData = userData?.userAvatar
//         ? (userData.userAvatar.startsWith('data:') ? userData.userAvatar : `data:image/jpeg;base64,${userData.userAvatar}`)
//         : null;
//       const currentUserName = userData?.userName || '';
//       const companyLogoData = userData?.companyLogo
//         ? (userData.companyLogo.startsWith('data:') ? userData.companyLogo : `data:image/jpeg;base64,${userData.companyLogo}`)
//         : null;

//       // Create a clean clone of the table for PDF generation
//       const tableClone = createCleanClone(tableElement);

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
//           <Button size="sm" className="gap-1">
//             <Download className="h-4 w-4" />
//             <span className="sr-only sm:not-sr-only">Download</span>
//           </Button>
//         </PopoverTrigger>
//         <PopoverContent className="w-40 p-1" align="end">
//           <div className="space-y-1 relative z-50">
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={exportToPDF}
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
//               onClick={handleDownloadExcel}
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

// // EXISTING CODE
// // import { useState, useEffect, useRef, useCallback } from "react";
// // import * as XLSX from "xlsx";
// // import html2canvas from "html2canvas";
// // import { jsPDF } from "jspdf";
// // import { Button } from "@/components/ui/button";
// // import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// // import { Download, Printer, ChevronDown, Search } from "lucide-react";

// // const DownloadPDF = ({
// //   badgeTitle,
// //   dataToExport = [],
// //   visibleColumns = [],
// //   columnFilters = {},
// //   setColumnFilters,
// //   columnValues = {},
// //   tableRef,
// //   formatHeader,
// //   formatDate,
// //   columnTypes = {},
// // }) => {
// //   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
// //   const [searchFilter, setSearchFilter] = useState("");
// //   const [filterMode, setFilterMode] = useState("checkbox");
// //   const [operator, setOperator] = useState("=");
// //   const [filterValue, setFilterValue] = useState("");
// //   const [tempSelectedValues, setTempSelectedValues] = useState(new Set());
// //   const [sortOrder, setSortOrder] = useState("asc");
// //   const [isOpen, setIsOpen] = useState(false);
// //   const [position, setPosition] = useState("bottom-right");
// //   const dropdownRef = useRef(null);
// //   const buttonRef = useRef(null);

// //   const handleDownloadExcel = () => {
// //     if (!dataToExport || dataToExport.length === 0) {
// //       alert("No data to export!");
// //       return;
// //     }

// //     const formattedData = dataToExport.map((item) => {
// //       const formattedItem = {};
// //       visibleColumns.forEach((key) => {
// //         formattedItem[key] = (key.toLowerCase().includes("date") && formatDate)
// //           ? formatDate(item[key])
// //           : item[key];
// //       });
// //       return formattedItem;
// //     });

// //     const ws = XLSX.utils.json_to_sheet(formattedData);
// //     const wb = XLSX.utils.book_new();
// //     XLSX.utils.book_append_sheet(wb, ws, "Dashboard Data");
// //     XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
// //   };

// //   const exportToPDF = async () => {
// //     try {
// //       setIsGeneratingPDF(true);
// //       const tableElement = tableRef?.current;
// //       if (!tableElement) {
// //         console.error("Table element not found");
// //         setIsGeneratingPDF(false);
// //         return;
// //       }

// //       const ROWS_PER_PAGE = 45;
// //       const totalPages = Math.ceil(dataToExport.length / ROWS_PER_PAGE);
// //       const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
// //       const pdfWidth = 210;
// //       const pdfHeight = 297;

// //       const createHeaderContent = () => {
// //         const headerContainer = document.createElement("div");
// //         headerContainer.style.width = "750px";
// //         headerContainer.style.padding = "15px";
// //         headerContainer.style.paddingBottom = "12px";
// //         headerContainer.style.backgroundColor = "#ffffff";
// //         headerContainer.style.color = "#000000";
// //         headerContainer.style.fontFamily = "Arial, sans-serif";

// //         const header = document.createElement("div");
// //         header.style.textAlign = "center";
// //         header.style.borderBottom = "1px solid #e0e0e0";
// //         header.style.paddingBottom = "12px";

// //         const pdfTitle = document.createElement("h3");
// //         pdfTitle.textContent = badgeTitle;
// //         pdfTitle.style.fontSize = "16px";
// //         pdfTitle.style.fontWeight = "bold";
// //         pdfTitle.style.margin = "0";
// //         pdfTitle.style.color = "#000000";

// //         header.appendChild(pdfTitle);
// //         headerContainer.appendChild(header);
// //         return headerContainer;
// //       };

// //       const createTableForPage = (pageData) => {
// //         const tableContainer = document.createElement("div");
// //         tableContainer.style.width = "750px";
// //         tableContainer.style.padding = "15px";
// //         tableContainer.style.paddingTop = "8px";
// //         tableContainer.style.backgroundColor = "#ffffff";
// //         tableContainer.style.color = "#000000";
// //         tableContainer.style.fontFamily = "Arial, sans-serif";

// //         const table = document.createElement("table");
// //         table.style.width = "100%";
// //         table.style.borderCollapse = "collapse";
// //         table.style.fontFamily = "Arial, sans-serif";
// //         table.style.fontSize = "10px";
// //         table.style.marginTop = "8px";
// //         table.style.color = "#000000";

// //         const thead = document.createElement("thead");
// //         const headerRow = document.createElement("tr");
// //         headerRow.style.backgroundColor = "#ffffff";
// //         headerRow.style.border = "1px solid #d0d0d0";

// //         if (visibleColumns.length > 0 && dataToExport[0]) {
// //           visibleColumns.forEach((key) => {
// //             const th = document.createElement("th");
// //             th.textContent = formatHeader ? formatHeader(key) : key;
// //             th.style.padding = "6px 4px";
// //             th.style.textAlign = columnTypes[key] === "numeric" ? "right" : "left";
// //             th.style.border = "1px solid #d0d0d0";
// //             th.style.fontWeight = "bold";
// //             th.style.fontSize = "12px";
// //             th.style.whiteSpace = "nowrap";
// //             headerRow.appendChild(th);
// //           });
// //         }

// //         thead.appendChild(headerRow);
// //         table.appendChild(thead);

// //         const tbody = document.createElement("tbody");
// //         pageData.forEach((row) => {
// //           const tr = document.createElement("tr");
// //           tr.style.border = "1px solid #d0d0d0";
// //           tr.style.backgroundColor = "#ffffff";

// //           visibleColumns.forEach((key) => {
// //             const td = document.createElement("td");
// //             const cellValue = key.toLowerCase().includes("date") && formatDate
// //               ? formatDate(row[key])
// //               : row[key];
// //             td.textContent = cellValue || "";
// //             td.style.padding = "4px 3px";
// //             td.style.textAlign = columnTypes[key] === "numeric" ? "right" : "left";
// //             td.style.border = "1px solid #d0d0d0";
// //             td.style.fontSize = "10px";
// //             td.style.maxWidth = "80px";
// //             td.style.overflow = "hidden";
// //             td.style.textOverflow = "ellipsis";
// //             td.style.whiteSpace = "nowrap";
// //             tr.appendChild(td);
// //           });

// //           tbody.appendChild(tr);
// //         });

// //         table.appendChild(tbody);
// //         tableContainer.appendChild(table);
// //         return tableContainer;
// //       };

// //       const createFooter = (pageNumber, totalPages) => {
// //         const footerContainer = document.createElement("div");
// //         footerContainer.style.width = "750px";
// //         footerContainer.style.padding = "15px";
// //         footerContainer.style.paddingTop = "8px";
// //         footerContainer.style.backgroundColor = "#ffffff";
// //         footerContainer.style.color = "#000000";
// //         footerContainer.style.fontFamily = "Arial, sans-serif";

// //         const currentDate = new Date();
// //         const formattedDateTime = currentDate.toLocaleString("en-US", {
// //           year: "numeric",
// //           month: "long",
// //           day: "numeric",
// //           hour: "2-digit",
// //           minute: "2-digit",
// //           second: "2-digit",
// //           hour12: true,
// //         });

// //         const footer = document.createElement("div");
// //         footer.style.display = "flex";
// //         footer.style.justifyContent = "space-between";
// //         footer.style.alignItems = "center";
// //         footer.style.marginTop = "15px";
// //         footer.style.paddingTop = "8px";
// //         footer.style.borderTop = "1px solid #e0e0e0";
// //         footer.style.fontSize = "10px";
// //         footer.style.color = "#666";

// //         const dateTimeFooter = document.createElement("div");
// //         dateTimeFooter.textContent = `Generated on: ${formattedDateTime}`;

// //         const pageInfo = document.createElement("div");
// //         pageInfo.textContent = `Page ${pageNumber} of ${totalPages}`;
// //         pageInfo.style.textAlign = "center";
// //         pageInfo.style.flex = "1";

// //         footer.appendChild(dateTimeFooter);
// //         footer.appendChild(pageInfo);
// //         footerContainer.appendChild(footer);
// //         return footerContainer;
// //       };

// //       for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
// //         const startIndex = (pageNumber - 1) * ROWS_PER_PAGE;
// //         const endIndex = startIndex + ROWS_PER_PAGE;
// //         const pageData = dataToExport.slice(startIndex, endIndex);

// //         const tempContainer = document.createElement("div");
// //         tempContainer.style.position = "fixed";
// //         tempContainer.style.left = "-9999px";

// //         tempContainer.appendChild(createHeaderContent());
// //         tempContainer.appendChild(createTableForPage(pageData));
// //         tempContainer.appendChild(createFooter(pageNumber, totalPages));
// //         document.body.appendChild(tempContainer);

// //         const canvas = await html2canvas(tempContainer, {
// //           scale: 2,
// //           logging: false,
// //           useCORS: true,
// //           backgroundColor: "#ffffff",
// //           width: 750,
// //         });

// //         if (pageNumber > 1) pdf.addPage();
// //         const imgData = canvas.toDataURL("image/png");
// //         const margin = 10;
// //         const usableWidth = pdfWidth - margin * 2;
// //         const imgWidth = usableWidth;
// //         const imgHeight = (canvas.height * usableWidth) / canvas.width;

// //         pdf.addImage(
// //           imgData,
// //           "PNG",
// //           margin,
// //           margin,
// //           imgWidth,
// //           Math.min(imgHeight, pdfHeight - margin * 2),
// //           undefined,
// //           "SLOW"
// //         );

// //         document.body.removeChild(tempContainer);
// //       }

// //       setTimeout(() => {
// //         pdf.save(`${badgeTitle.replace(/\s+/g, "_")}.pdf`);
// //         setIsGeneratingPDF(false);
// //       }, 500);
// //     } catch (error) {
// //       console.error("Error exporting to PDF:", error.stack);
// //       setIsGeneratingPDF(false);
// //     }
// //   };

// //   const ExcelFilter = ({ column }) => {
// //     const values = columnValues[column] || [];
// //     const selectedValues = columnFilters[column] || new Set();

// //     // Initialize tempSelectedValues only once when the filter opens
// //     const initializeTempValues = useCallback(() => {
// //       setTempSelectedValues(new Set(selectedValues));
// //     }, [selectedValues]);

// //     useEffect(() => {
// //       if (isOpen) initializeTempValues();
// //     }, [isOpen, initializeTempValues]);

// //     const sortedValues = [...values].sort((a, b) => {
// //       const aNum = parseFloat(a);
// //       const bNum = parseFloat(b);
// //       if (!isNaN(aNum) && !isNaN(bNum))
// //         return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
// //       return sortOrder === "asc" ? a.localeCompare(b) : -b.localeCompare(a);
// //     });

// //     const filteredValues = sortedValues.filter((value) =>
// //       value.toLowerCase().includes(searchFilter.toLowerCase())
// //     );

// //     const isAllSelected = tempSelectedValues.size === values.length;
// //     const isIndeterminate =
// //       tempSelectedValues.size > 0 && tempSelectedValues.size < values.length;

// //     const handleTempFilterChange = useCallback((value, checked) => {
// //       setTempSelectedValues((prev) => {
// //         const newSet = new Set(prev);
// //         if (checked) newSet.add(value);
// //         else newSet.delete(value);
// //         return newSet;
// //       });
// //     }, []);

// //     const handleTempSelectAll = useCallback((checked) => {
// //       if (checked) setTempSelectedValues(new Set(values));
// //       else setTempSelectedValues(new Set());
// //     }, [values]);

// //     const handleApplyFilter = useCallback((e) => {
// //       e.stopPropagation();
// //       if (setColumnFilters) {
// //         setColumnFilters((prev) => ({
// //           ...prev,
// //           [column]: new Set(tempSelectedValues),
// //         }));
// //       }
// //       setIsOpen(false);
// //     }, [column, setColumnFilters, tempSelectedValues]);

// //     const handleCancelFilter = useCallback((e) => {
// //       e.stopPropagation();
// //       setTempSelectedValues(new Set(selectedValues));
// //       setSearchFilter("");
// //       setIsOpen(false);
// //     }, [selectedValues]);

// //     return (
// //       <div ref={dropdownRef} onClick={handleFilterClick}>
// //         <Button
// //           ref={buttonRef}
// //           variant="ghost"
// //           size="sm"
// //           onClick={handleToggle}
// //           className={`h-6 w-6 p-0 hover:bg-muted ${
// //             selectedValues.size < values.length ? "text-blue-600" : ""
// //           }`}
// //         >
// //           <ChevronDown
// //             className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
// //           />
// //         </Button>

// //         {isOpen && (
// //           <div
// //             className={`absolute mt-1 w-80 bg-gray-200 dark:bg-slate-900 border border-gray-400 dark:border-gray-700 rounded-lg shadow-lg z-[9999] ${
// //               position === "bottom-left" ? "right-0" : "left-0"
// //             }`}
// //             style={{ maxWidth: "calc(100vw - 20px)" }}
// //           >
// //             <div
// //               className="p-2 border-b border-gray-200 dark:border-gray-700"
// //               onClick={handleFilterClick}
// //             >
// //               <div className="flex gap-1 mb-1">
// //                 <button
// //                   onClick={(e) => {
// //                     e.stopPropagation();
// //                     setFilterMode("checkbox");
// //                   }}
// //                   className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
// //                     filterMode === "checkbox"
// //                       ? "bg-black dark:bg-gray-100 text-white dark:text-black"
// //                       : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
// //                   }`}
// //                 >
// //                   Checkbox Filter
// //                 </button>
// //               </div>

// //               {filterMode === "checkbox" && (
// //                 <div className="relative mt-2">
// //                   <Search className="absolute left-2 top-2 h-3 w-3 text-gray-800 dark:text-white pointer-events-none" />
// //                   <input
// //                     type="text"
// //                     placeholder="Search values..."
// //                     value={searchFilter}
// //                     onChange={(e) => setSearchFilter(e.target.value)}
// //                     onClick={handleFilterClick}
// //                     className="w-full pl-7 h-7 text-sm text-gray-800 dark:text-white border dark:border-gray-300 border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
// //                   />
// //                 </div>
// //               )}
// //             </div>

// //             {filterMode === "checkbox" && (
// //               <>
// //                 <div
// //                   className="p-2 border-b border-gray-400 dark:border-gray-700"
// //                   onClick={handleFilterClick}
// //                 >
// //                   <div className="flex items-center space-x-2">
// //                     <input
// //                       type="checkbox"
// //                       id={`select-all-${column}`}
// //                       checked={isAllSelected}
// //                       ref={(el) => {
// //                         if (el) el.indeterminate = isIndeterminate;
// //                       }}
// //                       onChange={(e) => handleTempSelectAll(e.target.checked)}
// //                       className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
// //                     />
// //                     <label
// //                       htmlFor={`select-all-${column}`}
// //                       className="text-xs text-gray-800 dark:text-white font-medium"
// //                     >
// //                       Select All
// //                     </label>
// //                   </div>
// //                 </div>

// //                 <div className="max-h-20 overflow-y-auto" onClick={handleFilterClick}>
// //                   {filteredValues.length === 0 ? (
// //                     <div className="p-3 text-xs text-gray-800 dark:text-white text-center">
// //                       No items found
// //                     </div>
// //                   ) : (
// //                     filteredValues.map((value) => (
// //                       <div
// //                         key={value}
// //                         className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700"
// //                       >
// //                         <input
// //                           type="checkbox"
// //                           id={`${column}-${value}`}
// //                           checked={tempSelectedValues.has(value)}
// //                           onChange={(e) => handleTempFilterChange(value, e.target.checked)}
// //                           className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
// //                         />
// //                         <label
// //                           htmlFor={`${column}-${value}`}
// //                           className="text-xs text-gray-800 dark:text-white flex-1 cursor-pointer truncate"
// //                           title={value}
// //                         >
// //                           {value}
// //                         </label>
// //                       </div>
// //                     ))
// //                   )}
// //                 </div>

// //                 <div
// //                   className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2"
// //                   onClick={handleFilterClick}
// //                 >
// //                   <button
// //                     onClick={handleApplyFilter}
// //                     className="flex-1 h-8 text-sm bg-black text-white dark:bg-white dark:text-black rounded hover:bg-blue-600 transition-colors"
// //                   >
// //                     OK
// //                   </button>
// //                   <button
// //                     onClick={handleCancelFilter}
// //                     className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
// //                   >
// //                     Cancel
// //                   </button>
// //                 </div>
// //               </>
// //             )}
// //           </div>
// //         )}
// //       </div>
// //     );
// //   };

// //   const handleToggle = useCallback((e) => {
// //     e.stopPropagation();
// //     setIsOpen((prev) => {
// //       if (!prev) {
// //         setTempSelectedValues(new Set(columnFilters[visibleColumns[0]] || []));
// //         const rect = buttonRef.current?.getBoundingClientRect();
// //         if (rect) {
// //           const viewportWidth = window.innerWidth;
// //           setPosition(rect.left > viewportWidth / 2 ? "bottom-left" : "bottom-right");
// //         }
// //       }
// //       return !prev;
// //     });
// //   }, [columnFilters, visibleColumns, buttonRef]);

// //   const handleFilterClick = useCallback((e) => e.stopPropagation(), []);

// //   // Removed useEffect for position to avoid dynamic updates
// //   // Position is now handled in handleToggle

// //   return (
// //     <div className="flex gap-2">
// //       <Popover>
// //         <PopoverTrigger asChild>
// //           <Button size="sm" className="gap-1">
// //             <Download className="h-4 w-4" />
// //             <span className="sr-only sm:not-sr-only">Download</span>
// //           </Button>
// //         </PopoverTrigger>
// //         <PopoverContent className="w-40 p-1" align="end">
// //           <div className="space-y-1 relative z-50">
// //             <Button
// //               variant="ghost"
// //               size="sm"
// //               onClick={exportToPDF}
// //               disabled={isGeneratingPDF}
// //               className="w-full justify-start gap-2 h-8"
// //             >
// //               {isGeneratingPDF ? (
// //                 <>
// //                   <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
// //                   <span>Generating...</span>
// //                 </>
// //               ) : (
// //                 <>
// //                   <Printer className="h-3 w-3" />
// //                   <span>Print PDF</span>
// //                 </>
// //               )}
// //             </Button>
// //             <Button
// //               variant="ghost"
// //               size="sm"
// //               onClick={handleDownloadExcel}
// //               className="w-full justify-start gap-2 h-8"
// //             >
// //               <Download className="h-3 w-3" />
// //               <span>Export Excel</span>
// //             </Button>
// //           </div>
// //         </PopoverContent>
// //       </Popover>

// //       {visibleColumns.length > 0 && (
// //         <ExcelFilter column={visibleColumns[0]} />
// //       )}
// //     </div>
// //   );
// // };

// // export default DownloadPDF;

// // import { useState, useEffect, useRef } from "react";
// // import * as XLSX from "xlsx";
// // import html2canvas from "html2canvas";
// // import { jsPDF } from "jspdf";
// // import { Button } from "@/components/ui/button";
// // import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// // import { Download, Printer, ChevronDown, Search } from "lucide-react";

// // const DownloadPDF = ({
// //   badgeTitle,
// //   dataToExport = [],
// //   visibleColumns = [],
// //   columnFilters = {},
// //   setColumnFilters,
// //   columnValues = {},
// //   tableRef,
// //   formatHeader,
// //   formatDate,
// //   columnTypes = {},
// // }) => {
// //   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
// //   const [searchFilter, setSearchFilter] = useState("");
// //   const [filterMode, setFilterMode] = useState("checkbox");
// //   const [operator, setOperator] = useState("=");
// //   const [filterValue, setFilterValue] = useState("");
// //   const [tempSelectedValues, setTempSelectedValues] = useState(new Set());
// //   const [sortOrder, setSortOrder] = useState("asc");
// //   const [isOpen, setIsOpen] = useState(false);
// //   const [position, setPosition] = useState("bottom-right");
// //   const dropdownRef = useRef(null);
// //   const buttonRef = useRef(null);

// //   const handleDownloadExcel = () => {
// //     if (!dataToExport || dataToExport.length === 0) {
// //       alert("No data to export!");
// //       return;
// //     }

// //     const formattedData = dataToExport.map((item) => {
// //       const formattedItem = {};
// //       visibleColumns.forEach((key) => {
// //         formattedItem[key] = (key.toLowerCase().includes("date") && formatDate)
// //           ? formatDate(item[key])
// //           : item[key];
// //       });
// //       return formattedItem;
// //     });

// //     const ws = XLSX.utils.json_to_sheet(formattedData);
// //     const wb = XLSX.utils.book_new();
// //     XLSX.utils.book_append_sheet(wb, ws, "Dashboard Data");
// //     XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
// //   };

// //   const exportToPDF = async () => {
// //     try {
// //       setIsGeneratingPDF(true);
// //       const tableElement = tableRef?.current;
// //       if (!tableElement) {
// //         console.error("Table element not found");
// //         setIsGeneratingPDF(false);
// //         return;
// //       }
// //       console.log("Table element:", tableElement.outerHTML);
// //       console.log("Computed styles:", window.getComputedStyle(tableElement).cssText);
// //       if (!dataToExport || dataToExport.length === 0) {
// //         alert("No data to export!");
// //         setIsGeneratingPDF(false);
// //         return;
// //       }

// //       const ROWS_PER_PAGE = 45;
// //       const totalPages = Math.ceil(dataToExport.length / ROWS_PER_PAGE);
// //       const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
// //       const pdfWidth = 210;
// //       const pdfHeight = 297;

// //       const createHeaderContent = () => {
// //         const headerContainer = document.createElement("div");
// //         headerContainer.style.width = "750px";
// //         headerContainer.style.padding = "15px";
// //         headerContainer.style.paddingBottom = "12px";
// //         headerContainer.style.backgroundColor = "#ffffff";
// //         headerContainer.style.color = "#000000";
// //         headerContainer.style.fontFamily = "Arial, sans-serif";

// //         const header = document.createElement("div");
// //         header.style.textAlign = "center";
// //         header.style.borderBottom = "1px solid #e0e0e0";
// //         header.style.paddingBottom = "12px";

// //         const pdfTitle = document.createElement("h3");
// //         pdfTitle.textContent = badgeTitle;
// //         pdfTitle.style.fontSize = "16px";
// //         pdfTitle.style.fontWeight = "bold";
// //         pdfTitle.style.margin = "0";
// //         pdfTitle.style.color = "#000000";

// //         header.appendChild(pdfTitle);
// //         headerContainer.appendChild(header);
// //         return headerContainer;
// //       };

// //       const createTableForPage = (pageData) => {
// //         const tableContainer = document.createElement("div");
// //         tableContainer.style.width = "750px";
// //         tableContainer.style.padding = "15px";
// //         tableContainer.style.paddingTop = "8px";
// //         tableContainer.style.backgroundColor = "#ffffff";
// //         tableContainer.style.color = "#000000";
// //         tableContainer.style.fontFamily = "Arial, sans-serif";

// //         const table = document.createElement("table");
// //         table.style.width = "100%";
// //         table.style.borderCollapse = "collapse";
// //         table.style.fontFamily = "Arial, sans-serif";
// //         table.style.fontSize = "10px";
// //         table.style.marginTop = "8px";
// //         table.style.color = "#000000";

// //         const thead = document.createElement("thead");
// //         const headerRow = document.createElement("tr");
// //         headerRow.style.backgroundColor = "#ffffff";
// //         headerRow.style.border = "1px solid #d0d0d0";

// //         if (visibleColumns.length > 0 && dataToExport[0]) {
// //           visibleColumns.forEach((key) => {
// //             const th = document.createElement("th");
// //             th.textContent = formatHeader ? formatHeader(key) : key;
// //             th.style.padding = "6px 4px";
// //             th.style.textAlign = columnTypes[key] === "numeric" ? "right" : "left";
// //             th.style.border = "1px solid #d0d0d0";
// //             th.style.fontWeight = "bold";
// //             th.style.fontSize = "12px";
// //             th.style.whiteSpace = "nowrap";
// //             headerRow.appendChild(th);
// //           });
// //         }

// //         thead.appendChild(headerRow);
// //         table.appendChild(thead);

// //         const tbody = document.createElement("tbody");
// //         pageData.forEach((row) => {
// //           const tr = document.createElement("tr");
// //           tr.style.border = "1px solid #d0d0d0";
// //           tr.style.backgroundColor = "#ffffff";

// //           visibleColumns.forEach((key) => {
// //             const td = document.createElement("td");
// //             const cellValue = key.toLowerCase().includes("date") && formatDate
// //               ? formatDate(row[key])
// //               : row[key];
// //             td.textContent = cellValue || "";
// //             td.style.padding = "4px 3px";
// //             td.style.textAlign = columnTypes[key] === "numeric" ? "right" : "left";
// //             td.style.border = "1px solid #d0d0d0";
// //             td.style.fontSize = "10px";
// //             td.style.maxWidth = "80px";
// //             td.style.overflow = "hidden";
// //             td.style.textOverflow = "ellipsis";
// //             td.style.whiteSpace = "nowrap";
// //             tr.appendChild(td);
// //           });

// //           tbody.appendChild(tr);
// //         });

// //         table.appendChild(tbody);
// //         tableContainer.appendChild(table);
// //         return tableContainer;
// //       };

// //       const createFooter = (pageNumber, totalPages) => {
// //         const footerContainer = document.createElement("div");
// //         footerContainer.style.width = "750px";
// //         footerContainer.style.padding = "15px";
// //         footerContainer.style.paddingTop = "8px";
// //         footerContainer.style.backgroundColor = "#ffffff";
// //         footerContainer.style.color = "#000000";
// //         footerContainer.style.fontFamily = "Arial, sans-serif";

// //         const currentDate = new Date();
// //         const formattedDateTime = currentDate.toLocaleString("en-US", {
// //           year: "numeric",
// //           month: "long",
// //           day: "numeric",
// //           hour: "2-digit",
// //           minute: "2-digit",
// //           second: "2-digit",
// //           hour12: true,
// //         });

// //         const footer = document.createElement("div");
// //         footer.style.display = "flex";
// //         footer.style.justifyContent = "space-between";
// //         footer.style.alignItems = "center";
// //         footer.style.marginTop = "15px";
// //         footer.style.paddingTop = "8px";
// //         footer.style.borderTop = "1px solid #e0e0e0";
// //         footer.style.fontSize = "10px";
// //         footer.style.color = "#666";

// //         const dateTimeFooter = document.createElement("div");
// //         dateTimeFooter.textContent = `Generated on: ${formattedDateTime}`;

// //         const pageInfo = document.createElement("div");
// //         pageInfo.textContent = `Page ${pageNumber} of ${totalPages}`;
// //         pageInfo.style.textAlign = "center";
// //         pageInfo.style.flex = "1";

// //         footer.appendChild(dateTimeFooter);
// //         footer.appendChild(pageInfo);
// //         footerContainer.appendChild(footer);
// //         return footerContainer;
// //       };

// //       for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
// //         const startIndex = (pageNumber - 1) * ROWS_PER_PAGE;
// //         const endIndex = startIndex + ROWS_PER_PAGE;
// //         const pageData = dataToExport.slice(startIndex, endIndex);

// //         const tempContainer = document.createElement("div");
// //         tempContainer.style.position = "fixed";
// //         tempContainer.style.left = "-9999px";

// //         tempContainer.appendChild(createHeaderContent());
// //         tempContainer.appendChild(createTableForPage(pageData));
// //         tempContainer.appendChild(createFooter(pageNumber, totalPages));
// //         document.body.appendChild(tempContainer);

// //         const canvas = await html2canvas(tempContainer, {
// //           scale: 2,
// //           logging: false,
// //           useCORS: true,
// //           backgroundColor: "#ffffff",
// //           width: 750,
// //         });

// //         if (pageNumber > 1) pdf.addPage();
// //         const imgData = canvas.toDataURL("image/png");
// //         const margin = 10;
// //         const usableWidth = pdfWidth - margin * 2;
// //         const imgWidth = usableWidth;
// //         const imgHeight = (canvas.height * usableWidth) / canvas.width;

// //         pdf.addImage(
// //           imgData,
// //           "PNG",
// //           margin,
// //           margin,
// //           imgWidth,
// //           Math.min(imgHeight, pdfHeight - margin * 2),
// //           undefined,
// //           "SLOW"
// //         );

// //         document.body.removeChild(tempContainer);
// //       }

// //       setTimeout(() => {
// //         pdf.save(`${badgeTitle.replace(/\s+/g, "_")}`);
// //         setIsGeneratingPDF(false);
// //       }, 500);
// //     } catch (error) {
// //       console.error("Error exporting to PDF:", error.stack);
// //       setIsGeneratingPDF(false);
// //     }
// //   };

// //   useEffect(() => {
// //     if (isOpen && buttonRef.current) {
// //       const rect = buttonRef.current.getBoundingClientRect();
// //       const viewportWidth = window.innerWidth;
// //       setPosition(rect.left > viewportWidth / 2 ? "bottom-left" : "bottom-right");
// //     }
// //   }, [isOpen]);

// //   const filterColumn = visibleColumns[0] || "";
// //   const values = columnValues[filterColumn] || [];
// //   const selectedValues = columnFilters[filterColumn] || new Set();

// //   const sortedValues = [...values].sort((a, b) => {
// //     const aNum = parseFloat(a);
// //     const bNum = parseFloat(b);
// //     if (!isNaN(aNum) && !isNaN(bNum)) return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
// //     return sortOrder === "asc" ? a.localeCompare(b) : b.localeCompare(a);
// //   });

// //   const filteredValues = sortedValues.filter((value) =>
// //     value.toLowerCase().includes(searchFilter.toLowerCase())
// //   );

// //   const isAllSelected = tempSelectedValues.size === values.length;
// //   const isIndeterminate = tempSelectedValues.size > 0 && tempSelectedValues.size < values.length;

// //   useEffect(() => {
// //     const handleClickOutside = (event) => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
// //         setIsOpen(false);
// //       }
// //     };
// //     if (isOpen) {
// //       document.addEventListener("mousedown", handleClickOutside);
// //       return () => document.removeEventListener("mousedown", handleClickOutside);
// //     }
// //   }, [isOpen]);

// //   const handleToggle = (e) => {
// //     e.stopPropagation();
// //     if (!isOpen) setTempSelectedValues(new Set(selectedValues));
// //     setIsOpen(!isOpen);
// //   };

// //   const handleTempFilterChange = (value, checked) => {
// //     setTempSelectedValues((prev) => {
// //       const newSet = new Set(prev);
// //       if (checked) newSet.add(value);
// //       else newSet.delete(value);
// //       return newSet;
// //     });
// //   };

// //   const handleTempSelectAll = (checked) => {
// //     if (checked) setTempSelectedValues(new Set(values));
// //     else setTempSelectedValues(new Set());
// //   };

// //   const handleApplyFilter = (e) => {
// //     e.stopPropagation();
// //     if (filterColumn && setColumnFilters) {
// //       setColumnFilters((prev) => ({
// //         ...prev,
// //         [filterColumn]: new Set(tempSelectedValues),
// //       }));
// //     }
// //     setIsOpen(false);
// //   };

// //   const handleCancelFilter = (e) => {
// //     e.stopPropagation();
// //     setTempSelectedValues(new Set(selectedValues));
// //     setSearchFilter("");
// //     setIsOpen(false);
// //   };

// //   const applyAdvancedFilter = (e) => {
// //     if (e) e.stopPropagation();
// //     if (!filterValue.trim()) return;

// //     const matchingValues = new Set();
// //     values.forEach((itemValue) => {
// //       let match = false;
// //       switch (operator) {
// //         case "=": match = itemValue === filterValue; break;
// //         case "!=": match = itemValue !== filterValue; break;
// //         case "contains": match = itemValue.toLowerCase().includes(filterValue.toLowerCase()); break;
// //         case "startsWith": match = itemValue.toLowerCase().startsWith(filterValue.toLowerCase()); break;
// //         case "endsWith": match = itemValue.toLowerCase().endsWith(filterValue.toLowerCase()); break;
// //         case "in": match = filterValue.split(",").map((v) => v.trim()).includes(itemValue); break;
// //         case "notIn": match = !filterValue.split(",").map((v) => v.trim()).includes(itemValue); break;
// //         default: match = true;
// //       }
// //       if (match) matchingValues.add(itemValue);
// //     });

// //     if (filterColumn && setColumnFilters) {
// //       setColumnFilters((prev) => ({
// //         ...prev,
// //         [filterColumn]: matchingValues,
// //       }));
// //     }
// //     setIsOpen(false);
// //   };

// //   const resetAdvancedFilter = (e) => {
// //     if (e) e.stopPropagation();
// //     setFilterValue("");
// //     setOperator("=");
// //     if (filterColumn && setColumnFilters) {
// //       setColumnFilters((prev) => ({
// //         ...prev,
// //         [filterColumn]: new Set(values),
// //       }));
// //     }
// //   };

// //   const handleFilterClick = (e) => e.stopPropagation();

// //   return (
// //     <div className="flex gap-2">
// //       <Popover>
// //         <PopoverTrigger asChild>
// //           <Button size="sm" className="gap-1">
// //             <Download className="h-4 w-4" />
// //             <span className="sr-only sm:not-sr-only">Download</span>
// //           </Button>
// //         </PopoverTrigger>
// //         <PopoverContent className="w-40 p-1" align="end">
// //           <div className="space-y-1 relative z-50">
// //             <Button
// //               variant="ghost"
// //               size="sm"
// //               onClick={exportToPDF}
// //               disabled={isGeneratingPDF}
// //               className="w-full justify-start gap-2 h-8"
// //             >
// //               {isGeneratingPDF ? (
// //                 <>
// //                   <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
// //                   <span>Generating...</span>
// //                 </>
// //               ) : (
// //                 <>
// //                   <Printer className="h-3 w-3" />
// //                   <span>Print PDF</span>
// //                 </>
// //               )}
// //             </Button>
// //             <Button
// //               variant="ghost"
// //               size="sm"
// //               onClick={handleDownloadExcel}
// //               className="w-full justify-start gap-2 h-8"
// //             >
// //               <Download className="h-3 w-3" />
// //               <span>Export Excel</span>
// //             </Button>
// //           </div>
// //         </PopoverContent>
// //       </Popover>

// //       {visibleColumns.length > 0 && (
// //         <div className="relative" ref={dropdownRef} onClick={handleFilterClick}>
// //           <Button
// //             ref={buttonRef}
// //             variant="ghost"
// //             size="sm"
// //             onClick={handleToggle}
// //             className={`h-6 w-6 p-0 hover:bg-muted ${
// //               selectedValues.size < values.length ? "text-blue-600" : ""
// //             }`}
// //           >
// //             <ChevronDown
// //               className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
// //             />
// //           </Button>

// //           {isOpen && (
// //             <div
// //               className={`absolute mt-1 w-80 bg-gray-200 dark:bg-slate-900 border border-gray-400 dark:border-gray-700 rounded-lg shadow-lg z-[9999] ${
// //                 position === "bottom-left" ? "right-0" : "left-0"
// //               }`}
// //               style={{ maxWidth: "calc(100vw - 20px)" }}
// //             >
// //               <div
// //                 className="p-2 border-b border-gray-200 dark:border-gray-700"
// //                 onClick={handleFilterClick}
// //               >
// //                 <div className="flex gap-1 mb-1">
// //                   <button
// //                     onClick={(e) => {
// //                       e.stopPropagation();
// //                       setFilterMode("checkbox");
// //                     }}
// //                     className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
// //                       filterMode === "checkbox"
// //                         ? "bg-black dark:bg-gray-100 text-white dark:text-black"
// //                         : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
// //                     }`}
// //                   >
// //                     Checkbox Filter
// //                   </button>
// //                   <button
// //                     onClick={(e) => {
// //                       e.stopPropagation();
// //                       setFilterMode("advanced");
// //                     }}
// //                     className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
// //                       filterMode === "advanced"
// //                         ? "bg-black dark:bg-gray-100 text-white dark:text-black"
// //                         : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
// //                     }`}
// //                   >
// //                     Advanced Filter
// //                   </button>
// //                 </div>

// //                 <div className="flex gap-1">
// //                   <button
// //                     onClick={(e) => {
// //                       e.stopPropagation();
// //                       setSortOrder("asc");
// //                     }}
// //                     className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
// //                       sortOrder === "asc"
// //                         ? "bg-black dark:bg-gray-100 text-white dark:text-black"
// //                         : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
// //                     }`}
// //                   >
// //                     A→Z
// //                   </button>
// //                   <button
// //                     onClick={(e) => {
// //                       e.stopPropagation();
// //                       setSortOrder("desc");
// //                     }}
// //                     className={`flex-1 h-7 text-xs px-2 rounded transition-colors ${
// //                       sortOrder === "desc"
// //                         ? "bg-black dark:bg-gray-100 text-white dark:text-black"
// //                         : "bg-gray-300 dark:bg-gray-800 text-black dark:text-white"
// //                     }`}
// //                   >
// //                     Z→A
// //                   </button>
// //                 </div>

// //                 {filterMode === "checkbox" && (
// //                   <div className="relative mt-2">
// //                     <Search className="absolute left-2 top-2 h-3 w-3 text-gray-800 dark:text-white pointer-events-none" />
// //                     <input
// //                       type="text"
// //                       placeholder="Search values..."
// //                       value={searchFilter}
// //                       onChange={(e) => setSearchFilter(e.target.value)}
// //                       onClick={handleFilterClick}
// //                       className="w-full pl-7 h-7 text-sm text-gray-800 dark:text-white border dark:border-gray-300 border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
// //                     />
// //                   </div>
// //                 )}
// //               </div>

// //               {filterMode === "checkbox" ? (
// //                 <>
// //                   <div
// //                     className="p-2 border-b border-gray-400 dark:border-gray-700"
// //                     onClick={handleFilterClick}
// //                   >
// //                     <div className="flex items-center space-x-2">
// //                       <input
// //                         type="checkbox"
// //                         id={`select-all-${filterColumn}`}
// //                         checked={isAllSelected}
// //                         ref={(el) => {
// //                           if (el) el.indeterminate = isIndeterminate;
// //                         }}
// //                         onChange={(e) => handleTempSelectAll(e.target.checked)}
// //                         className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
// //                       />
// //                       <label
// //                         htmlFor={`select-all-${filterColumn}`}
// //                         className="text-xs text-gray-800 dark:text-white font-medium"
// //                       >
// //                         Select All
// //                       </label>
// //                     </div>
// //                   </div>

// //                   <div
// //                     className="max-h-20 overflow-y-auto"
// //                     onClick={handleFilterClick}
// //                   >
// //                     {filteredValues.length === 0 ? (
// //                       <div className="p-3 text-xs text-gray-800 dark:text-white text-center">
// //                         No items found
// //                       </div>
// //                     ) : (
// //                       filteredValues.map((value) => (
// //                         <div
// //                           key={value}
// //                           className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700"
// //                         >
// //                           <input
// //                             type="checkbox"
// //                             id={`${filterColumn}-${value}`}
// //                             checked={tempSelectedValues.has(value)}
// //                             onChange={(e) =>
// //                               handleTempFilterChange(value, e.target.checked)
// //                             }
// //                             className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
// //                           />
// //                           <label
// //                             htmlFor={`${filterColumn}-${value}`}
// //                             className="text-xs text-gray-800 dark:text-white flex-1 cursor-pointer truncate"
// //                             title={value}
// //                           >
// //                             {value}
// //                           </label>
// //                         </div>
// //                       ))
// //                     )}
// //                   </div>

// //                   <div
// //                     className="p-2 border-t border-gray-400 dark:border-gray-700 flex gap-2"
// //                     onClick={handleFilterClick}
// //                   >
// //                     <button
// //                       onClick={handleApplyFilter}
// //                       className="flex-1 h-8 text-sm bg-black text-white dark:bg-white dark:text-black rounded hover:bg-blue-600 transition-colors"
// //                     >
// //                       OK
// //                     </button>
// //                     <button
// //                       onClick={handleCancelFilter}
// //                       className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
// //                     >
// //                       Cancel
// //                     </button>
// //                   </div>
// //                 </>
// //               ) : (
// //                 <div className="p-3 space-y-3" onClick={handleFilterClick}>
// //                   <div>
// //                     <label className="text-sm font-medium mb-1 block">
// //                       Operator
// //                     </label>
// //                     <select
// //                       value={operator}
// //                       onChange={(e) => setOperator(e.target.value)}
// //                       className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
// //                     >
// //                       <option value="=">Equal (=)</option>
// //                       <option value="!=">Not Equal (!=)</option>
// //                       <option value="contains">Contains</option>
// //                       <option value="startsWith">Starts With</option>
// //                       <option value="endsWith">Ends With</option>
// //                       <option value="in">In (comma separated)</option>
// //                       <option value="notIn">Not In (comma separated)</option>
// //                     </select>
// //                   </div>

// //                   <div>
// //                     <label className="text-sm font-medium mb-1 block">
// //                       Value
// //                     </label>
// //                     <input
// //                       type="text"
// //                       placeholder={
// //                         operator === "in" || operator === "notIn"
// //                           ? "value1, value2, value3"
// //                           : "Enter value..."
// //                       }
// //                       value={filterValue}
// //                       onChange={(e) => setFilterValue(e.target.value)}
// //                       onKeyPress={(e) => e.key === "Enter" && applyAdvancedFilter(e)}
// //                       className="w-full h-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
// //                     />
// //                   </div>

// //                   <div className="flex gap-2">
// //                     <button
// //                       onClick={applyAdvancedFilter}
// //                       disabled={!filterValue.trim()}
// //                       className="flex-1 h-8 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
// //                     >
// //                       Apply Filter
// //                     </button>
// //                     <button
// //                       onClick={resetAdvancedFilter}
// //                       className="flex-1 h-8 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
// //                     >
// //                       Reset
// //                     </button>
// //                   </div>

// //                   {filterValue.trim() && (
// //                     <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
// //                       <label className="text-xs font-medium text-gray-500">
// //                         Preview ({operator} "{filterValue}"):
// //                       </label>
// //                       <div className="max-h-24 overflow-y-auto mt-1 text-xs">
// //                         {values
// //                           .filter((itemValue) => {
// //                             switch (operator) {
// //                               case "=":
// //                                 return itemValue === filterValue;
// //                               case "!=":
// //                                 return itemValue !== filterValue;
// //                               case "contains":
// //                                 return itemValue
// //                                   .toLowerCase()
// //                                   .includes(filterValue.toLowerCase());
// //                               case "startsWith":
// //                                 return itemValue
// //                                   .toLowerCase()
// //                                   .startsWith(filterValue.toLowerCase());
// //                               case "endsWith":
// //                                 return itemValue
// //                                   .toLowerCase()
// //                                   .endsWith(filterValue.toLowerCase());
// //                               case "in":
// //                                 return filterValue
// //                                   .split(",")
// //                                   .map((v) => v.trim())
// //                                   .includes(itemValue);
// //                               case "notIn":
// //                                 return !filterValue
// //                                   .split(",")
// //                                   .map((v) => v.trim())
// //                                   .includes(itemValue);
// //                               default:
// //                                 return true;
// //                             }
// //                           })
// //                           .slice(0, 10)
// //                           .map((value, idx) => (
// //                             <div key={idx} className="text-gray-500 py-0.5">
// //                               {value}
// //                             </div>
// //                           ))}
// //                       </div>
// //                     </div>
// //                   )}
// //                 </div>
// //               )}
// //             </div>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // };

// // export default DownloadPDF;

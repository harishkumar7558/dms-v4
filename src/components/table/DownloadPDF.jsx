// src/components/DataTable/DownloadPDF.jsx
import { useState, useCallback } from "react";
import * as XLSX from "xlsx";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Download, Printer } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useDataTable } from "./DataTable";
// Copy the formatDate function directly here (from your original code)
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

const DownloadPDF = ({ tableRef }) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const { userData } = useAuth();

  const {
    filteredData,
    selectedRows,
    visibleColumns,
    badgeTitle,
    columnTypes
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

  // Function to get data for export (selected rows or all data)
  const getDataToExport = useCallback(() => {
    if (selectedRows.size > 0) {
      return Array.from(selectedRows).map((rowIndex) => filteredData[rowIndex]);
    }
    return filteredData;
  }, [selectedRows, filteredData]);

  const handleDownloadExcel = () => {
    const exportData = getDataToExport();
    
    if (!exportData || exportData.length === 0) {
      alert("No data to export!");
      return;
    }

    const formattedData = exportData.map((item) => {
      const formattedItem = {};
      visibleColumns.forEach((key) => {
        formattedItem[formatHeader(key)] = (key.toLowerCase().includes("date"))
          ? formatDate(item[key])
          : item[key];
      });
      return formattedItem;
    });

    const ws = XLSX.utils.json_to_sheet(formattedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${badgeTitle.replace(/[^a-z0-9]/gi, "_")}.xlsx`);
  };

  // Function to create a deep clone and remove oklch colors from the clone ONLY
  const createCleanClone = useCallback((element) => {
    if (!element) return null;
    
    const clone = element.cloneNode(true);
    
    const removeOklchFromClone = (clonedElement) => {
      if (!clonedElement) return;
      
      if (clonedElement.style) {
        const styleProps = [
          'backgroundColor', 'color', 'borderColor', 'borderTopColor',
          'borderRightColor', 'borderBottomColor', 'borderLeftColor',
          'background', 'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'
        ];

        styleProps.forEach(prop => {
          if (clonedElement.style[prop] && typeof clonedElement.style[prop] === 'string' && 
              clonedElement.style[prop].includes('oklch')) {
            if (prop.includes('background')) {
              clonedElement.style[prop] = '#ffffff';
            } else if (prop === 'color') {
              clonedElement.style[prop] = '#000000';
            } else if (prop.includes('border')) {
              clonedElement.style[prop] = '#d0d0d0';
            }
          }
        });
      }
      
      if (clonedElement.children) {
        Array.from(clonedElement.children).forEach(child => removeOklchFromClone(child));
      }
    };
    
    removeOklchFromClone(clone);
    return clone;
  }, []);

  const exportToPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      
      const exportData = getDataToExport();
      
      if (!exportData || exportData.length === 0) {
        alert("No data to export!");
        setIsGeneratingPDF(false);
        return;
      }

      const tableElement = tableRef?.current;
      if (!tableElement) {
        console.error("Table element not found");
        setIsGeneratingPDF(false);
        return;
      }

      // Get company data from userData
      const companyLogoData = userData?.companyLogo
        ? (userData.companyLogo.startsWith('data:') ? userData.companyLogo : `data:image/jpeg;base64,${userData.companyLogo}`)
        : null;

      // Create a clean clone of the table for PDF generation
      const tableClone = createCleanClone(tableElement);
      
      const ROWS_PER_PAGE = 45;
      const totalPages = Math.ceil(exportData.length / ROWS_PER_PAGE);
      const pdf = new jsPDF({ 
        orientation: "portrait", 
        unit: "mm", 
        format: "a4", 
        compress: true 
      });
      const pdfWidth = 210;
      const pdfHeight = 297;

      // Function to create header content with company information
      const createHeaderContent = () => {
        const headerContainer = document.createElement('div');
        headerContainer.style.width = '750px';
        headerContainer.style.padding = '15px';
        headerContainer.style.paddingBottom = '12px';
        headerContainer.style.backgroundColor = 'white';
        headerContainer.style.boxSizing = 'border-box';
        headerContainer.style.color = '#000000';
        headerContainer.style.fontFamily = 'Arial, sans-serif';
      
        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.flexDirection = 'column';
        header.style.alignItems = 'center';
        header.style.borderBottom = '1px solid #e0e0e0';
        header.style.paddingBottom = '12px';
      
        // Top row - Company logo on left, company details on right
        const topRow = document.createElement('div');
        topRow.style.display = 'flex';
        topRow.style.justifyContent = 'space-between';
        topRow.style.alignItems = 'flex-start';
        topRow.style.width = '100%';
        topRow.style.marginBottom = '10px';
      
        // Left column - Company logo only
        const leftColumn = document.createElement('div');
        leftColumn.style.flex = '0 0 auto';
        leftColumn.style.display = 'flex';
        leftColumn.style.alignItems = 'flex-start';
      
        if (companyLogoData) {
          const companyLogo = document.createElement('img');
          companyLogo.src = companyLogoData;
          companyLogo.style.width = '120px';
          companyLogo.style.height = '40px';
          companyLogo.style.objectFit = 'cover';
          leftColumn.appendChild(companyLogo);
        }
      
        // Right column - Company details only
        const rightColumn = document.createElement('div');
        rightColumn.style.flex = '0 0 auto';
        rightColumn.style.textAlign = 'right';
        rightColumn.style.display = 'flex';
        rightColumn.style.flexDirection = 'column';
        rightColumn.style.alignItems = 'flex-end';
      
        const companyTitle = document.createElement('h3');
        companyTitle.textContent = userData?.companyName || 'Company Name';
        companyTitle.style.fontSize = '14px';
        companyTitle.style.fontWeight = 'bold';
        companyTitle.style.marginBottom = '3px';
        companyTitle.style.color = '#1e40af';
      
        const companyAddress = document.createElement('div');
        companyAddress.innerHTML = `Address: ${userData?.companyAddress || 'N/A'}<br>`;
        companyAddress.style.fontSize = '9px';
        companyAddress.style.lineHeight = '1.2';
        companyAddress.style.marginBottom = '3px';
      
        rightColumn.appendChild(companyTitle);
        rightColumn.appendChild(companyAddress);
      
        // Add both columns to topRow
        topRow.appendChild(leftColumn);
        topRow.appendChild(rightColumn);
        header.appendChild(topRow);
      
        // Bottom row - PDF title (centered)
        const titleRow = document.createElement('div');
        titleRow.style.textAlign = 'center';
        titleRow.style.width = '100%';
      
        const pdfTitle = document.createElement('h3');
        pdfTitle.textContent = `${badgeTitle} ${selectedRows.size > 0 ? `(Selected ${selectedRows.size} rows)` : ''}`;
        pdfTitle.style.fontSize = '16px';
        pdfTitle.style.fontWeight = 'bold';
        pdfTitle.style.margin = '0';
        pdfTitle.style.color = 'black';
      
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
            th.textContent = formatHeader(key);
            th.style.padding = "6px 4px";
            th.style.textAlign = "left";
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
            const cellValue = key.toLowerCase().includes("date")
              ? formatDate(row[key])
              : row[key];
            td.textContent = cellValue || "";
            td.style.padding = "4px 3px";
            td.style.textAlign = "left";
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
                if (!el.style.backgroundColor || el.style.backgroundColor.includes('oklch')) {
                  el.style.backgroundColor = '#ffffff';
                }
                if (!el.style.color || el.style.color.includes('oklch')) {
                  el.style.color = '#000000';
                }
                if (!el.style.borderColor || el.style.borderColor.includes('oklch')) {
                  el.style.borderColor = '#d0d0d0';
                }
              }
              
              if (el.children) {
                Array.from(el.children).forEach(child => ensureRGBColors(child));
              }
            };
            
            ensureRGBColors(element);
          }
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
        pdf.save(`${badgeTitle.replace(/\s+/g, "_")}${selectedRows.size > 0 ? '_selected_rows' : ''}.pdf`);
        setIsGeneratingPDF(false);
      }, 500);

    } catch (error) {
      console.error("Error exporting to PDF:", error);
      setIsGeneratingPDF(false);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" className="gap-1">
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
  );
};

export default DownloadPDF;
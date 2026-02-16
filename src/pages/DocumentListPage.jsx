import AccessDenied from "@/components/AccessDenied";
import DocumentFormModal from "@/components/dialog/DocumentFormModal";
import DocumentUploadModal from "@/components/dialog/DocumentUploadModal";
import HistoryDialog from "@/components/dialog/HistoryDialog";
import DocumentListToolbar from "@/components/DocumentListToolbar";
import TimeRangeSelector2 from "@/components/TimeRangeSelector2";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { usePermissions } from "@/hooks/usePermissions";
import { useTour } from "@reactour/tour";
import { Clock, FilePlus2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BarLoader } from "react-spinners";
import DocumentTable from "../components/DocumentTable";

// Defining columns to HIDE by default
const defaultHiddenColumns = [
  "DOC_SOURCE_FROM",
  "CHANNEL_SOURCE",
  "X_VENDOR_ID",
  "X_VENDOR_NAME",
  "X_VENDOR_INVOICE_SNO",
  "X_VENDOR_INVOICE_NO",
  "X_VENDOR_INVOICE_DATE",
  "X_DELIVERY_NOTE_NO",
  "X_DELIVERY_DATE",
  "X_PURCHASE_ORDER_REFNO",
  "X_PURCHASE_ORDER_NO",
  "X_PURCHASE_ORDER_DATE",
  "X_GRN_NO",
  "X_GRN_DOCUMENT_NO",
  "X_GRN_DOCUMENT_DATE",
  "X_CLIENT_ID",
  "X_CLIENT_NAME",
  "X_CLIENT_INVOICE_SNO",
  "X_CLIENT_PO_NO",
  "X_CLIENT_PO_DATE",
  "X_CLIENT_TENDER_REF",
  "Column1",
  "USER_EMP_NO",
  "COMMENTS",
  "VERIFIED_BY",
  "VERIFIED_DATE",
];

export const DocumentListPage = () => {
  const { toast } = useToast();
  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  const formModalRef = useRef(null);
  const uploadModalRef = useRef(null);
  const fetchDataRef = useRef(null);
  const location = useLocation();
  const [userRights, setUserRights] = useState("");
  const [rightsChecked, setRightsChecked] = useState(false);
  const { hasPermission } = usePermissions();
  const [uploadProgress, setUploadProgress] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();
  const historyRef = useRef(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const [responseRefNo, setResponseRefNo] = useState("");
  const [responseRefNoTrue, setResponseRefNoTrue] = useState(false);
  console.log("Recent uploads:", recentUploads);

  // Date Filtering
  const [filterDays, setFilterDays] = useState("365");

  const tableRef = useRef(null);
  const {
    category,
    daysCount,
    filteredData: initialFilteredData,
    globalFilter: initialGlobalFilter,
    filterDays: initialFilterDays,
  } = location.state || {};

  const [columnFilters, setColumnFilters] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [columnValues, setColumnValues] = useState({});
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [hasExternalData, setHasExternalData] = useState(!!initialFilteredData);

  const [filteredData, setFilteredData] = useState(initialFilteredData || []);
  const [globalFilter, setGlobalFilter] = useState(initialGlobalFilter || "");
  const [isShowData, setIsShowData] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // Handler functions
  const handleClearFilters = useCallback(() => {
    setColumnFilters([]);
    setGlobalFilter("");
    setSelectedRows(new Set());
    setHasExternalData(false);
    setFilterDays("365");
  }, []);

  const handleViewAsCards = () => {
    navigate("/document-view", {
      state: {
        filteredData: filteredData.length > 0 ? filteredData : undefined,
        globalFilter: globalFilter,
        filterDays: filterDays,
        category: category || globalFilter,
        columnFilters: columnFilters,
        visibleColumns: visibleColumns,
        fromList: true,
      },
    });
  };

  const handleTimeRangeChange = useCallback((range) => {
    console.log("Time range changed to:", range);
    setFilterDays(range);
    setHasExternalData(false);
  }, []);

  // Handle table data updates from DocumentTable
  const handleTableDataUpdate = useCallback(
    (data, values, filtered) => {
      console.log("Table data update - All data:", data.length);
      console.log("Table data update - Filtered data:", filtered.length);
      console.log("Current column filters:", columnFilters);

      setColumnValues(values);
      setFilteredData(filtered);

      // Initialize visible columns if not set
      if (visibleColumns.length === 0 && Object.keys(values).length > 0) {
        const allColumns = Object.keys(values);
        const initialVisibleColumns = allColumns.filter(
          (col) => !defaultHiddenColumns.includes(col),
        );
        setVisibleColumns(initialVisibleColumns);
      }
    },
    [visibleColumns.length, columnFilters],
  );

  // Add this useEffect to populate columnValues when data loads
  useEffect(() => {
    if (filteredData.length > 0) {
      const values = {};
      const firstItem = filteredData[0];
      if (firstItem) {
        Object.keys(firstItem).forEach((key) => {
          values[key] = [
            ...new Set(filteredData.map((item) => item[key]).filter(Boolean)),
          ];
        });
      }
      setColumnValues(values);

      // Initialize visible columns
      if (visibleColumns.length === 0 && Object.keys(values).length > 0) {
        const allColumns = Object.keys(values);
        const initialVisibleColumns = allColumns.filter(
          (col) => !defaultHiddenColumns.includes(col),
        );
        setVisibleColumns(initialVisibleColumns);
      }
    }
  }, [filteredData, defaultHiddenColumns]);

  // Load recent uploads from localStorage on mount
  useEffect(() => {
    const storedUploads = JSON.parse(
      localStorage.getItem("recentUploads") || "[]",
    );
    // console.log("Stored uploads:", storedUploads);
    setRecentUploads(storedUploads);
  }, []);

  const handleShowHistory = () => {
    const storedUploads = JSON.parse(
      localStorage.getItem("recentUploads") || "[]",
    );
    // console.log("Stored uploads:", storedUploads);
    setRecentUploads(storedUploads);
    historyRef.current?.showModal();
  };

  const handleUploadSuccess = (newUploads) => {
    if (newUploads) {
      // console.log("New uploads:", newUploads);
      setRecentUploads(newUploads);
    }
    fetchData();
    setIsUploading(false);
    setUploadProgress(null);
  };

  // Populate global filter from location state
  useEffect(() => {
    // if (location?.state) {
    setIsShowData(true);
    // }
    if (location?.state?.userName) {
      const userNameData = location.state.userName;
      setGlobalFilter(
        typeof userNameData === "object"
          ? userNameData.userName || ""
          : userNameData,
      );
    } else if (location.state?.category ) {
      if (location.state.category === "Verfied Documents") {
        location.state.category = "verified";
      } else if (location.state.category === "Completed Documents") {
        location.state.category = "completed";
      } else if (location.state.category === "In Progress Documents") {
        location.state.category = "inProgress";
      } else if (location.state.category === "Assigned Documents") {
        location.state.category = "assigned";
      } else if (location.state.category === "Total Documents") {
        location.state.category = "";
      }
      setGlobalFilter(location.state.category);
    } else if (location.state?.verified) {
      setGlobalFilter(location.state.verified);
    } else if (location.state?.assigned) {
      setGlobalFilter(location.state.assigned);
    } else if (location.state?.inProgress) {
      setGlobalFilter(location.state.inProgress);
    } else if (location.state?.completed) {
      setGlobalFilter(location.state.completed);
    }
    // if (location.state?.category) {
    //
    // }
  }, [location.state]);

  useEffect(() => {
    fetchUserRights();
  }, []);

  // Handle incoming filters from DocumentView
  useEffect(() => {
    if (location.state?.fromView) {
      setHasExternalData(true);

      if (location.state.globalFilter) {
        setGlobalFilter(location.state.globalFilter);
      }
      if (location.state.filterDays) {
        setFilterDays(location.state.filterDays);
      }
      if (location.state.columnFilters) {
        setColumnFilters(location.state.columnFilters);
      }
      if (location.state.visibleColumns) {
        setVisibleColumns(location.state.visibleColumns);
      }
    }
  }, [location.state]);

  const handleBackToCards = () => {
    navigate("/document-view", {
      state: {
        filteredData: filteredData.length > 0 ? filteredData : undefined,
        globalFilter: globalFilter,
        filterDays: filterDays,
        category: category || globalFilter,
        columnFilters: columnFilters,
        visibleColumns: visibleColumns,
        fromList: true,
      },
    });
  };

  const fetchData = () => {
    if (isShowData) {
      fetchDataRef.current && fetchDataRef.current();
    }
  };

  const fetchUserRights = async () => {
    try {
      const result = await hasPermission("VIEW_ALL_DOCS");
      setUserRights(result ? "Allowed" : "Denied");
    } catch (error) {
      console.error("Permission check failed:", error);
      toast({
        variant: "destructive",
        title: "Permission Error",
        description: error.message || "Failed to check document permissions.",
      });
    } finally {
      setRightsChecked(true);
    }
  };

  // Define tour steps
  const dashboardSteps = [
    {
      selector: '[data-tour="restart-tour"]',
      content: "Click here anytime to restart the guided tour.",
    },
    {
      selector: '[data-tour="add-document"]',
      content: "Click this button to add a new document to the system.",
    },
  ];

  // Run tour on first load
  useEffect(() => {
    setSteps(dashboardSteps);

    const hasSeenTour = localStorage.getItem("dashboard_tour_seen");
    if (!hasSeenTour) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem("dashboard_tour_seen", "true");
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [setSteps, setIsOpen]);

  const startTour = () => {
    setCurrentStep(0);
    setIsOpen(true);
  };

  const handleOpenUpload = useCallback((doc) => {
    setSelectedDocument(doc);
    if (uploadModalRef.current) {
      uploadModalRef.current.showModal();
    }
  }, []);

  const handleClearAllFilters = useCallback(() => {
    setColumnFilters([]);
    setGlobalFilter("");
    setSelectedRows(new Set());
    setHasExternalData(false);
    setFilterDays("365");

    // Clear navigation state
    navigate(location.pathname, { replace: true, state: null });
    fetchData();
  }, [navigate, location.pathname]);

  return (
    <div className="grid grid-cols-1 gap-2 p-1">
      {!rightsChecked ? (
        <div className="flex justify-center items-start">
          <BarLoader color="#36d399" height={2} width="100%" />
        </div>
      ) : userRights !== "Allowed" ? (
        <AccessDenied />
      ) : (
        <>
          <DocumentListToolbar
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            columnValues={columnValues}
            onClearFilters={handleClearFilters}
            tableRef={tableRef}
            filteredData={filteredData}
            selectedRows={selectedRows}
            visibleColumns={visibleColumns}
            setVisibleColumns={setVisibleColumns}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            badgeTitle="Document List"
            onViewAsCards={handleViewAsCards}
            locationState={location.state}
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
            handleTimeRangeChange={handleTimeRangeChange}
            locationState={location.state}
            handleShowHistory={handleShowHistory}
            handleFormRef={formModalRef}
          />

          <div className="flex flex-col lg:flex-row justify-between  lg:items-center items-start gap-2">
            <div className="flex items-center gap-4">
              {isUploading && (
                <div className="flex items-center gap-2 w-36">
                  <Progress
                    value={uploadProgress || 0}
                    className="w-full h-2"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    {uploadProgress || 0}%
                  </span>
                </div>
              )}
            </div>
          </div>

          <HistoryDialog
            historyRef={historyRef}
            recentUploads={recentUploads}
            setRecentUploads={setRecentUploads}
          />

          <DocumentTable
            fetchDataRef={fetchDataRef}
            onOpenUpload={handleOpenUpload}
            filterDays={filterDays}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            columnValues={columnValues}
            visibleColumns={visibleColumns}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            onTableDataUpdate={handleTableDataUpdate}
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
            tableRef={tableRef}
            startDatedDate={startDate}
            endDatedDate={endDate}
            isShowData={isShowData}
            setIsShowData={setIsShowData}
          />

          <DocumentFormModal
            formModalRef={formModalRef}
            onUploadSuccess={fetchData}
            setResponseRefNo={setResponseRefNo}
            setResponseRefNoTrue={setResponseRefNoTrue}
          />

          <DocumentUploadModal
            uploadModalRef={uploadModalRef}
            selectedDocument={selectedDocument}
            onUploadSuccess={() => {
              fetchData();
              setIsUploading(false);
              setUploadProgress(null);
            }}
            onUploadProgress={(progress) => {
              setUploadProgress(progress);
              if (progress !== null) setIsUploading(true);
              else setIsUploading(false);
            }}
          />
        </>
      )}

      {/* Tour Trigger Button */}
      {/* <button
        onClick={startTour}
        className="fixed bottom-34 right-4 z-[9999] p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all"
        data-tour="restart-tour"
      >
        <p className="text-sm">Start Tour</p>
      </button> */}
    </div>
  );
};

export default DocumentListPage;

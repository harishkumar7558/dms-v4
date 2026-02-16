import GlobalSearchInput from "@/components/GlobalSearchInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { callSoapService } from "@/api/callSoapService";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  DivideSquareIcon,
  FileSearch,
  FileText,
  Filter,
  FolderOpen,
  Sparkles,
  Tag,
  User,
  X,
  XCircle,
} from "lucide-react";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

import TaskForm from "../components/TaskForm";
import { useAuth } from "../contexts/AuthContext";
import {
  convertServiceDate,
  convertServiceDate1,
  formatDateTime,
} from "../utils/dateUtils";
import { useToast } from "@/hooks/use-toast";
import AccessDenied from "@/components/AccessDenied";
import { Badge } from "@/components/ui/badge";
import GlobalDateFilter from "@/components/GlobalDateFilter";
import TimeRangeSelector from "@/components/TimeRangeSelector";
import DocumentFormModal from "@/components/dialog/DocumentFormModal";
import OverAllChatBotUI from "@/components/OverAllChatBotUI";
import TimeRangeSelector2 from "@/components/TimeRangeSelector2";

// Custom hook for debounced search with transition
const useDebounceWithTransition = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const handler = setTimeout(() => {
      startTransition(() => {
        setDebouncedValue(value);
      });
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return [debouncedValue, isPending];
};

// Optimized skeleton loader
const DocumentSkeleton = memo(() => (
  <Card className="col-span-1 bg-white shadow-lg rounded-xl overflow-hidden">
    <CardContent className="p-6">
      <div className="animate-pulse">
        <div className="flex items-start gap-4 mb-6">
          <div className="bg-gray-200 p-3 rounded-full w-12 h-12 shrink-0"></div>
          <div className="flex-1 min-w-0">
            <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          </div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="flex gap-3">
            <div className="flex-1 h-10 bg-gray-200 rounded-lg"></div>
            <div className="flex-1 h-10 bg-gray-200 rounded-lg"></div>
            <div className="w-20 h-10 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
));

DocumentSkeleton.displayName = "DocumentSkeleton";

// Heavily optimized DocumentCard with minimal re-renders
const DocumentCard = memo(
  ({
    doc,
    assignedUser,
    verifyEnabled,
    onVerify,
    onView,
    onEmployeeSelect,
    users,
    usersLoading,
    userViewRights,
  }) => {
    const handleEmployeeChange = useCallback(
      (value) => {
        onEmployeeSelect(doc.REF_SEQ_NO, value);
      },
      [doc.REF_SEQ_NO, onEmployeeSelect],
    );

    const handleVerifyClick = useCallback(() => {
      onVerify(doc);
    }, [doc, onVerify]);

    const handleViewClick = useCallback(() => {
      onView(doc);
    }, [doc, onView]);

    const isAssigned = Boolean(assignedUser);
    const isVerified = Boolean(doc.VERIFIED_BY);
    const canVerify = verifyEnabled && !isVerified;

    return (
      <Card className="col-span-1 bg-white/80 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 h-57 px-4 pt-4 pb-7 overflow-hidden group hover:border-indigo-400 dark:hover:border-indigo-500 hover:-translate-y-1 backdrop-blur-md">
        <CardContent className="p-0 flex flex-col gap-3 flex-1">
          <div className="relative flex items-start gap-3 pb-3">
            {/* Gradient bottom border */}
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500  to-indigo-500 rounded-full"></div>

            {/* Icon */}
            <div className="bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/40 dark:to-indigo-800/60 p-2 rounded-xl shadow-sm group-hover:shadow-md transition-transform duration-300 group-hover:scale-110">
              <FileSearch className="w-5 h-5 text-indigo-600 dark:text-indigo-300" />
            </div>

            {/* Content */}
            <div className="flex justify-between items-start w-full min-w-0">
              <div className="flex-1 truncate">
                <h2
                  className="font-semibold text-xs text-gray-900 dark:text-gray-100 leading-tight mb-1 truncate"
                  title={doc.DOCUMENT_DESCRIPTION}
                >
                  {doc.DOCUMENT_DESCRIPTION}
                </h2>
                <div className="flex items-center gap-2 text-[10px] text-gray-600 dark:text-gray-400 truncate">
                  <span className="truncate">{doc.DOCUMENT_NO}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-xs">
                <div className="flex items-end  justify-end">
                  <Badge className="text-[10px] text-blue-700 bg-blue-100 px-2  py-0.5 border-0 font-medium rounded-full">
                    {doc.REF_SEQ_NO}
                  </Badge>
                </div>

                <Badge className="text-[10px] font-medium px-2 py-1 bg-pink-100 text-pink-700 dark:bg-pink-900/60 dark:text-pink-200 border-0 shadow-sm rounded-full flex items-center gap-1">
                  <Calendar className="w-1 h-1" />
                  {doc.EXPIRY_DATE ? doc.EXPIRY_DATE : "No Expiry"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center text-xs text-gray-700 dark:text-gray-300 min-w-0">
            Category:
            <Badge className="ml-2 text-xs px-2.5 py-0.5 bg-gray-100 text-gray-500 dark:bg-gray-900/60 dark:text-gray-200 border-0 font-medium rounded-full truncate">
              {/* {doc.DOC_RELATED_CATEGORY || "N/A"} */}
              <span
                className="inline-block max-w-[120px] md:max-w-[140px] lg:max-w-[160px] xl:max-w-full truncate"
                title={doc.DOC_RELATED_CATEGORY}
              >
                {doc.DOC_RELATED_CATEGORY || "N/A"}
              </span>
            </Badge>
          </div>

          <div className="flex items-center w-full justify-between gap-2 text-xs min-w-0">
            <div className="flex items-center gap-1.5 truncate">
              Reference:
              <Badge className="ml-2 text-xs px-2.5 py-0.5 bg-gray-100 text-gray-500 dark:bg-gray-900/60 dark:text-gray-200 border-0 font-medium rounded-full truncate">
                {/* {doc.DOC_REF_VALUE || "No Reference"} */}
                <span
                  className="inline-block max-w-[120px] md:max-w-[140px] lg:max-w-[160px] xl:max-w-full truncate"
                  title={doc.DOC_REF_VALUE}
                >
                  {doc.DOC_REF_VALUE || "No Reference"}
                </span>
              </Badge>
            </div>

            <div className="flex items-center gap-1.5 truncate">
              <span className="whitespace-nowrap"> Tags: </span>
              <Badge className="ml-2 text-xs px-2.5 py-0.5 bg-gray-100 text-gray-500 dark:bg-gray-900/60 dark:text-gray-200 border-0 font-medium rounded-full truncate">
                {/* {doc.DOC_TAGS || "No Tags"} */}
                <span
                  className="inline-block max-w-[80px] md:max-w-[100px] lg:max-w-[120px] xl:max-w-full truncate"
                  title={doc.DOC_TAGS}
                >
                  {doc.DOC_TAGS || "No Tags"}
                </span>
              </Badge>
            </div>
          </div>

          <div className="flex justify-between items-center min-w-0">
            <div className="flex items-center gap-1.5 text-xs truncate">
              Uploaded:
              <Badge className="ml-1 text-xs font-medium px-2.5 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-900/60 dark:text-gray-200 border-0 shadow-sm rounded-md truncate">
                {doc.USER_NAME || "No Reference"}
              </Badge>
            </div>
            {/* <div className="flex items-center">
             <p className="text-xs text-gray-600 dark:text-gray-300">Uploaded</p>
             <Badge className="flex items-center px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm gap-1.5">
              <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
               {doc.USER_NAME}
              </span>
            </Badge>
            </div> */}

            <span className="text-xs text-gray-600 dark:text-gray-300 dark:bg-gray-700/60 bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5" />
              {doc.NO_OF_DOCUMENTS} File(s)
            </span>
          </div>

          <div className="flex items-center truncate justify-between gap-2 min-w-0">
            {isVerified ? (
              <span
                className={`inline-flex items-center text-xs font-medium px-3 py-1.5 rounded-full shadow-sm truncate ${
                  doc.DOCUMENT_STATUS === "Rejected"
                    ? "text-red-700 bg-red-100 dark:bg-red-900/40 dark:text-red-200"
                    : "text-green-700 bg-green-100 dark:bg-green-900/40 dark:text-green-200"
                }`}
              >
                {doc.DOCUMENT_STATUS === "Rejected" ? (
                  <XCircle className="w-3.5 h-3.5 mr-1.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                )}
                {doc.DOCUMENT_STATUS === "Rejected"
                  ? "Rejected by"
                  : "Verified by"}{" "}
                {doc.VERIFIED_BY}
              </span>
            ) : (
              <Badge className="inline-flex truncate items-center py-1.5 text-xs font-medium text-red-700 bg-red-100 dark:bg-red-900/40 dark:text-red-200 border-0 rounded-full shadow-sm">
                <Clock className="w-2.5 h-2.5 mr-1.5" />
                <span
                  className="inline-block max-w-[120px] md:max-w-[150px] lg:max-w-[180px] truncate"
                  title="Not Verified"
                >
                  Not Verified
                </span>
              </Badge>
            )}
            <Badge
              variant="outline"
              onClick={handleViewClick}
              className="h-7 px-2 text-xs text-indigo-700 bg-white hover:bg-indigo-100 hover:text-indigo-800 border border-indigo-200 shadow-sm hover:shadow-lg transition-all rounded-full dark:bg-gray-800 dark:text-indigo-400 dark:border-indigo-700 dark:hover:bg-gray-700 dark:hover:text-indigo-300 cursor-pointer flex items-center gap-1.5 group/btn"
            >
              View Details
              <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  },
);

DocumentCard.displayName = "DocumentCard";

export const DocumentViewPage = () => {
  const [allDocs, setAllDocs] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [users, setUsers] = useState([]);
  const [assignments, setAssignments] = useState(new Map());
  const [dateFilter, setDateFilter] = useState({ from: null, to: null });
  // const [selectedFilter, setSelectedFilter] = useState("All");
  // Date
  const [filterDays, setFilterDays] = useState("365");

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [globalFilter, setGlobalFilter] = useState("");
  const [error, setError] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [docFormMode, setDocFormMode] = useState("view");
  const [userViewRights, setUserViewRights] = useState("");
  const [userRights, setUserRights] = useState("");
  const [rightsChecked, setRightsChecked] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);
  const [columnFilters, setColumnFilters] = useState([]);
  const [openChat, setOpenChat] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // Date filtering
  const BATCH_SIZE = 9;

  const modalRefTask = useRef(null);
  const formModalRef = useRef(null);
  const { userData } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const urlCategory = location.state?.categoryName || "";

  // Add state to track if we have external filters
  const [hasExternalFilters, setHasExternalFilters] = useState(false);
  const { state } = location;

  const selectedCategory = state?.category;

  const fromDashboard = selectedCategory;

  console.log("from dashboard ", fromDashboard);

  // Check for incoming filters from navigation
  useEffect(() => {
    if (location.state?.columnFilters) {
      setColumnFilters(location.state.columnFilters);
    }
    // if (location.state?.categoryName) {
    //   // localStorage.setItem("openPopupChat", true);
    //   setOpenChat(true);

    //   // localStorage.setItem(
    //   //   "chatDataContext",
    //   //   JSON.stringify({
    //   //     category: location.state?.categoryName,
    //   //     newconvo: true,
    //   //     message:
    //   //       "How can I help you about " +
    //   //       location.state?.categoryName +
    //   //       " data?",
    //   //   }),
    //   // );
    // }
  }, [location.state]);

  // Check if we have external filter data when component mounts
  useEffect(() => {
    const hasFilters =
      location.state?.filteredData ||
      location.state?.globalFilter ||
      location.state?.columnFilters ||
      location.state?.fromList;
    setHasExternalFilters(!!hasFilters);
  }, [location.state]);

  // Function to navigate back to list with current filters
  const handleBackToList = () => {
    navigate("/document-list", {
      state: {
        filteredData: filteredByCategory, // Current filtered data
        globalFilter: globalFilter,
        filterDays: filterDays,
        category: urlCategory || location.state?.category,
        columnFilters: location.state?.columnFilters || [],
        visibleColumns: location.state?.visibleColumns || [],
        fromView: true, // Flag to indicate coming from view
      },
    });
  };

  // Function to clear all external filters and show normal view
  const handleClearExternalFilters = () => {
    // Clear all external filter states
    setGlobalFilter("");
    setFilterDays("365");
    setColumnFilters([]);
    setHasExternalFilters(false);

    setVisibleCount(BATCH_SIZE);

    // Navigate to clean view without any external filter state
    navigate("/document-view", { replace: true, state: null });
    setHasExternalFilters(false);

    // Refresh data to show all documents
    fetchDocuments();
  };

  useEffect(() => {
    if (urlCategory) {
      setGlobalFilter(urlCategory);
    }
  }, [urlCategory]);

  useEffect(() => {
    if (location.state?.category) {
      setGlobalFilter(
        location.state.category === "Unknown" ? "" : location.state.category,
      );
    }
  }, [location.state?.category]);

  const [debouncedFilter, isSearchPending] = useDebounceWithTransition(
    globalFilter,
    300,
  );

  const initialTaskData = useMemo(
    () => ({
      UserName: userData.userName,
      Subject: "",
      Details: "",
      RelatedTo: "",
      AssignedUser: "",
      CreatorReminderOn: formatDateTime(new Date(Date.now() + 2 * 86400000)),
      StartDate: formatDateTime(new Date()),
      CompDate: formatDateTime(new Date(Date.now() + 86400000)),
      RemindTheUserOn: formatDateTime(new Date()),
      RefTaskID: -1,
      DMSSeqNo: 0,
      verifiedBy: userData.userName,
    }),
    [userData.userName],
  );

  const [taskData, setTaskData] = useState(initialTaskData);

  // const getDocMasterListPayload = useMemo(
  //   () => ({
  //     WhereCondition:
  //       userData.isAdmin ||
  //       userViewRights === "Allowed" ||
  //       categoryList.length > 0
  //         ? ""
  //         : ` AND (USER_NAME = '${userData.userName}' OR ASSIGNED_USER = '${userData.userName}')`,
  //     Orderby: "REF_SEQ_NO DESC",
  //     IncludeEmpImage: false,
  //   }),
  //   [userViewRights, userData.isAdmin, userData.userName],
  // );

  const getDocMasterListPayload = useMemo(() => {
    let whereCondition = "";

    // 🔐 Permission-based condition
    if (
      !(
        userData.isAdmin ||
        userViewRights === "Allowed" ||
        categoryList.length > 0
      )
    ) {
      whereCondition += ` AND (USER_NAME = '${userData.userName}' OR ASSIGNED_USER = '${userData.userName}')`;
    }

    // 📅 Date range filter for EXPIRY_DATE
    // if (startDate && endDate) {
    //   whereCondition += ` AND EXPIRY_DATE BETWEEN '${startDate}' AND '${endDate}'`;
    // } else if (startDate) {
    //   whereCondition += ` AND EXPIRY_DATE >= '${startDate}'`;
    // } else if (endDate) {
    //   whereCondition += ` AND EXPIRY_DATE <= '${endDate}'`;
    // }

    return {
      WhereCondition: whereCondition,
      Orderby: "REF_SEQ_NO DESC",
      IncludeEmpImage: false,
    };
  }, [
    userData.isAdmin,
    userData.userName,
    userViewRights,
    categoryList.length,
    startDate && endDate,
  ]);

  const filteredDocs = useMemo(() => {
    if (!allDocs.length) return [];

    let filtered = allDocs;

    if (columnFilters && columnFilters.length > 0) {
      columnFilters.forEach((filter) => {
        if (filter.value && filter.value.length > 0) {
          filtered = filtered.filter((doc) => {
            const cellValue = doc[filter.id];
            if (cellValue == null) return false;

            // Check if ANY of the filter values match the cell value
            return filter.value.some(
              (filterVal) =>
                String(cellValue).toLowerCase().trim() ===
                String(filterVal).toLowerCase().trim(),
            );
          });
        }
      });
    }

    if (debouncedFilter.trim()) {
      const searchTerm = debouncedFilter.toLowerCase().trim();
      filtered = filtered.filter((doc) => {
        if (doc.REF_SEQ_NO?.toString().includes(searchTerm)) return true;
        if (doc.DOCUMENT_DESCRIPTION?.toLowerCase().includes(searchTerm))
          return true;
        if (doc.DOCUMENT_NO?.toLowerCase().includes(searchTerm)) return true;
        if (doc.USER_NAME?.toLowerCase().includes(searchTerm)) return true;
        if (doc.DOC_RELATED_CATEGORY?.toLowerCase().includes(searchTerm))
          return true;
        if (doc.DOC_RELATED_TO?.toLowerCase().includes(searchTerm)) return true;
        return false;
      });
    }

    // if (filterDays && filterDays !== "365") {
    //   // "365" means "All" in your component
    //   const days = parseInt(filterDays);
    //   const cutoffDate = new Date();
    //   cutoffDate.setDate(cutoffDate.getDate() - days);
    //   // Set cutoff to start of day (00:00:00)
    //   cutoffDate.setHours(0, 0, 0, 0);

    //   // Set today to end of day (23:59:59.999)
    //   const endOfToday = new Date();
    //   endOfToday.setHours(23, 59, 59, 999);

    //   filtered = filtered.filter((doc) => {
    //     // Use the EXPIRY_DATE field for filtering
    //     const expiryDateStr = doc.EXPIRY_DATE;
    //     if (!expiryDateStr) return false;

    //     // Convert the service date format to a proper Date object
    //     const expiryDate = new Date(expiryDateStr);

    //     // Check if the expiry date is within the selected days range
    //     return expiryDate >= cutoffDate && expiryDate <= endOfToday;
    //   });
    // }
    if (startDate || endDate) {
      const beforeCount = filtered.length;

      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start) start.setHours(0, 0, 0, 0);
      if (end) end.setHours(23, 59, 59, 999);

      const parseEntDate = (dateStr) => {
        if (!dateStr) return null;

        try {
          // Example: 06-Feb-2026 17:30:34
          const [datePart] = dateStr.split(" "); // "06-Feb-2026"
          const [day, monthStr, year] = datePart.split("-");

          const monthMap = {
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

          const month = monthMap[monthStr];
          if (month === undefined) return null;

          return new Date(Number(year), month, Number(day));
        } catch (err) {
          console.error("ENT_DATE parse failed:", dateStr);
          return null;
        }
      };

      filtered = filtered.filter((doc) => {
        const entDate = parseEntDate(doc.ENT_DATE);

        // If date missing or invalid → keep record
        if (!entDate) return true;

        entDate.setHours(0, 0, 0, 0);

        const afterStart = start ? entDate >= start : true;
        const beforeEnd = end ? entDate <= end : true;

        return afterStart && beforeEnd;
      });

      console.log(
        `📅 ENT_DATE filter reduced from ${beforeCount} to ${filtered.length}`,
      );
    }

    return filtered;
  }, [allDocs, debouncedFilter, filterDays, startDate, endDate]);

  const filteredByCategory = useMemo(() => {
    if (!urlCategory) {
      if (userData.isAdmin) {
        return filteredDocs;
      }
      if (categoryList.length > 0) {
        const allowed = new Set(categoryList.map((cat) => cat.CATEGORY_NAME));
        return filteredDocs.filter((doc) =>
          allowed.has(doc.DOC_RELATED_CATEGORY),
        );
      }
      return filteredDocs;
    }

    const lowerUrlCategory = urlCategory.toLowerCase();
    if (userData.isAdmin) {
      return filteredDocs.filter((doc) =>
        doc.DOC_RELATED_CATEGORY?.toLowerCase().includes(lowerUrlCategory),
      );
    }
    if (categoryList.length > 0) {
      const allowed = new Set(categoryList.map((cat) => cat.CATEGORY_NAME));
      return filteredDocs.filter(
        (doc) =>
          allowed.has(doc.DOC_RELATED_CATEGORY) &&
          doc.DOC_RELATED_CATEGORY?.toLowerCase().includes(lowerUrlCategory),
      );
    }
    return filteredDocs.filter((doc) =>
      doc.DOC_RELATED_CATEGORY?.toLowerCase().includes(lowerUrlCategory),
    );
  }, [userData.isAdmin, filteredDocs, categoryList, urlCategory]);

  // Hide No Expiry Date cards if navigated from Dashboard or any external page
  const finalFilteredDocs = useMemo(() => {
    if (fromDashboard || selectedCategory) {
      console.log("🔍 Filtering out No Expiry Date cards");
      return filteredByCategory.filter(
        (doc) =>
          doc.expiryDate &&
          doc.expiryDate !== "No Expiry" &&
          doc.expiryDate !== "No Expiry Date",
      );
    }
    return filteredByCategory;
  }, [filteredByCategory, fromDashboard, selectedCategory]);

  // Auto show all when navigated from external (e.g., Dashboard or Chart)
  useEffect(() => {
    if (location.state?.fromDashboard || location.state?.category) {
      setVisibleCount(filteredByCategory.length);
    }
  }, [
    location.state?.fromDashboard,
    location.state?.category,
    filteredByCategory.length,
  ]);

  const visibleDocs = useMemo(() => {
    return filteredByCategory.slice(0, visibleCount);
    // }, [filteredByCategory, visibleCount]);
  }, [finalFilteredDocs, visibleCount]);

  const processInitialAssignments = useCallback((docs) => {
    const assignmentMap = new Map();
    docs.forEach((doc) => {
      if (doc.ASSIGNED_USER) {
        assignmentMap.set(doc.REF_SEQ_NO, {
          user: doc.ASSIGNED_USER,
          canVerify: true,
        });
      }
    });
    return assignmentMap;
  }, []);

  const fetchCategoryList = useCallback(async () => {
    try {
      const payload = {
        UserName: userData.userName,
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_Get_Allowed_DocCategories",
        payload,
      );
      setCategoryList(response || []);
    } catch (err) {
      toast({
        title: "Failed to load categories.",
        description: err.message || "Error",
        variant: "destructive",
      });
    }
  }, [userData, toast]);

  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDocMaster_List",
        getDocMasterListPayload,
      );

      if (!Array.isArray(response) || !response.length) {
        setError("No documents available.");
        setAllDocs([]);
        return;
      }

      const assignmentMap = processInitialAssignments(response);
      setAllDocs(response);
      setAssignments(assignmentMap);
    } catch (err) {
      console.error("Error fetching documents:", err);
      setError(err.message || "Error fetching documents.");
      setAllDocs([]);
    } finally {
      setIsLoading(false);
    }
  }, [getDocMasterListPayload, userData.clientURL, processInitialAssignments]);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoadingUsers(true);
      const payload = {
        UserName: userData.userName,
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_Get_All_ActiveUsers",
        payload,
      );
      setUsers(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error("Error fetching users:", err);
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }, [userData.clientURL, userData.userName]);

  const fetchUserViewRights = useCallback(async () => {
    try {
      const userType = userData.isAdmin ? "ADMINISTRATOR" : "USER";
      const payload = {
        UserName: userData.userName,
        FormName: "DMS-DOCUMENTLISTVIEWALL",
        FormDescription: "View Rights For All Documents",
        UserType: userType,
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_CheckRights_ForTheUser",
        payload,
      );
      setUserViewRights(response);
    } catch (error) {
      console.error("Failed to fetch user rights:", error);
      toast({
        variant: "destructive",
        title: error,
      });
    }
  }, [userData.clientURL, userData.isAdmin, userData.userName]);

  const fetchUserRights = useCallback(async () => {
    try {
      const userType = userData.isAdmin ? "ADMINISTRATOR" : "USER";
      const payload = {
        UserName: userData.userName,
        FormName: "DMS-DOCUMENTVIEW",
        FormDescription: "Document View",
        UserType: userType,
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_CheckRights_ForTheUser",
        payload,
      );
      setUserRights(response);
    } catch (error) {
      console.error("Failed to fetch user rights:", error);
      toast({
        variant: "destructive",
        title: error,
      });
    } finally {
      setRightsChecked(true);
    }
  }, [userData.clientURL, userData.isAdmin, userData.userName]);

  const loadMoreDocs = useCallback(() => {
    setVisibleCount((prev) =>
      Math.min(prev + BATCH_SIZE, filteredByCategory.length),
    );
  }, [filteredByCategory.length]);

  const handleDateFilterChange = useCallback((newDateFilter, filterName) => {
    setDateFilter(newDateFilter);
    setSelectedFilter(filterName);
  }, []);

  const handleVerifySuccess = useCallback((refSeqNo, verifierName) => {
    setAllDocs((prevDocs) =>
      prevDocs.map((doc) =>
        doc.REF_SEQ_NO === refSeqNo
          ? { ...doc, VERIFIED_BY: verifierName }
          : doc,
      ),
    );
    formModalRef.current?.close();
    modalRefTask.current?.showModal();
  }, []);

  const handleVerify = useCallback((doc) => {
    setSelectedDocument(doc);
    setDocFormMode("verify");
    formModalRef.current?.showModal();
  }, []);

  const handleView = useCallback(
    (doc) => {
      const hasAccess = String(userViewRights).toLowerCase() === "allowed";
      if (!hasAccess && categoryList.length === 0) {
        toast({
          variant: "destructive",
          title: "Permission Denied",
          description: "You don't have permission to view documents.",
        });
        return;
      }
      setSelectedDocument(doc);
      setDocFormMode("view");
      formModalRef.current?.showModal();
    },
    [userViewRights, categoryList, toast],
  );

  const categoryCache = useRef(new Map());
  const fetchCategories = useCallback(
    async (userName) => {
      if (categoryCache.current.has(userName)) {
        return categoryCache.current.get(userName);
      }
      try {
        const payload = { UserName: userName };
        const response = await callSoapService(
          userData.clientURL,
          "DMS_Get_Allowed_DocCategories",
          payload,
        );
        const categories = Array.isArray(response)
          ? response.map((category) => category.CATEGORY_NAME)
          : [];
        categoryCache.current.set(userName, categories);
        return categories;
      } catch (error) {
        console.error("Error fetching categories:", error);
        return [];
      }
    },
    [userData.clientURL],
  );

  const handleEmployeeSelect = useCallback(
    async (refSeqNo, selectedUserName) => {
      const isConfirm = window.confirm(
        "Are you sure you want to assign? This action cannot be undone.",
      );
      if (!isConfirm) return;

      const doc = allDocs.find((d) => d.REF_SEQ_NO === refSeqNo);
      if (!doc) return;

      try {
        setIsProcessing(true);
        const categories = await fetchCategories(selectedUserName);
        const hasAccess = categories.includes(doc.DOC_RELATED_CATEGORY);
        if (!hasAccess) {
          alert("Selected user does not have access to this category.");
          return;
        }

        setTaskData((prev) => ({
          ...prev,
          taskName: doc.DOCUMENT_DESCRIPTION,
          relatedTo: doc.DOC_RELATED_TO,
          refSeqNo: doc.REF_SEQ_NO,
          dmsSeqNo: doc.REF_SEQ_NO,
          verifiedBy: doc.VERIFIED_BY,
          assignedTo: selectedUserName,
        }));

        const payload = {
          USER_NAME: userData.userName,
          ASSIGNED_TO: selectedUserName,
          REF_SEQ_NO: doc.REF_SEQ_NO,
        };

        const response = await callSoapService(
          userData.clientURL,
          "DMS_Update_AssignedTo",
          payload,
        );

        setAssignments((prev) =>
          new Map(prev).set(refSeqNo, {
            user: selectedUserName,
            canVerify: true,
          }),
        );
      } catch (error) {
        console.error("Error assigning document:", error);
        alert("Failed to assign document. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    },
    [allDocs, fetchCategories, userData.userName, userData.clientURL],
  );

  const handleTaskChange = useCallback((e) => {
    const { name, value } = e.target;
    setTaskData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleTaskCreated = useCallback((newTask) => {
    setTaskData((prev) => ({ ...prev, newTask }));
  }, []);

  useEffect(() => {
    fetchCategoryList();
    fetchDocuments();
    fetchUsers();
    fetchUserRights();
    fetchUserViewRights();
  }, [
    fetchDocuments,
    fetchCategoryList,
    fetchUsers,
    fetchUserViewRights,
    fetchUserRights,
  ]);

  if (isLoading || !rightsChecked) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="relative mb-6">
          <GlobalSearchInput
            value=""
            onChange={() => {}}
            disabled
            className="w-full max-w-lg mx-auto rounded-lg border-gray-200 focus:ring-indigo-500"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <DocumentSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (String(userRights).toLowerCase() !== "allowed") {
    return <AccessDenied />;
  }

  const hasMore = visibleCount < filteredByCategory.length;
  const showingCount = Math.min(visibleDocs.length, visibleCount);

  return (
    <div className="container mx-auto px-2 py-2 bg-transparent min-h-screen">
      <div className="grid grid-cols-1 gap-4">
        {!location.state?.category && !hasExternalFilters ? (
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative max-w-full w-full sm:max-w-md">
              <GlobalSearchInput
                value={globalFilter}
                onChange={setGlobalFilter}
                disabled={isSearchPending}
                className="w-full rounded-lg border-gray-200 focus:ring-indigo-500 shadow-sm"
              />
            </div>
            {/* <GlobalDateFilter
              selectedFilter={selectedFilter}
              onDateFilterChange={handleDateFilterChange}
              dateFilter={dateFilter}
            /> */}
            <div className="flex gap-2">
              {/* {urlCategory && (
                 <Button
                variant="outline"
                onClick={() =>
                  navigate("/document-Analysis", {  
                    state: {
                      filteredData: globalFilter,
                    },
                  })
                }
                className="flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                Document Analysis
                {}
              </Button>
              )} */}
              {urlCategory && (
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate("/document-Analysis", {
                      state: {
                        filteredData: globalFilter,
                      },
                    })
                  }
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Document Analysis
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() =>
                  navigate("/document-list", {
                    state: {
                      filteredData: filteredByCategory,
                      globalFilter: globalFilter,
                      filterDays: filterDays,
                      category: urlCategory || location.state?.category,
                    },
                  })
                }
                className="flex items-center h-8 gap-2"
              >
                <FileText className="h-4 w-4" />
                {location.state?.fromList ? "Back to List" : "View as List"}
              </Button>
              <TimeRangeSelector2
                onFilterChange={setFilterDays}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <GlobalSearchInput
              value={globalFilter}
              onChange={setGlobalFilter}
              disabled={isSearchPending}
              className="w-full rounded-lg border-gray-200 focus:ring-indigo-500 shadow-sm"
            />

            {fromDashboard && (
              <Button
                variant="outline"
                onClick={() =>
                  navigate("/document-Analysis", {
                    state: {
                      filteredData: globalFilter,
                    },
                  })
                }
                className="flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                Document Analysis
              </Button>
            )}

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleBackToList}
                className="flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                {location.state?.fromList ? "Back to List" : "View as List"}
              </Button>
              <TimeRangeSelector2
                onFilterChange={setFilterDays}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />

              {/* Clear Filter Button - Only show when we have external filters */}
              {hasExternalFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearExternalFilters}
                  className="flex items-center gap-1 "
                >
                  <Filter className="h-3 w-3" />
                  Clear Filters
                </Button>
              )}

              <Button
                variant="outline"
                className="flex items-center gap-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50 transition-colors duration-200"
                onClick={() => navigate(`/`)}
              >
                <ChevronLeft className="w-4 h-4" /> Back To Dashboard
              </Button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-4">
          {(isSearchPending || isProcessing) && (
            <div className="flex items-center gap-4">
              {isSearchPending && (
                <div className="flex items-center space-x-2 text-xs text-indigo-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                  <span>Searching...</span>
                </div>
              )}
              {isProcessing && (
                <div className="flex items-center space-x-2 text-xs text-amber-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600"></div>
                  <span>Processing...</span>
                </div>
              )}
            </div>
          )}
        </div>
        {error ? (
          <div className="text-center py-12 space-y-4 bg-white rounded-lg shadow-sm">
            <p className="text-red-500 font-medium">{error}</p>
            <Button
              onClick={fetchDocuments}
              variant="outline"
              className="text-indigo-600 border-indigo-200 hover:bg-indigo-50"
            >
              Retry
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleDocs.length > 0 ? (
                visibleDocs.map((doc) => {
                  const assignment = assignments.get(doc.REF_SEQ_NO);
                  return (
                    <DocumentCard
                      key={doc.REF_SEQ_NO}
                      doc={doc}
                      assignedUser={assignment?.user}
                      verifyEnabled={assignment?.canVerify}
                      onVerify={handleVerify}
                      onView={handleView}
                      onEmployeeSelect={handleEmployeeSelect}
                      users={users}
                      usersLoading={isLoadingUsers}
                      userViewRights={userViewRights}
                    />
                  );
                })
              ) : debouncedFilter ? (
                <div className="col-span-full text-center text-xs py-12 bg-white rounded-lg shadow-sm">
                  <p className="text-gray-500">
                    No documents match your search: "{debouncedFilter}"
                  </p>
                  <Button
                    onClick={() => setGlobalFilter("")}
                    variant="ghost"
                    className="mt-2 text-indigo-600 hover:bg-indigo-50"
                  >
                    Clear search
                  </Button>
                </div>
              ) : (
                <div className="col-span-full text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                  <p className="text-gray-400 text-xs">
                    No documents available.
                  </p>
                  <Button
                    onClick={fetchDocuments}
                    variant="outline"
                    className="mt-2 text-xs text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                  >
                    Refresh
                  </Button>
                </div>
              )}
            </div>
            {hasMore && !debouncedFilter && (
              <div className="text-center py-6">
                <Button
                  onClick={loadMoreDocs}
                  variant="outline"
                  className="text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                >
                  Load More ({filteredByCategory.length - visibleCount}{" "}
                  remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      <TaskForm
        modalRefTask={modalRefTask}
        users={users}
        taskData={taskData}
        onTaskChange={handleTaskChange}
        onTaskCreated={handleTaskCreated}
      />
      <DocumentFormModal
        formModalRef={formModalRef}
        selectedDocument={selectedDocument}
        docMode={docFormMode}
        onSuccess={handleVerifySuccess}
      />
      <div className="fixed bottom-20 right-4 z-[99999999]">
        <button
          onClick={() => setOpenChat(true)}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full 
        bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-600 
        text-white shadow-2xl transition-all duration-300 
        hover:scale-110 hover:shadow-purple-500/40"
        >
          {/* Glow Layers */}
          <span className="absolute inset-0 rounded-full bg-purple-500/40 blur-xl animate-pulse"></span>
          <span className="absolute inset-0 rounded-full bg-indigo-400/30 blur-2xl animate-ping"></span>

          <div className="relative z-10 h-5 w-5 ">
            <Sparkles className="relative z-10 h-5 w-5 " />
          </div>

          {/* Notification Dot */}
          <span
            className="absolute -top-0 -right-1 flex h-4 w-4 items-center justify-center 
          rounded-full bg-red-500 text-xs font-bold text-white shadow-md animate-pulse"
          >
            2
          </span>
        </button>
      </div>

      {openChat && (
        <OverAllChatBotUI
          isOpen={openChat}
          onClose={() => setOpenChat(false)}
          category={location.state?.categoryName}
          messages={
            "How can I help you about " +
            location.state?.categoryName +
            " data?"
          }
        />
      )}
    </div>
  );
};

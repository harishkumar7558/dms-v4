import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FilePen,
  SquarePenIcon,
  Trash2,
  Upload,
  Calendar,
  User,
  CalendarDays,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PacmanLoader } from "react-spinners";
import { useAuth } from "../contexts/AuthContext";
import DocumentFormModal from "./dialog/DocumentFormModal";
import DocumentUploadModal from "./dialog/DocumentUploadModal";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { usePermissions } from "@/hooks/usePermissions";
import { callSoapService } from "../api/callSoapService";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { convertServiceDate1, removeTimeFromDate } from "@/utils/dateUtils";
import DocumentFormModalView from "./dialog/DocumentFormModelView";
import { useToast } from "@/hooks/use-toast";
import ExcelFilter from "./ExcelFilter";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import axios from "axios";
import { Avatar, AvatarFallback, AvatarImage } from "./ui";

const DocumentTable = ({
  fetchDataRef,
  globalFilter,
  setGlobalFilter,
  onOpenUpload,
  filterDays,
  columnFilters,
  setColumnFilters,
  columnValues,
  visibleColumns,
  onTableDataUpdate,
  selectedRows,
  setSelectedRows,
  tableRef,
  startDatedDate,
  endDatedDate,
  isShowData,
  setIsShowData,
}) => {
  console.log("startDatedDate from DocumentTable:", startDatedDate);
  console.log("endDatedDate from DocumentTable:", endDatedDate);
  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const { hasPermission, isAdmin, docCategories } = usePermissions();
  const API_URI = import.meta.env.VITE_AI_END_POINT;
  console.log("columnFilters:", columnFilters);
  const [userEditRights, setUserEditRights] = useState("");
  const formModalRef = useRef(null);
  const formModalViewRef = useRef(null);
  const uploadModalRef = useRef(null);

  const [documentList, setDocumentList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);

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
      openDialog({
        title: "Failed to load categories.",
        description: err.message || "Error",
        destructive: true,
      });
    }
  }, [userData, toast]);

  const fetchDocsMasterList = useCallback(async () => {
    debugger;
    if (!isShowData) {
      return;
    }
    setLoading(true);
    try {
      // const whereCondition =
      //   isAdmin || hasPermission("VIEW_ALL_DOCS") || docCategories.length > 0
      //     ? ""
      //     : ` AND (USER_NAME = '${userData.userName}' OR ASSIGNED_USER = '${userData.userName}')`;

      // const payload = {
      //   WhereCondition: whereCondition,
      //   Orderby: "REF_SEQ_NO DESC",
      //   IncludeEmpImage: false,
      // };

      let whereCondition = "";

      // Permission-based condition
      if (
        !(isAdmin || hasPermission("VIEW_ALL_DOCS") || docCategories.length > 0)
      ) {
        whereCondition += ` AND (USER_NAME = '${userData.userName}' OR ASSIGNED_USER = '${userData.userName}')`;
      } else {
        whereCondition = "";
      }
      // 📅 Date range filter for ENT_DATE
      // if (startDatedDate && endDatedDate) {
      //   whereCondition += ` AND ENT_DATE BETWEEN '${startDatedDate}' AND '${endDatedDate}'`;
      // } else if (startDatedDate) {
      //   whereCondition += ` AND ENT_DATE >= '${startDatedDate}'`;
      // } else if (endDatedDate) {
      //   whereCondition += ` AND ENT_DATE <= '${endDatedDate}'`;
      // }

      const payload = {
        WhereCondition: whereCondition,
        Orderby: "REF_SEQ_NO DESC",
        IncludeEmpImage: false,
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDocMaster_List",
        payload,
      );

      const enriched = (Array.isArray(response) ? response : []).map((doc) => ({
        ...doc,
        uploadedDocs: Array.isArray(doc.uploadedDocs) ? doc.uploadedDocs : [],
        IsPrimaryDocument: "",
      }));

      setDocumentList(enriched);
      setError(null);
      return enriched;
    } catch (err) {
      console.error("Error fetching master data:", err);
      setError(err.message || "Error fetching data");
      return [];
    } finally {
      setLoading(false);
    }
  }, [
    userData.userEmail,
    userData.clientURL,
    isAdmin,
    hasPermission,
    docCategories,
    isShowData,
    // startDatedDate,
    // endDatedDate,
  ]);

  const fetchUserEditRights = async () => {
    try {
      const userType = userData.isAdmin ? "ADMINISTRATOR" : "USER";
      const payload = {
        UserName: userData.userName,
        FormName: "DMS-DOCUMENTLISTEDITALL",
        FormDescription: "Edit Rights For All Documents",
        UserType: userType,
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_CheckRights_ForTheUser",
        payload,
      );

      setUserEditRights(response);
    } catch (error) {
      console.error("Failed to fetch user rights:", error);

      openDialog({
        title: "Permission Error",
        description: error.message || "Failed to check document permissions.",
        destructive: true,
      });
    }
  };

  useEffect(() => {
    fetchCategoryList();
    fetchDocsMasterList();

    const getEditRights = async () => {
      await fetchUserEditRights();
    };

    getEditRights();
  }, [fetchDocsMasterList, fetchCategoryList]);

  useEffect(() => {
    if (fetchDataRef) {
      fetchDataRef.current = fetchDocsMasterList;
    }
  }, [fetchDataRef, fetchDocsMasterList]);

  const onUploadSuccess = () => {
    fetchDocsMasterList();
    if (uploadModalRef?.current) {
      uploadModalRef.current.close();
    } else {
      console.error("Upload modal element not found");
    }
  };

  const canCurrentUserEdit = (doc) => {
    if (doc?.USER_NAME !== userData.userName)
      return "Access Denied: This document is created by another user.";

    const status = doc?.DOCUMENT_STATUS?.toUpperCase();
    if (status === "VERIFIED")
      return "Access Denied: This document has been verified and approved for processing.";
    if (status === "AWAITING FOR USER ACCEPTANCE")
      return `Access Denied: This document has been assigned to ${doc.ASSIGNED_USER}.`;
    if (status === "IN PROGRESS")
      return "Access Denied: This document is in progress status.";
    if (status === "COMPLETED")
      return "Access Denied: This document has been processed and completed.";

    return "";
  };

  const handleOpenUpload = onOpenUpload;

  const handleOpenForm = useCallback(
    (doc) => {
      const hasAccess = String(userEditRights).toLowerCase() === "allowed";

      if (!hasAccess) {
        openDialog({
          title: "Permission Denied",
          description: "You don't have permission to edit documents.",
          destructive: true,
        });
        return;
      }

      setSelectedDocument(doc);
      if (formModalRef?.current) {
        formModalRef.current.showModal();
      } else {
        console.error("Form modal element not found");
      }
    },
    [userEditRights, toast],
  );

  const handleDelete = useCallback(
    async (doc) => {
      const status = doc?.DOCUMENT_STATUS?.toUpperCase();

      if (status === "VERIFIED") {
        openDialog({
          title: "Access Denied",
          description: "Document is verified and approved. Cannot be deleted.",
          destructive: true,
        });
        return;
      }

      const errorMsg = canCurrentUserEdit(doc);
      if (errorMsg) {
        openDialog({
          title: "Access Denied",
          description: errorMsg,
          destructive: true,
        });
        return;
      }

      // ✅ CONFIRMATION DIALOG
      openDialog({
        title: "Confirm Delete",
        description: `Are you sure you want to delete this document (Ref No: ${doc.REF_SEQ_NO})? This action cannot be undone.`,
        destructive: true,
        submitText: "Yes, Delete",
        cancelText: "Cancel",

        onSubmit: async () => {
          try {
            await deleteDocument(doc);

            openDialog({
              title: "Document Deleted",
              description: `Document deleted successfully with Ref No ${doc.REF_SEQ_NO}`,
            });
          } catch (error) {
            openDialog({
              title: "Error Deleting Document",
              description: error?.message || "Unknown error occurred.",
              destructive: true,
            });
          }
        },
      });
    },
    [userData.clientURL, userData.userName],
  );

  const deleteDocument = useCallback(
    async (doc) => {
      debugger;
      const status = doc?.DOCUMENT_STATUS?.toUpperCase();
      if (status === "VERIFIED") {
        openDialog({
          title: "Access Denied",
          description: "Document is verified and approved. Cannot be deleted.",
          destructive: true,
        });
        return;
      }
      const errorMsg = canCurrentUserEdit(doc);
      if (errorMsg) {
        openDialog({
          title: "Access Denied",
          description: errorMsg,
          destructive: true,
        });
        return;
      }

      try {
        const payload = {
          USER_NAME: doc.USER_NAME,
          REF_SEQ_NO: doc.REF_SEQ_NO,
        };

        const response = await callSoapService(
          userData.clientURL,
          "DMS_Delete_DMS_Master",
          payload,
        );

        const fetchDetailMaster = {
          DataModelName: "SYNM_DMS_DETAILS",
          WhereCondition: `REF_SEQ_NO=${doc.REF_SEQ_NO}`,
          Orderby: "",
        };

        const responseDetailMaster = await callSoapService(
          userData.clientURL,
          "DataModel_GetData",
          fetchDetailMaster,
        );
        if (responseDetailMaster?.length > 0) {
          const fetchDatas = responseDetailMaster?.map((item) => {
            return item.SERIAL_NO;
          });

          const payloadDetails = {
            USER_NAME: userData.userName,
            REF_SEQ_NO: doc.REF_SEQ_NO,
            SERIAL_NO: fetchDatas,
          };

          const responseDetails = await callSoapService(
            userData.clientURL,
            "DMS_Delete_DMS_Detail",
            payloadDetails,
          );
        }

        const deleteFiles = await axios.delete(`${API_URI}/v1/documents`, {
          params: {
            user_id: userData.userEmail,
            ref_seq_no: doc.REF_SEQ_NO,
            organization_id: userData.domain,
          },
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        });

        // const deleteResponse = await axios.delete(
        //   `${API_URI}/api/v1/s3_ref/documents`,
        //   {
        //     params: {
        //       REF_SEQ_NO: doc.REF_SEQ_NO,
        //     },
        //     headers: {
        //       "user-id": userData.userEmail,
        //       "client-id": userData.domain,
        //       "ngrok-skip-browser-warning": "true",
        //     },
        //   },
        // );

        // if (deleteResponse.status !== 200) {
        //   throw new Error(
        //     deleteResponse.data?.detail || "File deletion failed",
        //   );
        // }

        setDocumentList((prevData) =>
          prevData.filter((item) => item.REF_SEQ_NO !== doc.REF_SEQ_NO),
        );

        openDialog({
          title: "Document Deleted",
          description: `Document deleted successfully with Ref No ${doc.REF_SEQ_NO}`,
          destructive: false,
        });

        await filteredDocuments();
      } catch (error) {
        openDialog({
          title: "Error Deleting Document",
          description: error?.message || "Unknown error occurred.",
          destructive: true,
        });
      }
    },
    [userData.userEmail, userData.clientURL, toast],
  );

  const handleClick = (doc) => {
    setSelectedDocument(doc);
    if (formModalViewRef?.current) {
      formModalViewRef.current.showModal();
    } else {
      console.error("Form modal view element not found");
    }
  };

  const columns = useMemo(
    () => [
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Ref No
          </p>
        ),
        accessorKey: "REF_SEQ_NO",
        filterFn: "multiSelect",
        accessorFn: (row) => {
          return String(row.REF_SEQ_NO);
        },
        cell: ({ row }) => (
          <p
            className="truncate text-sm text-semibold cursor-pointer text-blue-900 underline italic"
            style={{ width: 40 }}
            title={row.getValue("REF_SEQ_NO")}
            onClick={() => handleOpenForm(row.original)}
          >
            {row.getValue("REF_SEQ_NO") || "-"}
          </p>
        ),
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Attachments
          </p>
        ),
        accessorKey: "NO_OF_DOCUMENTS",
        filterFn: "multiSelect",
        accessorFn: (row) => row.NO_OF_DOCUMENTS ?? 0,
        cell: (info) => {
          const value = info.row.original.NO_OF_DOCUMENTS;
          const rowData = info.row.original;

          return (
            <div className="flex items-center justify-center gap-1">
              {value > 0 ? (
                <button
                  onClick={() => handleOpenUpload(rowData)}
                  className="flex items-center gap-1"
                  title="Upload/View Documents"
                >
                  <Badge className="bg-green-500 text-white rounded-full text-[10px] font-bold px-2 py-[2px]">
                    {value} File{value > 1 ? "s" : ""}
                  </Badge>
                  <FilePen className="h-4 w-4" />
                </button>
              ) : (
                <Button
                  onClick={() => handleOpenUpload(rowData)}
                  variant="ghost"
                  size="icon"
                  title="Upload Document"
                  className="h-6 w-6"
                >
                  <Badge className="bg-yellow-500 text-white rounded-full text-[10px] font-bold px-2 py-[2px]">
                    Upload
                  </Badge>
                  <Upload className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        },
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Document Name
          </p>
        ),
        accessorKey: "DOCUMENT_DESCRIPTION",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <div
            className="truncate"
            style={{ width: 150 }}
            title={row.getValue("DOCUMENT_DESCRIPTION") || "-"}
          >
            <div>
              <p className="text-[10px] text-green-700 truncate">
                {row.original.DOCUMENT_NO}
              </p>
              <p className="text-xs font-medium truncate">
                {row.getValue("DOCUMENT_DESCRIPTION") || "-"}
              </p>
            </div>
          </div>
        ),
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Uploader
          </p>
        ),
        accessorKey: "USER_NAME",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <div
            className="truncate"
            style={{ width: 100 }}
            title={row.getValue("USER_NAME")}
          >
            <div className="flex gap-2 items-center">
              <Avatar>
                <AvatarImage
                  className="bg-blue-500"
                  src={row.getValue("USER_NAME") || ""}
                />
                <AvatarFallback className="bg-blue-100 text-blue-700">
                  {row.getValue("USER_NAME").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <p>{row.getValue("USER_NAME")}</p>
            </div>
          </div>
        ),
      },
      // {
      //   header: () => (
      //     <p className="flex items-center justify-center truncate ">
      //       Uploaded On
      //     </p>
      //   ),
      //   accessorKey: "ENT_DATE",
      //   filterFn: "multiSelect",
      //   cell: ({ row }) => (
      //     <p
      //       className="text-xs truncate bg-orange-100  py-0.5 px-2 rounded-full text-orange-700 flex items-center justify-center gap-2"
      //       style={{ width: 100 }}
      //       title={row.getValue("ENT_DATE")}
      //     >
      //       {removeTimeFromDate(row.getValue("ENT_DATE")) || "-"}
      //     </p>
      //   ),
      // },
      {
        header: () => (
          <div className="flex items-center whitespace-nowrap justify-center text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
            Uploaded On
          </div>
        ),
        accessorKey: "ENT_DATE",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <div className="flex justify-center">
            <span
              className="
          inline-flex items-center justify-center
          min-w-[115px]
          px-3 py-1
          text-xs font-medium
          rounded-full
          bg-blue-50 text-blue-700
          dark:bg-blue-900/30 dark:text-blue-300
          border border-blue-200 dark:border-blue-800
        "
              title={row.getValue("ENT_DATE")}
            >
              {removeTimeFromDate(row.getValue("ENT_DATE")) || "-"}
            </span>
          </div>
        ),
      },
      {
        header: () => (
          <div className="flex items-center justify-center ml-7 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
            Expiry
          </div>
        ),
        accessorKey: "EXPIRY_DATE",
        filterFn: "multiSelect",
        cell: ({ row }) => {
          const expiry = row.getValue("EXPIRY_DATE");

          const isExpired = expiry && new Date(expiry) < new Date();

          const isSoon =
            expiry &&
            new Date(expiry) > new Date() &&
            new Date(expiry) <
              new Date(new Date().setDate(new Date().getDate() + 7));

          return (
            <div className="flex justify-center">
              <span
                className={`
            inline-flex items-center justify-center
            min-w-[115px]
            px-3 py-1
            text-xs font-medium
            rounded-full
            border
            ${
              isExpired
                ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800"
                : isSoon
                  ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800"
            }
          `}
                title={expiry}
              >
                {expiry || "-"}
              </span>
            </div>
          );
        },
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Related To
          </p>
        ),
        accessorKey: "DOC_RELATED_TO",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <p
            className="truncate max-w-[140px] text-sm text-green-700 dark:text-green-300"
            title={row.getValue("DOC_RELATED_TO")}
          >
            {row.getValue("DOC_RELATED_TO") || "-"}
          </p>
        ),
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Reference For
          </p>
        ),
        accessorKey: "DOC_REF_VALUE",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <p
            className="truncate max-w-[140px] text-sm text-yellow-700 dark:text-yellow-300"
            title={row.getValue("DOC_REF_VALUE")}
          >
            {row.getValue("DOC_REF_VALUE") || "-"}
          </p>
        ),
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Tags
          </p>
        ),
        accessorKey: "DOC_TAGS",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <p
            className="truncate max-w-[140px] text-sm text-blue-700 dark:text-blue-300"
            style={{ width: 100 }}
            title={row.getValue("DOC_TAGS")}
          >
            {" "}
            {row.getValue("DOC_TAGS") || "-"}{" "}
          </p>
        ),
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Category
          </p>
        ),
        accessorKey: "DOC_RELATED_CATEGORY",
        filterFn: "multiSelect",
        cell: ({ row }) => (
          <p
            className="
        inline-flex items-center
        px-2.5 py-0.5
        text-xs font-medium
        rounded-full
        bg-indigo-50 text-indigo-700
        dark:bg-indigo-900/30 dark:text-indigo-300
        border border-indigo-200 dark:border-indigo-800
        truncate max-w-[140px]
      "
            title={row.getValue("DOC_RELATED_CATEGORY")}
          >
            {row.getValue("DOC_RELATED_CATEGORY") || "-"}
          </p>
        ),
      },
      {
        header: () => (
          <p className="truncate flex items-center justify-center w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Status
          </p>
        ),
        accessorKey: "DOCUMENT_STATUS",
        filterFn: "multiSelect",
        cell: ({ row }) => {
          const status = row.getValue("DOCUMENT_STATUS");

          const statusColorMap = {
            Verified:
              "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
            Pending:
              "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
            Rejected:
              "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
            Inprogress:
              "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
          };

          const statusClass =
            statusColorMap[status] ||
            "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300";

          return (
            <p
              className={`truncate flex items-center justify-center text-xs px-3 py-1 rounded-full min-w-[90px] ${statusClass}`}
              title={status}
            >
              {status || "Pending"}
            </p>
          );
        },
      },
      {
        header: () => (
          <p className="truncate w-full text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Assigned To
          </p>
        ),
        accessorKey: "ASSIGNED_USER",
        cell: ({ row }) => (
          <p
            className="
        inline-flex items-center gap-2
        px-3 py-1
        text-xs font-medium
        rounded-full
        bg-blue-50 text-blue-700
        dark:bg-blue-900/30 dark:text-blue-300
        border border-blue-200 dark:border-blue-800
        truncate max-w-[120px]
      "
            title={row.getValue("ASSIGNED_USER")}
          >
            <User className="h-3.5 w-3.5" />
            {row.getValue("ASSIGNED_USER") || "N/A"}
          </p>
        ),
      },
      {
        header: () => <p className="truncate w-full"></p>,
        id: "actions",
        size: 50,
        cell: ({ row }) => {
          const doc = row.original;
          return (
            <div className="flex items-center gap-2">
              <button
                className="text-red-600"
                onClick={() => handleDelete(doc)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        },
      },
    ],
    [handleDelete, handleOpenUpload, handleOpenForm],
  );

  // Multi-select filter function
  const multiSelectFilterFn = useCallback((row, columnId, filterValue) => {
    if (!filterValue || filterValue.length === 0) return true;

    const cellValue = row.getValue(columnId);
    console.log(
      `🔍 FILTER DEBUG - Column: ${columnId}, CellValue:`,
      cellValue,
      `Type:`,
      typeof cellValue,
    );
    console.log(`🔍 FILTER DEBUG - FilterValues:`, filterValue);

    // Handle null/undefined values
    if (cellValue == null) return false;

    // Convert both to string for comparison (handles numbers and strings)
    const cellValueStr = String(cellValue).toLowerCase().trim();

    // Check if ANY of the filter values match the cell value
    return filterValue.some(
      (filterVal) => String(filterVal).toLowerCase().trim() === cellValueStr,
    );
  }, []);

  // Enhanced date parsing function
  const parseExpiryDate = (dateStr) => {
    if (!dateStr) return null;

    try {
      let parsedDate;

      // Handle different date formats
      if (dateStr.includes("/")) {
        // Handle DD/MM/YYYY format
        const [day, month, year] = dateStr.split("/");
        parsedDate = new Date(year, month - 1, day);
      } else if (dateStr.includes("-")) {
        // Handle YYYY-MM-DD format
        parsedDate = new Date(dateStr);
      } else {
        // Try direct parsing
        parsedDate = new Date(dateStr);
      }

      return isNaN(parsedDate.getTime()) ? null : parsedDate;
    } catch (error) {
      console.error("Error parsing date:", dateStr, error);
      return null;
    }
  };

  // Apply date filtering with enhanced date handling
  const filteredDocuments = useMemo(() => {
    debugger;
    let filtered = documentList;

    console.log("🔄 START FILTERING:");
    console.log("Original data:", documentList.length);
    console.log("Current column filters:", columnFilters);
    console.log("Filter days:", filterDays);

    // 1. Apply column-level filters FIRST
    if (columnFilters && columnFilters.length > 0) {
      columnFilters.forEach((filter) => {
        if (filter.value && filter.value.length > 0) {
          console.log(`Applying column filter for ${filter.id}:`, filter.value);
          const beforeCount = filtered.length;

          filtered = filtered.filter((doc) => {
            // Handle REF_SEQ_NO specifically (numeric comparison)
            if (filter.id === "REF_SEQ_NO") {
              const docValue = doc[filter.id];
              return filter.value.some(
                (filterVal) => Number(docValue) === Number(filterVal),
              );
            }
            // Handle ATTACHMENTS specifically
            else if (filter.id?.toLowerCase() === "no_of_documents") {
              const docCount = Number(doc.NO_OF_DOCUMENTS || 0);
              return filter.value.includes(docCount);
            }
            // Default string comparison for other columns
            else {
              const docValue = String(doc[filter.id] ?? "");
              return filter.value.some(
                (filterVal) => String(filterVal) === docValue,
              );
            }
          });

          console.log(
            `Column filter ${filter.id} reduced from ${beforeCount} to ${filtered.length}`,
          );
        }
      });
    }

    // 2. Apply global filter
    if (globalFilter && globalFilter.trim() !== "") {
      const beforeCount = filtered.length;
      const searchTerm = globalFilter.toLowerCase().trim();
      filtered = filtered.filter((doc) => {
        return Object.values(doc).some((val) => {
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(searchTerm);
        });
      });
      console.log(
        `Global filter reduced from ${beforeCount} to ${filtered.length}`,
      );
    }

    console.log("After global filter:", filtered.length);

    // 3. Apply category filter
    if (!userData.isAdmin && categoryList.length > 0) {
      const allowed = new Set(categoryList.map((cat) => cat.CATEGORY_NAME));
      const beforeCount = filtered.length;
      filtered = filtered.filter((doc) =>
        allowed.has(doc.DOC_RELATED_CATEGORY),
      );
      console.log(
        `Category filter reduced from ${beforeCount} to ${filtered.length}`,
      );
    }

    // 4. Apply date filter - FIXED VERSION
    // if (filterDays && filterDays !== "365") {
    //   const days = parseInt(filterDays);
    //   const cutoffDate = new Date();
    //   cutoffDate.setDate(cutoffDate.getDate() - days);
    //   cutoffDate.setHours(0, 0, 0, 0);

    //   const today = new Date();
    //   today.setHours(23, 59, 59, 999);

    //   const beforeCount = filtered.length;

    //   filtered = filtered.filter((doc) => {
    //     const expiryDateStr = doc.EXPIRY_DATE;

    //     // If no expiry date, include the document
    //     if (!expiryDateStr) return true;

    //     const expiryDate = parseExpiryDate(expiryDateStr);

    //     // If date parsing failed, include the document
    //     if (!expiryDate) {
    //       console.warn("Invalid expiry date format:", expiryDateStr);
    //       return true;
    //     }

    //     // Reset time part for comparison
    //     expiryDate.setHours(0, 0, 0, 0);

    //     const isInRange = expiryDate >= cutoffDate && expiryDate <= today;

    //     console.log("Date comparison:", {
    //       expiryDate: expiryDate.toISOString(),
    //       cutoffDate: cutoffDate.toISOString(),
    //       today: today.toISOString(),
    //       isInRange,
    //     });

    //     return isInRange;
    //   });

    //   console.log(
    //     `Date filter reduced from ${beforeCount} to ${filtered.length}`,
    //   );
    // }

    // 4. Apply date range filter (Start Date → End Date)
    // if (startDatedDate || endDatedDate) {
    //   const beforeCount = filtered.length;

    //   const start = startDatedDate ? new Date(startDatedDate) : null;
    //   const end = endDatedDate ? new Date(endDatedDate) : null;

    //   // Normalize time
    //   if (start) start.setHours(0, 0, 0, 0);
    //   if (end) end.setHours(23, 59, 59, 999);

    //   filtered = filtered.filter((doc) => {
    //     const expiryDateStr = doc.ENT_DATE;

    //     // If no expiry date → keep it
    //     if (!expiryDateStr) return true;

    //     const expiryDate = parseExpiryDate(expiryDateStr);

    //     if (!expiryDate) {
    //       console.warn("Invalid expiry date:", expiryDateStr);
    //       return true;
    //     }

    //     expiryDate.setHours(0, 0, 0, 0);

    //     const afterStart = start ? expiryDate >= start : true;
    //     const beforeEnd = end ? expiryDate <= end : true;

    //     return afterStart && beforeEnd;
    //   });

    //   console.log(
    //     `Date range filter reduced from ${beforeCount} to ${filtered.length}`,
    //   );
    // }
    // 4. Apply date range filter (Start Date → End Date) on UPLOADED DATE (ENT_DATE)
    // if (startDatedDate || endDatedDate) {
    //   const beforeCount = filtered.length;

    //   const start = startDatedDate ? new Date(startDatedDate) : null;
    //   const end = endDatedDate ? new Date(endDatedDate) : null;

    //   if (start) start.setHours(0, 0, 0, 0);
    //   if (end) end.setHours(23, 59, 59, 999);

    //   filtered = filtered.filter((doc) => {
    //     const entDateStr = doc.ENT_DATE;

    //     if (!entDateStr) return true;

    //     // ENT_DATE comes like /Date(1738771200000)/
    //     const parsedDate = convertServiceDate1(entDateStr);
    //     if (!parsedDate) return true;

    //     const entDate = new Date(parsedDate);
    //     entDate.setHours(0, 0, 0, 0);

    //     const afterStart = start ? entDate >= start : true;
    //     const beforeEnd = end ? entDate <= end : true;

    //     return afterStart && beforeEnd;
    //   });

    //   console.log(
    //     `📅 Uploaded date filter reduced from ${beforeCount} to ${filtered.length}`,
    //   );
    // }
    // 4. Apply date range filter on Uploaded Date (ENT_DATE)
    if (startDatedDate || endDatedDate) {
      const beforeCount = filtered.length;

      const start = startDatedDate ? new Date(startDatedDate) : null;
      const end = endDatedDate ? new Date(endDatedDate) : null;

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

    console.log("🎯 FINAL FILTERED COUNT:", filtered.length);
    return filtered;
  }, [
    documentList,
    columnFilters,
    globalFilter,
    userData.isAdmin,
    categoryList,
    filterDays,
    startDatedDate,
    endDatedDate,
  ]);

  console.log("🎯 FINAL FILTERED COUNT:", filteredDocuments);

  // Notify parent when data changes
  useEffect(() => {
    if (filteredDocuments.length > 0) {
      const values = {};
      filteredDocuments.forEach((doc) => {
        Object.keys(doc).forEach((key) => {
          if (!values[key]) values[key] = new Set();
          if (doc[key] !== null && doc[key] !== undefined) {
            values[key].add(String(doc[key]));
          }
        });
      });

      // Convert Sets to arrays
      const columnValuesData = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [k, Array.from(v)]),
      );

      console.log(
        "🎯 COLUMN VALUES POPULATED IN DOCUMENT TABLE:",
        columnValuesData,
      );

      // Update the parent component with the actual column values
      if (onTableDataUpdate) {
        onTableDataUpdate(
          filteredDocuments,
          columnValuesData,
          filteredDocuments,
        );
      }
    }
  }, [filteredDocuments, onTableDataUpdate]);

  // Compute column visibility state
  const columnVisibility = useMemo(() => {
    return Object.keys(columnValues).reduce(
      (acc, col) => ({
        ...acc,
        [col]: visibleColumns.includes(col),
      }),
      {},
    );
  }, [visibleColumns, columnValues]);

  // Initialize table
  const table = useReactTable({
    data: filteredDocuments,
    columns,
    filterFns: {
      multiSelect: multiSelectFilterFn,
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      globalFilter,
      columnFilters,
      columnVisibility,
      rowSelection: Object.fromEntries(
        Array.from(selectedRows).map((i) => [i, true]),
      ),
    },
    enableRowSelection: true,
    onRowSelectionChange: (updater) => {
      const newSelection = updater(
        Object.fromEntries(Array.from(selectedRows).map((i) => [i, true])),
      );
      setSelectedRows(new Set(Object.keys(newSelection).map(Number)));
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    getExpandedRowModel: getExpandedRowModel(),
  });

  return (
    <>
      <div className="border border-gray-400 dark:border-gray-700 rounded-lg sm:min-h-[calc(100vh-33vh)]">
        <style>{`
  /* Hide scrollbar by default */
.pure-transparent-scrollbar {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE & Edge */
}

.pure-transparent-scrollbar::-webkit-scrollbar {
  width: 0px;
  height: 0px;
}

/* Show thin scrollbar on hover */
.pure-transparent-scrollbar:hover {
  scrollbar-width: thin; /* Firefox */
}

.pure-transparent-scrollbar:hover::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.pure-transparent-scrollbar:hover::-webkit-scrollbar-track {
  background: transparent;
}

.pure-transparent-scrollbar:hover::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.25);
  border-radius: 6px;
}

.pure-transparent-scrollbar:hover::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.4);
}

`}</style>
        <div
          ref={tableRef}
          className="overflow-x-auto rounded-lg pure-transparent-scrollbar"
        >
          <table className="min-w-full divide-y divide-gray-400 dark:divide-gray-700">
            <thead className="bg-slate-100 transition-colors dark:bg-slate-950 ">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      style={{ width: header.column.getSize() }}
                      className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      <div className="flex items-center gap-1">
                        {!header.isPlaceholder &&
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        {header.column.getCanFilter() &&
                          columnValues[header.column.id] && (
                            <div className="ml-1">
                              <ExcelFilter
                                column={header.column.id}
                                columnValues={columnValues}
                                columnFilters={columnFilters}
                                setColumnFilters={setColumnFilters}
                              />
                            </div>
                          )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-slate-100 transition-colors dark:bg-slate-950 divide-y divide-gray-400 dark:divide-gray-700">
              {isShowData ? (
                loading ? (
                  <tr>
                    <td colSpan="12" className="text-center py-4">
                      <PacmanLoader color="#36d399" />
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan="12"
                      className="text-center text-sm text-red-500 py-4"
                    >
                      Error: {error}
                    </td>
                  </tr>
                ) : table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.original.REF_SEQ_NO}
                      className="hover:bg-slate-200 dark:hover:bg-slate-900"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={`${row.original.REF_SEQ_NO}-${cell.column.id}`}
                          style={{ width: cell.column.getSize() }}
                          className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="12"
                      className="text-sm h-82 text-center py-4 text-gray-500"
                    >
                      No data found
                    </td>
                  </tr>
                )
              ) : (
                <tr className="overflow-hidden">
                  <td colSpan="12" className="text-center h-[300px]">
                    <Button
                      variant={"outline"}
                      className="animate-pulse bg-transparent  text-blue-900 border-blue-500 cursor-pointer hover:bg-blue-600 hover:text-white"
                      onClick={() => setIsShowData(true)}
                    >
                      Please click here to show data
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4 px-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 w-full sm:w-auto">
          {/* Page Navigation */}
          <div className="flex items-center gap-1">
            <button
              className="p-2 rounded border disabled:opacity-50"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
              className="p-2 rounded border disabled:opacity-50"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-4 text-sm text-gray-800 dark:text-gray-200">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </span>
            <button
              className="p-2 rounded border disabled:opacity-50"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              className="p-2 rounded border disabled:opacity-50"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>

          {/* Go to Page */}
          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            <span className="text-sm text-gray-800 dark:text-gray-200">
              Go to page:
            </span>
            <Input
              type="number"
              placeholder="Page"
              className="w-16 px-2 py-1 text-sm"
              min="1"
              max={table.getPageCount()}
              defaultValue={table.getState().pagination.pageIndex + 1}
              onChange={(e) => {
                const page = e.target.value ? Number(e.target.value) - 1 : 0;
                table.setPageIndex(page);
              }}
            />
          </div>

          {/* Show rows */}
          <div className="flex items-center justify-center gap-2 mt-2 sm:mt-0">
            <Select
              value={String(table.getState().pagination.pageSize)}
              onValueChange={(val) => table.setPageSize(Number(val))}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Rows per page" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Rows per page</SelectLabel>
                  {[10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={String(pageSize)}>
                      Show {pageSize}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <DocumentFormModal
        formModalRef={formModalRef}
        selectedDocument={selectedDocument}
        onUploadSuccess={fetchDocsMasterList}
      />

      <DocumentFormModalView
        formModalRef={formModalViewRef}
        selectedDocument={selectedDocument}
        onUploadSuccess={fetchDocsMasterList}
      />

      <DocumentUploadModal
        uploadModalRef={uploadModalRef}
        selectedDocument={selectedDocument}
        onUploadSuccess={fetchDocsMasterList}
      />
    </>
  );
};

export default DocumentTable;

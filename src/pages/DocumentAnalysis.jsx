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
import DownloadPDF from "@/components/DownloadPDF";
import GlobalSearchInput from "@/components/GlobalSearchInput";
import TimeRangeSelector from "@/components/TimeRangeSelector";
import DocumentFormModal from "../components/dialog/DocumentFormModal";
import TaskForm from "../components/TaskForm";
import AccessDenied from "@/components/AccessDenied";

import { useAuth } from "../contexts/AuthContext";
import { useToast } from "@/hooks/useToast";
import ChatbotUI from "@/components/ChatbotUI";
import {
  convertServiceDate,
  convertServiceDate1,
  formatDateTime,
} from "../utils/dateUtils";

import {
  Tooltip as FormateTooltip,
  TooltipProvider,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

import {
  Download,
  Filter,
  Printer,
  Search,
  X,
  ChevronDown,
  Settings2,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  FileSearch,
  FolderOpen,
  XCircle,
  Sparkles,
  Eye,
} from "lucide-react";
import ExcelFilter from "@/components/ExcelFilter";
import { DocumentAnalysisChart } from "@/components/charts/DocumentAnalysisChart";
import { callSoapService } from "@/api/callSoapService";

// Helper: debounce with transition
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

// MAIN Component: DocumentAnalysis
export const DocumentAnalysis = () => {
  const tableRef = useRef();

  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rawData, setRawData] = useState([]);

  const { userData } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // State for preview insights data
  const [previewData, setPreviewData] = useState(null);
  const [showPreviewData, setShowPreviewData] = useState(false);

  const filteredData = location.state?.filteredData || [];
  const selectedCategory = location.state?.filteredData || [];

  console.log("📄 filteredData", filteredData);
  console.log("📄 selectedCategory", selectedCategory);

  // ✅ log it when received
  useEffect(() => {
    console.log("✅ Received filteredData from previous page:", filteredData);
  }, [filteredData]);

  // Listen for preview data updates from ChatbotUI
  useEffect(() => {
    const handlePreviewDataUpdate = (event) => {
      const data = event.detail;
      setPreviewData(data);
      setShowPreviewData(true);
      console.log("📊 Preview data received in DocumentAnalysis:", data);
    };

    // Check if there's already data in localStorage on mount
    const storedData = localStorage.getItem("preview_insights_data");
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        setPreviewData(parsedData);
        setShowPreviewData(true);
      } catch (error) {
        console.error("Error parsing stored preview data:", error);
      }
    }

    window.addEventListener("previewDataUpdated", handlePreviewDataUpdate);

    return () => {
      window.removeEventListener("previewDataUpdated", handlePreviewDataUpdate);
    };
  }, []);

  // Function to clear preview data
  const clearPreviewData = () => {
    setPreviewData(null);
    setShowPreviewData(false);
    localStorage.removeItem("preview_insights_data");
  };

  // Function to render preview data in a readable format
  const renderPreviewData = () => {
    if (!previewData) return null;

    // 🧠 If AI provides plain text with a table structure
    if (typeof previewData === "string" && previewData.includes("|")) {
      const lines = previewData
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("|---"));

      // Extract header row
      const headerLine = lines[0];
      const headers = headerLine
        .split("|")
        .map((h) => h.trim())
        .filter((h) => h.length > 0);

      // Extract data rows
      const dataRows = lines.slice(1).map((row) => {
        const values = row
          .split("|")
          .map((v) => v.trim())
          .filter((v) => v.length > 0);
        return Object.fromEntries(headers.map((h, i) => [h, values[i] || ""]));
      });

      return (
        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-foreground">
            Preview Data:
          </h3>
          <ul className="list-disc list-inside space-y-2 text-sm text-foreground">
            {dataRows.map((item, index) => (
              <li key={index} className="border-b border-muted/40 pb-2">
                {Object.entries(item).map(([key, value]) => (
                  <div key={key}>
                    <span className="font-medium capitalize">{key}:</span>{" "}
                    <span>{value}</span>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    // 🧠 If it's an object with an `answer`
    if (typeof previewData === "object" && previewData.answer) {
      return (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm text-foreground">
            AI Response:
          </h3>
          <div className="bg-muted/50 rounded-lg p-3 text-sm text-foreground whitespace-pre-wrap">
            {previewData.answer}
          </div>
        </div>
      );
    }

    // 🧠 If it's an array
    if (Array.isArray(previewData)) {
      return (
        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-foreground">
            Preview Data:
          </h3>
          <ul className="list-disc list-inside space-y-2 text-sm text-foreground">
            {previewData.map((item, index) => (
              <li key={index} className="border-b border-muted/40 pb-2">
                {typeof item === "object" ? (
                  <ul className="list-none pl-3 space-y-1">
                    {Object.entries(item).map(([key, value]) => (
                      <li key={key}>
                        <span className="font-medium capitalize">{key}:</span>{" "}
                        <span>{String(value)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span>{String(item)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    // 🧠 If it's an object
    // 🧠 If it's an object with an `answer`
    if (typeof previewData === "object" && previewData.answer) {
      const answerText = previewData.answer;

      // ✅ Detect if it's a markdown-style table
      if (answerText.includes("|")) {
        const lines = answerText
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line && !line.startsWith("|---"));

        const headerLine = lines[0];
        const headers = headerLine
          .split("|")
          .map((h) => h.trim())
          .filter((h) => h.length > 0);

        const dataRows = lines.slice(1).map((row) => {
          const values = row
            .split("|")
            .map((v) => v.trim())
            .filter((v) => v.length > 0);
          return Object.fromEntries(
            headers.map((h, i) => [h, values[i] || ""]),
          );
        });

        return (
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-foreground">
              AI Response:
            </h3>
            <ul className="list-disc list-inside space-y-2 text-sm text-foreground">
              {dataRows.map((item, index) => (
                <li key={index} className="border-b border-muted/40 pb-2">
                  {Object.entries(item).map(([key, value]) => (
                    <div key={key}>
                      <span className="font-medium capitalize">{key}:</span>{" "}
                      <span>{value}</span>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        );
      }

      // Otherwise, render normal text
      return (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm text-foreground">
            AI Response:
          </h3>
          <div className="bg-muted/50 rounded-lg p-3 text-sm text-foreground whitespace-pre-wrap">
            {answerText}
          </div>
        </div>
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, [filteredData]);

  const fetchData = async () => {
    debugger;

    try {
      const payload = {
        DocumentCategory: filteredData,
        WhereCondition: "",
        OrderBy: "",
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_Get_DocumentValues_ForCategory",
        payload,
      );

      setRawData(response);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Page Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Document Analysis
        </h1>
      </div>

      {/* Main Split Layout */}
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Right Section - Insights (30%) */}
        <div className="w-[35%] bg-card rounded-2xl p-4 shadow-sm border overflow-auto">
          <div className="flex flex-wrap gap-2 items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Insights</h2>
            <TooltipProvider>
              <FormateTooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transition-all duration-300 hover:scale-90 hover:shadow-xl"
                    onClick={() => {
                      localStorage.setItem(
                        "chatbot_context",
                        JSON.stringify({
                          selectedCategory,
                        }),
                      );
                      document.getElementById("open-chatbot-btn")?.click();
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>ASK AI</p>
                </TooltipContent>
              </FormateTooltip>
            </TooltipProvider>
          </div>

          {/* Show Preview Data if available */}
          {showPreviewData && previewData ? (
            <div className="mb-4 border border-blue-200 rounded-lg p-3 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                    Preview Data
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearPreviewData}
                  className="h-6 w-6 p-0 hover:bg-blue-100 dark:hover:bg-blue-900"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>

              {renderPreviewData()}
            </div>
          ) : null}

          {/* Example insights content */}
          <ul className="space-y-3 text-sm text-muted-foreground">
            {/* <li>📄 Total Documents: <span className="font-medium text-foreground">128</span></li>
            <li>👤 Top Contributor: <span className="font-medium text-foreground">John Doe</span></li>
            <li>🕒 Last Updated: <span className="font-medium text-foreground">Nov 5, 2025</span></li>
            <li>📊 Most Common Category: <span className="font-medium text-foreground">HR Forms</span></li> */}
          </ul>

          <div className="mt-6">
            {/* <button className="w-full py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition">
              View Full Report
            </button> */}
          </div>
        </div>

        {/* Left Section - Chart (70%) */}
        <div className="w-[65%]">
          <DocumentAnalysisChart chartDataFromBot={rawData} />
        </div>
      </div>

      <ChatbotUI />
    </div>
  );
};

export default DocumentAnalysis;

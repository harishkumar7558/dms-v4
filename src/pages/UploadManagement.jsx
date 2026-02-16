import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  File,
  FileArchive,
  FileSpreadsheet,
  FileCode,
  CheckCircle,
  X,
  Star,
  Shield,
  Cloud,
  Zap,
  Lock,
  AlertCircle,
  Trash2,
  Bot,
  Sparkles,
  Crown,
  Rocket,
  Globe,
  Cpu,
  ShieldCheck,
  Clock,
  Users,
  BarChart3,
  Database,
  Send,
  User,
  CalendarIcon,
  Filter,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { format, parse, isWithinInterval, subDays } from "date-fns";

const UploadManagement = () => {
  const { userData } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [primaryFileId, setPrimaryFileId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [uploadStats, setUploadStats] = useState(null);
  const [responseCode, setResponseCode] = useState(null);
  const [allDocuments, setAllDocuments] = useState([]);
  const [filename, setFilename] = useState(null);
  const statusIntervalRef = useRef(null);
  const [currentUploadingId, setCurrentUploadingId] = useState(null);
  const API_URI = import.meta.env.VITE_AI_END_POINT;

  // Static documents data with dates for testing - spanning from 2023 to 2024
  const staticDocuments = [
    {
      id: "1",
      name: "Quarterly Report Q1 2024.pdf",
      size: 2456789,
      type: "application/pdf",
      category: "pdf",
      upload_date: "15-Jan-2024 10:30:45",
      status: "completed",
    },
    {
      id: "2",
      name: "Project Proposal.docx",
      size: 1894567,
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      category: "doc",
      upload_date: "05-Feb-2024 14:20:15",
      status: "completed",
    },
    {
      id: "3",
      name: "Financial Statement.xlsx",
      size: 3123456,
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      category: "sheet",
      upload_date: "20-Mar-2024 09:15:30",
      status: "completed",
    },
    {
      id: "4",
      name: "Team Photo.jpg",
      size: 4567890,
      type: "image/jpeg",
      category: "image",
      upload_date: "10-Apr-2024 16:45:20",
      status: "completed",
    },
    {
      id: "5",
      name: "Meeting Recording.mp4",
      size: 15678900,
      type: "video/mp4",
      category: "video",
      upload_date: "25-May-2024 11:30:10",
      status: "completed",
    },
    {
      id: "6",
      name: "Backup Archive.zip",
      size: 9876543,
      type: "application/zip",
      category: "archive",
      upload_date: "15-Jun-2024 13:25:40",
      status: "completed",
    },
    {
      id: "7",
      name: "Source Code.js",
      size: 123456,
      type: "application/javascript",
      category: "code",
      upload_date: "01-Jul-2024 08:10:55",
      status: "completed",
    },
    {
      id: "8",
      name: "Annual Review 2023.pdf",
      size: 3456789,
      type: "application/pdf",
      category: "pdf",
      upload_date: "20-Dec-2023 15:40:25",
      status: "completed",
    },
    {
      id: "9",
      name: "Budget Forecast.xlsx",
      size: 2345678,
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      category: "sheet",
      upload_date: "12-Nov-2023 10:15:35",
      status: "completed",
    },
    {
      id: "10",
      name: "Presentation Slides.pptx",
      size: 5678901,
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      category: "doc",
      upload_date: "28-Oct-2023 14:50:10",
      status: "completed",
    },
  ];

  const [filteredDocuments, setFilteredDocuments] = useState(staticDocuments);
  const [filterStartDate, setFilterStartDate] = useState(null);
  const [filterEndDate, setFilterEndDate] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      text: "Hey! Drop your files here and I'll help you manage them ✨",
      sender: "bot",
      time: "now",
    },
  ]);

  const [newMessage, setNewMessage] = useState("");
  const fileInputRef = useRef(null);
  const chatRef = useRef(null);

  // Parse database date string to JavaScript Date object
  const parseDbDate = (dateStr) => {
    if (!dateStr) return null;
    const datePart = dateStr.split(" ")[0]; // "06-Feb-2026"
    return parse(datePart, "dd-MMM-yyyy", new Date());
  };

  // Format date for display
  const formatDisplayDate = (date) => {
    if (!date) return "Select date";
    return format(date, "dd-MMM-yyyy");
  };

  // Format date for database query
  const formatDateForQuery = (date) => {
    if (!date) return "";
    return format(date, "dd-MMM-yyyy");
  };

  // Apply date filter
  const applyDateFilter = () => {
    if (!filterStartDate && !filterEndDate) {
      setFilteredDocuments(staticDocuments);
      return;
    }

    const start = filterStartDate
      ? parse(filterStartDate, "dd-MMM-yyyy", new Date())
      : null;
    const end = filterEndDate
      ? parse(filterEndDate, "dd-MMM-yyyy", new Date())
      : null;

    const filtered = staticDocuments.filter((doc) => {
      const docDate = parseDbDate(doc.upload_date);
      if (!docDate) return false;

      if (start && end) {
        return isWithinInterval(docDate, { start, end });
      } else if (start) {
        return docDate >= start;
      } else if (end) {
        return docDate <= end;
      }

      return true;
    });

    setFilteredDocuments(filtered);
  };

  // Handle filter changes
  const handleFilterChange = (filterData) => {
    setFilterStartDate(filterData.startDate);
    setFilterEndDate(filterData.endDate);
  };

  const handleStartDateChange = (date) => {
    setFilterStartDate(date);
  };

  const handleEndDateChange = (date) => {
    setFilterEndDate(date);
  };

  // Apply filter when dates change
  useEffect(() => {
    applyDateFilter();
  }, [filterStartDate, filterEndDate]);

  // Initialize with static documents
  useEffect(() => {
    setAllDocuments(staticDocuments);
    setFilteredDocuments(staticDocuments);
  }, []);

  const TimeRangeSelector2 = () => {
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    // Get the latest date from our documents for reference
    const getLatestDocumentDate = () => {
      const dates = staticDocuments.map((doc) => parseDbDate(doc.upload_date));
      return new Date(Math.max(...dates));
    };

    const handleApply = () => {
      if (startDate && endDate) {
        const formattedStart = formatDateForQuery(startDate);
        const formattedEnd = formatDateForQuery(endDate);

        handleStartDateChange(formattedStart);
        handleEndDateChange(formattedEnd);

        handleFilterChange({
          startDate: formattedStart,
          endDate: formattedEnd,
        });

        setIsOpen(false);
      }
    };

    const handleClear = () => {
      setStartDate(null);
      setEndDate(null);
      handleStartDateChange(null);
      handleEndDateChange(null);
      handleFilterChange({
        startDate: null,
        endDate: null,
      });
      setIsOpen(false);
    };

    const handleQuickFilter = (days) => {
      const latestDate = getLatestDocumentDate();
      const end = new Date(latestDate);
      const start = subDays(latestDate, days);

      setStartDate(start);
      setEndDate(end);

      const formattedStart = formatDateForQuery(start);
      const formattedEnd = formatDateForQuery(end);

      handleStartDateChange(formattedStart);
      handleEndDateChange(formattedEnd);

      handleFilterChange({
        startDate: formattedStart,
        endDate: formattedEnd,
      });

      setIsOpen(false);
    };

    const handleYearToDate = () => {
      const latestDate = getLatestDocumentDate();
      const start = new Date(latestDate.getFullYear(), 0, 1); // Jan 1 of current year
      const end = latestDate;

      setStartDate(start);
      setEndDate(end);

      const formattedStart = formatDateForQuery(start);
      const formattedEnd = formatDateForQuery(end);

      handleStartDateChange(formattedStart);
      handleEndDateChange(formattedEnd);

      handleFilterChange({
        startDate: formattedStart,
        endDate: formattedEnd,
      });

      setIsOpen(false);
    };

    const handleAllTime = () => {
      const earliestDate = parseDbDate("28-Oct-2023");
      const latestDate = getLatestDocumentDate();

      setStartDate(earliestDate);
      setEndDate(latestDate);

      const formattedStart = formatDateForQuery(earliestDate);
      const formattedEnd = formatDateForQuery(latestDate);

      handleStartDateChange(formattedStart);
      handleEndDateChange(formattedEnd);

      handleFilterChange({
        startDate: formattedStart,
        endDate: formattedEnd,
      });

      setIsOpen(false);
    };

    const handleLastQuarter = () => {
      const latestDate = getLatestDocumentDate();
      const start = subDays(latestDate, 90);
      const end = latestDate;

      setStartDate(start);
      setEndDate(end);

      const formattedStart = formatDateForQuery(start);
      const formattedEnd = formatDateForQuery(end);

      handleStartDateChange(formattedStart);
      handleEndDateChange(formattedEnd);

      handleFilterChange({
        startDate: formattedStart,
        endDate: formattedEnd,
      });

      setIsOpen(false);
    };

    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="flex items-center gap-2 border border-gray-400 dark:border-gray-300 bg-slate-800/50 hover:bg-slate-700/50"
          >
            <Filter className="h-4 w-4" />
            <span>Date Filter</span>
            {(startDate || endDate) && (
              <span className="ml-2 h-2 w-2 rounded-full bg-blue-500"></span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-80 p-4 bg-slate-900 border border-slate-700"
          align="end"
        >
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium mb-3 text-white">
                Filter by Date Range
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter(7)}
                  className="text-xs bg-slate-800 hover:bg-slate-700"
                >
                  7 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter(30)}
                  className="text-xs bg-slate-800 hover:bg-slate-700"
                >
                  30 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter(90)}
                  className="text-xs bg-slate-800 hover:bg-slate-700"
                >
                  90 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleYearToDate()}
                  className="text-xs bg-slate-800 hover:bg-slate-700"
                >
                  Year to Date
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleLastQuarter()}
                  className="text-xs bg-slate-800 hover:bg-slate-700"
                >
                  Last Quarter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAllTime()}
                  className="text-xs bg-slate-800 hover:bg-slate-700"
                >
                  All Time
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="start-date" className="text-sm text-slate-300">
                  Start Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal mt-1 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
                      id="start-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate
                        ? formatDisplayDate(startDate)
                        : "Select start date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-slate-900 border border-slate-700">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                      className="bg-slate-900 text-white"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="end-date" className="text-sm text-slate-300">
                  End Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal mt-1 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
                      id="end-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? formatDisplayDate(endDate) : "Select end date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-slate-900 border border-slate-700">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                      disabled={(date) => startDate && date < startDate}
                      className="bg-slate-900 text-white"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex justify-between gap-2 pt-2">
              <Button
                variant="outline"
                onClick={handleClear}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white"
              >
                Clear
              </Button>
              <Button
                onClick={handleApply}
                disabled={!startDate || !endDate}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Apply Filter
              </Button>
            </div>

            {(startDate || endDate) && (
              <div className="pt-2 border-t border-slate-700 text-xs text-slate-400">
                {startDate && endDate ? (
                  <p>
                    Filtering: {formatDisplayDate(startDate)} to{" "}
                    {formatDisplayDate(endDate)}
                  </p>
                ) : (
                  <p>Select both dates to apply filter</p>
                )}
              </div>
            )}

            {/* Sample date ranges for testing */}
            <div className="pt-2 border-t border-slate-700">
              <p className="text-xs text-slate-400 mb-2">Test Date Ranges:</p>
              <div className="grid grid-cols-2 gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStartDate(
                      parse("01-Jan-2024", "dd-MMM-yyyy", new Date()),
                    );
                    setEndDate(parse("31-Mar-2024", "dd-MMM-yyyy", new Date()));
                  }}
                  className="text-xs h-7 bg-slate-800 hover:bg-slate-700"
                >
                  Q1 2024
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStartDate(
                      parse("01-Apr-2024", "dd-MMM-yyyy", new Date()),
                    );
                    setEndDate(parse("30-Jun-2024", "dd-MMM-yyyy", new Date()));
                  }}
                  className="text-xs h-7 bg-slate-800 hover:bg-slate-700"
                >
                  Q2 2024
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStartDate(
                      parse("01-Oct-2023", "dd-MMM-yyyy", new Date()),
                    );
                    setEndDate(parse("31-Dec-2023", "dd-MMM-yyyy", new Date()));
                  }}
                  className="text-xs h-7 bg-slate-800 hover:bg-slate-700"
                >
                  Q4 2023
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStartDate(
                      parse("01-Jan-2024", "dd-MMM-yyyy", new Date()),
                    );
                    setEndDate(parse("01-Jul-2024", "dd-MMM-yyyy", new Date()));
                  }}
                  className="text-xs h-7 bg-slate-800 hover:bg-slate-700"
                >
                  H1 2024
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  // Rest of your existing file handling functions...
  const handleFiles = async (files) => {
    // Your existing handleFiles implementation
  };

  const uploadSingleFile = async (fileObj) => {
    // Your existing uploadSingleFile implementation
  };

  const simulateProgress = (id) => {
    // Your existing simulateProgress implementation
  };

  const fetchFromQuery = async (inputMessage) => {
    // Your existing fetchFromQuery implementation
  };

  const extractDocumentDetails = async (id) => {
    // Your existing extractDocumentDetails implementation
  };

  const fetchDataFromUpload = async () => {
    // Your existing fetchDataFromUpload implementation
  };

  const startStatusPolling = (documentId) => {
    // Your existing startStatusPolling implementation
  };

  const fetchStatus = async (id) => {
    // Your existing fetchStatus implementation
  };

  const getCategory = (type) => {
    // Your existing getCategory implementation
    if (type.startsWith("image/")) return "image";
    if (type.startsWith("video/")) return "video";
    if (type.startsWith("audio/")) return "audio";
    if (type.includes("pdf")) return "pdf";
    if (type.includes("word") || type.includes("document")) return "doc";
    if (type.includes("excel") || type.includes("sheet")) return "sheet";
    if (type.includes("zip") || type.includes("rar")) return "archive";
    if (type.includes("javascript") || type.includes("json")) return "code";
    return "other";
  };

  const getIcon = (type) => {
    const c = getCategory(type);
    const map = {
      image: ImageIcon,
      video: Video,
      audio: Music,
      pdf: FileText,
      doc: FileText,
      sheet: FileSpreadsheet,
      archive: FileArchive,
      code: FileCode,
      other: File,
    };
    return map[c] || File;
  };

  const getColor = (type) => {
    const c = getCategory(type);
    const map = {
      image: "from-fuchsia-500 to-pink-600",
      video: "from-violet-500 to-purple-600",
      audio: "from-cyan-500 to-blue-600",
      pdf: "from-rose-500 to-red-600",
      doc: "from-sky-500 to-blue-600",
      sheet: "from-emerald-500 to-green-600",
      archive: "from-amber-500 to-yellow-600",
      code: "from-indigo-500 to-violet-600",
      other: "from-slate-500 to-gray-600",
    };
    return map[c] || "from-gray-600 to-slate-700";
  };

  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(i ? 1 : 0)} ${
      ["B", "KB", "MB", "GB"][i]
    }`;
  };

  const addMessage = (text, sender) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text,
        sender,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [chatMessages]);

  useEffect(() => {
    return () => {
      if (statusIntervalRef.current) {
        clearInterval(statusIntervalRef.current);
      }
    };
  }, []);

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    addMessage(newMessage, "user");
    const userMessage = newMessage;
    setNewMessage("");

    const hasCompletedDocuments = allDocuments && allDocuments.length > 0;

    if (hasCompletedDocuments) {
      setTimeout(() => {
        fetchFromQuery(userMessage);
      }, 700);
    } else {
      setTimeout(() => {
        addMessage(
          "I need to process your documents first before I can search through them. Please upload and wait for processing to complete.",
          "bot",
        );
      }, 700);
    }
  };

  const hasFiles = uploadedFiles.length > 0;
  const isUploadInProgress = currentUploadingId !== null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white pb-10">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-purple-700/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-700/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-5 lg:px-6 pt-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg shadow-purple-500/30">
              <Cloud className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Cloud<span className="text-white">Vault</span>
            </h1>
          </div>
          <p className="text-xs text-slate-300 max-w-xl mx-auto">
            Secure file upload • AI organization • End-to-end encryption
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Total documents in vault: {filteredDocuments.length}
          </p>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-bold">All Documents</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">
              Showing {filteredDocuments.length} of {staticDocuments.length}{" "}
              documents
            </span>
            <TimeRangeSelector2 />
          </div>
        </div>

        {/* Documents Table */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/70 rounded-2xl p-6 shadow-2xl shadow-black/40 mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">
                    File Name
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">
                    Type
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">
                    Size
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">
                    Upload Date
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.map((doc) => {
                  const Icon = getIcon(doc.type);
                  const color = getColor(doc.type);
                  return (
                    <tr
                      key={doc.id}
                      className="border-b border-slate-800/30 hover:bg-slate-800/20 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{doc.name}</p>
                            <p className="text-xs text-slate-400">
                              ID: {doc.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 text-xs bg-slate-800/50 rounded capitalize">
                          {doc.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {formatSize(doc.size)}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-300">
                        {doc.upload_date}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 text-xs rounded ${
                            doc.status === "completed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Filter Status */}
          {(filterStartDate || filterEndDate) && (
            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-sm text-blue-300">
                Filtered by date range: {filterStartDate || "Any"} to{" "}
                {filterEndDate || "Any"}
                {filterStartDate && filterEndDate && (
                  <span className="ml-2 text-xs text-blue-400">
                    ({filteredDocuments.length} documents match)
                  </span>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* LEFT — Upload Area */}
          <div>
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/70 rounded-2xl p-6 shadow-2xl shadow-black/40">
              <h2 className="text-xl font-bold mb-5 flex items-center gap-2.5">
                <Upload className="text-blue-400 w-5 h-5" /> Upload Files
                {isUploadInProgress && (
                  <span className="ml-2 px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded-md animate-pulse">
                    Uploading...
                  </span>
                )}
              </h2>

              <label
                htmlFor="file-upload"
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isUploadInProgress) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (!isUploadInProgress) {
                    handleFiles(Array.from(e.dataTransfer.files));
                  }
                }}
                className={`
                  relative block w-full h-56 border-2 border-dashed rounded-xl transition-all cursor-pointer
                  ${
                    isUploadInProgress
                      ? "border-slate-600 cursor-not-allowed opacity-70"
                      : isDragging
                        ? "border-blue-500 bg-blue-950/30 scale-[1.01]"
                        : "border-slate-700 hover:border-blue-600/50 hover:bg-slate-800/20"
                  }
                `}
              >
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (!isUploadInProgress) {
                      handleFiles(Array.from(e.target.files));
                    }
                  }}
                  disabled={isUploadInProgress}
                  className="hidden"
                />

                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  {isUploadInProgress ? (
                    <>
                      <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mb-3" />
                      <p className="text-base font-medium">Uploading file...</p>
                      <p className="text-xs text-slate-500 mt-1.5">
                        Please wait for the current upload to complete
                      </p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-14 h-14 text-slate-400 mb-3" />
                      <p className="text-base font-medium">
                        {isDragging ? "Drop files here" : "Click or drag files"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1.5">
                        Files upload automatically one at a time
                      </p>
                    </>
                  )}
                </div>
              </label>

              {hasFiles && (
                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xl font-bold">{uploadedFiles.length}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Files</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">
                      {formatSize(
                        uploadedFiles.reduce((a, b) => a + b.size, 0),
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Total</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-emerald-400">
                      {
                        uploadedFiles.filter((f) => f.status === "uploaded")
                          .length
                      }
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Uploaded
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Upload Status Indicator */}
            {isUploadInProgress && (
              <div className="mt-4 p-4 bg-slate-800/30 border border-slate-700/50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">Current Upload</p>
                  <span className="text-xs text-blue-400 animate-pulse">
                    In Progress
                  </span>
                </div>
                {uploadedFiles.find((f) => f.id === currentUploadingId) && (
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg bg-gradient-to-br ${
                        uploadedFiles.find((f) => f.id === currentUploadingId)
                          .color
                      } flex items-center justify-center`}
                    >
                      {(() => {
                        const Icon = uploadedFiles.find(
                          (f) => f.id === currentUploadingId,
                        ).icon;
                        return <Icon className="w-5 h-5 text-white" />;
                      })()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium truncate">
                        {
                          uploadedFiles.find((f) => f.id === currentUploadingId)
                            .name
                        }
                      </p>
                      <div className="w-full bg-slate-700/50 rounded-full h-2 mt-1">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              uploadProgress[currentUploadingId] || 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT — AI Chat */}
          <div>
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/70 rounded-2xl flex flex-col h-[68vh] shadow-2xl shadow-black/40 overflow-hidden">
              <div className="p-5 bg-gradient-to-r from-purple-950/50 to-pink-950/30 border-b border-slate-700/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                    <Bot size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base">AI Assistant</h3>
                    <p className="text-xs text-purple-200/90 flex items-center gap-1.5 mt-0.5">
                      <Sparkles size={13} /> Online
                    </p>
                  </div>
                </div>
              </div>

              <div
                ref={chatRef}
                className="flex-1 p-5 overflow-y-auto space-y-4 bg-black/15"
              >
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.sender === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] flex items-end gap-2 ${
                        msg.sender === "user" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <div
                        className={`
                        w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm
                        ${
                          msg.sender === "user"
                            ? "bg-blue-600"
                            : "bg-gradient-to-br from-purple-600 to-pink-600"
                        }
                      `}
                      >
                        {msg.sender === "user" ? (
                          <User size={16} />
                        ) : (
                          <Bot size={16} />
                        )}
                      </div>
                      <div
                        className={`
                        px-3.5 py-2.5 rounded-xl text-sm leading-relaxed
                        ${
                          msg.sender === "user"
                            ? "bg-blue-600/20 border border-blue-500/25 rounded-br-none"
                            : "bg-purple-600/20 border border-purple-500/25 rounded-bl-none"
                        }
                      `}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-slate-700/50 bg-slate-950/30">
                <form onSubmit={handleChatSubmit} className="flex gap-2.5">
                  <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Ask anything about your files..."
                    className="flex-1 bg-slate-800/60 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="px-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    <Send size={17} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* File List Display */}
        {hasFiles && (
          <div className="mt-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/70 rounded-2xl p-6 shadow-2xl shadow-black/40">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" /> Uploaded Files (
              {uploadedFiles.length})
            </h3>
            <div className="space-y-3">
              {uploadedFiles.map((file) => {
                const Icon = file.icon;
                return (
                  <div
                    key={file.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      file.status === "uploaded"
                        ? "border-emerald-500/30 bg-emerald-950/10"
                        : file.status === "uploading"
                          ? "border-blue-500/30 bg-blue-950/10"
                          : file.status === "error"
                            ? "border-red-500/30 bg-red-950/10"
                            : "border-slate-700/50 bg-slate-800/20"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${file.color} flex items-center justify-center`}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{file.name}</p>
                        <p className="text-xs text-slate-400">
                          {formatSize(file.size)} • {file.category}
                        </p>
                        {file.status === "uploading" && (
                          <p className="text-xs text-blue-400 mt-1">
                            Uploading...
                          </p>
                        )}
                        {file.status === "uploaded" && (
                          <p className="text-xs text-emerald-400 mt-1">
                            Uploaded ✓
                          </p>
                        )}
                        {file.status === "error" && (
                          <p className="text-xs text-red-400 mt-1">Failed</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {file.status === "uploading" && (
                        <>
                          <div className="w-24 bg-slate-700/50 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${uploadProgress[file.id] || 0}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-blue-400">
                            {Math.round(uploadProgress[file.id] || 0)}%
                          </span>
                        </>
                      )}
                      {file.status === "uploaded" && (
                        <span className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-300 rounded-md flex items-center gap-1">
                          <CheckCircle size={12} /> Done
                        </span>
                      )}
                      {file.status === "error" && (
                        <span className="px-2 py-1 text-xs bg-red-500/20 text-red-300 rounded-md">
                          Failed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Success Modal */}
        <Dialog.Root
          open={showSuccessDialog}
          onOpenChange={setShowSuccessDialog}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" />
            <Dialog.Content className="fixed inset-0 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-700/70 rounded-2xl p-8 max-w-md w-full shadow-2xl shadow-purple-900/30 text-center"
              >
                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-emerald-500/15 flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-white">
                  Upload Successful!
                </h2>
                <p className="text-slate-300 mb-4 text-sm">
                  Your file has been securely uploaded to the cloud
                </p>
                {responseCode && (
                  <p className="text-white text-xs mb-4 p-2 bg-slate-800/50 rounded">
                    Document ID: {responseCode}
                  </p>
                )}
                <p className="text-slate-300 mb-6 text-sm">
                  Processing will continue in the background
                </p>
                <Dialog.Close asChild>
                  <button className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl font-semibold hover:brightness-110 transition-all shadow-lg text-sm">
                    Close
                  </button>
                </Dialog.Close>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
};

export default UploadManagement;

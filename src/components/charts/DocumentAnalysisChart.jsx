import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip as FormateTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import ChartDetails from "@/pages/ChartDetails";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Activity,
  AreaChart as AreaChartIcon,
  BarChart3,
  ChartBar,
  ChartBarStacked,
  ChartColumnStacked,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FilterIcon,
  FileText,
  Maximize,
  Palette,
  PieChart as PieChartIcon,
  Settings,
  Settings2,
  Table,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Funnel,
  FunnelChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CustomPagination from "../TableStructure/CustomPagination";
import ExcelFilter from "../TableStructure/ExcelFilter";
import TableListToolBar from "../TableStructure/TableListToolBar";
import { Switch } from "../ui/switch";
import { useNavigate } from "react-router-dom";

export function DocumentAnalysisChart({
  filteredData,
  DashBoardID = "1",
  ChartNo = "1",
  chartTitle = "Chart",
  chartTypes = "bar",
  chartXAxis = "",
  chartYAxis = "",
  chartFilter = "",
  chartFilterDisplay = "",
  chartDataFromBot = [],
  eventHeadersFromBot = [],
  eventDatasFromBot = [],
  selectedLayoutsFromBot = [],
  aiFilterFromBot = "",
}) {
  console.log("chartDataFromBot", chartDataFromBot);
  const { userData } = useAuth();
  const tableRef = useRef(null);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [displayFormat, setDisplayFormat] = useState("D"); // D: Default, K: Thousands, M: Millions
  const [selectedXAxes, setSelectedXAxes] = useState([]);
  const [selectedYAxes, setSelectedYAxes] = useState([]);
  const [textFields, setTextFields] = useState([]);
  const [numericFields, setNumericFields] = useState([]);
  const [yAxisAggregations, setYAxisAggregations] = useState({});
  const [showCurrency, setShowCurrency] = useState(false);
  const [openSumPopup, setOpenSumPopup] = useState(false);
  // Chart type selection - Added pie and donut
  const [chartType, setChartType] = useState(chartTypes); // bar, horizontalBar, line, area, pie, donut
  const [customTitle, setCustomTitle] = useState(chartTitle);
  const [chartFilterState, setChartFilterState] = useState(chartFilter);
  const [chartFilterDisplayState, setChartFilterDisplayState] =
    useState(chartFilterDisplay);
  const [dbData, setDbData] = useState([]);
  // Enhanced chart options
  const [showDataLabels, setShowDataLabels] = useState(true);
  const [dataLabelPosition, setDataLabelPosition] = useState("top"); // top, inside, outside, center
  const [chartHeight, setChartHeight] = useState(420);
  const [barRadius, setBarRadius] = useState(4);
  const [showGrid, setShowGrid] = useState(false);
  const [colorScheme, setColorScheme] = useState("default");
  const [showLegend, setShowLegend] = useState(true);
  const [legendPosition, setLegendPosition] = useState("bottom");
  const [barGap, setBarGap] = useState(4);
  const [fontSize, setFontSize] = useState(10);
  const [showTooltip, setShowTooltip] = useState(true);
  const [sortOrder, setSortOrder] = useState("none"); // none, asc, desc
  const [legendFontSize, setLegendFontSize] = useState(12);
  const [maxBarsToShow, setMaxBarsToShow] = useState();

  // Line/Area chart specific options
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [showDots, setShowDots] = useState(true);
  const [fillOpacity, setFillOpacity] = useState(0.6);
  const [curveType, setCurveType] = useState("monotone"); // monotone, linear, cardinal

  // Pie/Donut chart specific options
  const [pieOuterRadius, setPieOuterRadius] = useState(100);
  const [pieInnerRadius, setPieInnerRadius] = useState(0); // 0 for pie, >0 for donut
  const [showPieLabels, setShowPieLabels] = useState(true);
  const [pieStartAngle, setPieStartAngle] = useState(0);
  const [pieEndAngle, setPieEndAngle] = useState(360);

  const [funnelWidth, setFunnelWidth] = useState(80); // Width percentage
  const [showFunnelLabels, setShowFunnelLabels] = useState(true);
  const [funnelLabelPosition, setFunnelLabelPosition] = useState("inside"); // inside, outside

  const [selectedRangeField, setSelectedRangeField] = useState("");
  const [rangeMin, setRangeMin] = useState(0);
  const [rangeMax, setRangeMax] = useState(100000);

  const [selectedCategories, setSelectedCategories] = useState({}); // Object to track selected values per field
  const [availableCategories, setAvailableCategories] = useState({}); // Object to store unique values per field
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const [isTableDialogOpen, setIsTableDialogOpen] = useState(false);
  const [showFullChart, setShowFullChart] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  const [tempRangeMin, setTempRangeMin] = useState(rangeMin.toFixed(0));
  const [tempRangeMax, setTempRangeMax] = useState(rangeMax.toFixed(0));

  const [openChartDialog, setOpenChartDialog] = useState(false);
  const [selectedChartData, setSelectedChartData] = useState(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [aiFilter, setAiFilter] = useState("");

  const [chartNoai, setChartNoai] = useState(null);
  const [chartTitleai, setChartTitleai] = useState("");

  const [isFilterDisplayDialogOpen, setIsFilterDisplayDialogOpen] =
    useState(false);
  const [filterFormData, setFilterFormData] = useState({});

  const [showFullTableData, setShowFullTableData] = useState(false);
  const [fullTableData, setFullTableData] = useState([]);
  const [isLoadingFullData, setIsLoadingFullData] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFullScreenSettings, setShowFullScreenSettings] = useState(false);

  // Table fetching with filteration
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [currentTablePage, setCurrentTablePage] = useState(1);
  const [tableItemsPerPage, setTableItemsPerPage] = useState(10);
  const [allColumns, setAllColumns] = useState([]);
  const [aiFilterExpression, setAiFilterExpression] = useState(aiFilterFromBot);
  const [aiDataFromChat, setAiDataFromChat] = useState(chartDataFromBot);

  const staticColors = [
    "#85C1E9",
    "#82E0AA",
    "#F9E79F",
    "#A9DFBF",
    "#F5B7B1",
    "#AED6F1",
    "#E8DAEF",
    "#FAD7A0",
    "#ABEBC6",
    "#F5B041",
    "#48C9B0",
    "#AF7AC5",
    "#F8C471",
    "#52BE80",
    "#E74C3C",
    "#3498DB",
    "#9B59B6",
    "#F1948A",
    "#4ECDC4",
    "#96CEB4",
    "#98D8C8",
  ];

  // Initialize with provided data only
  useEffect(() => {
    setIsLoading(true);

    // Use only the provided data from backend
    const data = Array.isArray(chartDataFromBot) ? chartDataFromBot : [];

    // Set initial data
    setTasks(data);
    setFullTableData(data);

    // Auto-detect field types
    if (data.length > 0) {
      const sampleData = data[0];
      const allFields = Object.keys(sampleData);

      const textFieldsList = [];
      const numericFieldsList = [];

      allFields.forEach((field) => {
        if (isNumericField(field, sampleData)) {
          numericFieldsList.push(field);
        } else {
          textFieldsList.push(field);
        }
      });

      setTextFields(textFieldsList);
      setNumericFields(numericFieldsList);

      // Set default axes from props
      if (chartXAxis && textFieldsList.includes(chartXAxis)) {
        setSelectedXAxes([chartXAxis]);
      } else if (textFieldsList.length > 0) {
        setSelectedXAxes([textFieldsList[0]]);
      }

      if (chartYAxis && numericFieldsList.includes(chartYAxis)) {
        setSelectedYAxes([chartYAxis]);
      } else if (numericFieldsList.length > 0) {
        setSelectedYAxes([numericFieldsList[0]]);
      }
    }

    setIsLoading(false);
  }, [chartDataFromBot, chartXAxis, chartYAxis]);

  // Table filtering and state management functions
  const getColumnValues = (data) => {
    const values = {};
    if (data.length === 0) return values;

    // Get columns based on current view
    const columns = showFullTableData
      ? Object.keys(data[0] || {})
      : [...selectedXAxes, ...selectedYAxes];

    // Make sure we only include valid columns
    const validColumns = columns.filter((col) => col && col.trim() !== "");

    validColumns.forEach((col) => {
      const uniqueValues = new Set();
      data.forEach((row) => {
        if (
          row &&
          row[col] !== undefined &&
          row[col] !== null &&
          row[col] !== ""
        ) {
          uniqueValues.add(String(row[col]).trim());
        }
      });
      values[col] = Array.from(uniqueValues).sort((a, b) => {
        // Sort numerically if possible
        const aNum = parseFloat(a);
        const bNum = parseFloat(b);
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
        return String(a).localeCompare(String(b));
      });
    });

    return values;
  };

  const filterData = (data, columnFilters, globalFilter) => {
    let filtered = [...data];

    // Apply column filters
    columnFilters.forEach((filter) => {
      filtered = filtered.filter((row) => {
        const cellValue = row[filter.id];
        if (filter.value && Array.isArray(filter.value)) {
          return filter.value.includes(cellValue);
        }
        return true;
      });
    });

    // Apply global search
    if (globalFilter.trim()) {
      const searchTerm = globalFilter.toLowerCase();
      filtered = filtered.filter((row) => {
        return Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchTerm),
        );
      });
    }

    return filtered;
  };

  const clearAllFilters = () => {
    setColumnFilters([]);
    setGlobalFilter("");
    setSelectedRows(new Set());
  };

  const getTableData = () => {
    return showFullTableData ? fullTableData : tasks;
  };

  // Get filtered data for display
  const filteredTableData = filterData(
    getTableData(),
    columnFilters,
    globalFilter,
  );

  // Get column values for filters
  const columnValues = getColumnValues(getTableData());

  // Calculate pagination
  const startIndex = (currentTablePage - 1) * tableItemsPerPage;
  const endIndex = startIndex + tableItemsPerPage;
  const paginatedData = filteredTableData.slice(startIndex, endIndex);

  // Initialize visible columns
  useEffect(() => {
    if (showFullTableData && fullTableData.length > 0) {
      const columns = Object.keys(fullTableData[0] || {});
      setAllColumns(columns);
      setVisibleColumns(columns);
    } else if (tasks.length > 0) {
      const columns = [...selectedXAxes, ...selectedYAxes];
      setAllColumns(columns);
      setVisibleColumns(columns);
    }
  }, [showFullTableData, fullTableData, tasks, selectedXAxes, selectedYAxes]);

  useEffect(() => {
    setTempRangeMin(rangeMin.toFixed(0));
    setTempRangeMax(rangeMax.toFixed(0));
  }, [rangeMin, rangeMax]);

  // Detect field type automatically
  const detectFieldType = (value) => {
    if (!value) return "text";

    const dateRegex = /^\d{1,2}-[A-Za-z]{3}-\d{2,4}$/;
    if (dateRegex.test(value)) return "date";

    if (!isNaN(Number(value))) return "number";

    return "text";
  };

  // Convert DD-MMM-YYYY → HTML YYYY-MM-DD
  const toHtmlDate = (dateStr) => {
    if (!dateStr) return "";

    const months = {
      jan: "01",
      feb: "02",
      mar: "03",
      apr: "04",
      may: "05",
      jun: "06",
      jul: "07",
      aug: "08",
      sep: "09",
      oct: "10",
      nov: "11",
      dec: "12",
    };

    const [d, m, y] = dateStr.toLowerCase().split("-");
    return `${y}-${months[m]}-${d.padStart(2, "0")}`;
  };

  const parseFilterString = (filterString) => {
    if (!filterString) return [];

    const operators = [">=", "<=", "!=", "=", "<", ">", " like "];

    return filterString
      .split(/ and /i)
      .map((condition) => {
        let operatorFound = operators.find((op) =>
          condition.toLowerCase().includes(op.trim()),
        );
        if (!operatorFound) return null;

        let [field, value] = condition.split(operatorFound);

        field = field.trim();
        operatorFound = operatorFound.trim();
        value = value.trim().replace(/^'|'$/g, "");

        let type = detectFieldType(value);

        // Convert date into HTML-friendly value
        if (type === "date") {
          value = toHtmlDate(value);
        }

        return { field, operator: operatorFound, value, type };
      })
      .filter(Boolean);
  };

  const buildFilterDisplay = (filterString) => {
    if (!filterString) return [];

    const operators = [">=", "<=", "!=", "=", "<", ">", " like "];

    return filterString
      .split(/ and /i)
      .map((condition) => {
        let operatorFound = operators.find((op) =>
          condition.toLowerCase().includes(op.trim()),
        );
        if (!operatorFound) return null;

        // Split into left and right of operator
        const [left, rawValue] = condition.split(operatorFound);
        let field = left.trim();
        let value = rawValue.trim();

        // Extract nationality prefix if present (e.g., 'PAKISTAN' from "'PAKISTAN' Nationalities Earning")
        const prefixMatch = field.match(/^'([^']*)'\s*/);
        const nationalityPrefix = prefixMatch ? prefixMatch[1] : null;

        // Remove quotes from field name if present (e.g., 'Indian' Nationalities Earning)
        field = field.replace(/^'[^']*'\s*/, "").trim();

        // Remove quotes from value if present
        value = value.replace(/^'|'$/g, "");

        // Detect type
        let type = detectFieldType(value);

        // Convert date format for HTML input
        if (type === "date") {
          value = toHtmlDate(value);
        }

        return {
          field,
          operator: operatorFound.trim(),
          value,
          type,
          nationalityPrefix,
        };
      })
      .filter(Boolean);
  };

  const parsedFilters = parseFilterString(chartFilterState);
  const parsedFiltersDisplay = buildFilterDisplay(chartFilterDisplayState);

  // Initialize formData from BOTH parsedFilters and parsedFiltersDisplay
  const [formData, setFormData] = useState(() => {
    const data = {};

    // First, populate from parsedFilters (for the actual filter state)
    parsedFilters.forEach((f) => {
      data[f.field] = f.value;
    });

    // Then, also include fields from parsedFiltersDisplay if not already present
    parsedFiltersDisplay.forEach((f) => {
      if (!(f.field in data)) {
        data[f.field] = f.value;
      }
    });

    return data;
  });

  const fetchFullTableData = useCallback(async () => {
    setIsLoadingFullData(true);

    // Use provided data
    const data = Array.isArray(chartDataFromBot) ? chartDataFromBot : [];
    setFullTableData(data);
    setShowFullTableData(true);

    setIsLoadingFullData(false);
  }, [chartDataFromBot]);

  const currencySymbol = userData?.companyCurrSymbol || "$";

  const formatFieldName = (fieldName) => {
    return fieldName
      .replace(/[_-]/g, " ")
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  const isNumericField = (fieldName, sampleData) => {
    const value = sampleData[fieldName];
    if (value === null || value === undefined || value === "") return false;

    // Check if value is already a number
    if (typeof value === "number") return true;

    // Check if value can be converted to a number
    if (typeof value === "string") {
      // Check for numeric strings (including integers and floats)
      const numValue = Number(value);
      return !isNaN(numValue) && isFinite(numValue) && value.trim() !== "";
    }

    return false;
  };

  // Fix: Separate reset logic to avoid clearing axes on every data update
  useEffect(() => {
    if (DashBoardID && ChartNo) {
      setSelectedXAxes([]);
      setSelectedYAxes([]);
    }
  }, [DashBoardID, ChartNo]);

  useEffect(() => {
    if (DashBoardID && ChartNo) {
      // Use provided data only
      setIsLoading(true);
      const data = Array.isArray(chartDataFromBot) ? chartDataFromBot : [];
      setTasks(data);
      setIsLoading(false);
    }
  }, [
    DashBoardID,
    ChartNo,
    chartXAxis,
    chartYAxis,
    chartTitle,
    chartFilter,
    chartDataFromBot,
  ]);

  useEffect(() => {
    if (chartTypes) {
      setChartType(chartTypes);
    }
  }, [chartTypes]);

  // Update inner radius when chart type changes
  useEffect(() => {
    if (chartType === "donut") {
      setPieInnerRadius(40); // Set default inner radius for donut
    } else if (chartType === "pie") {
      setPieInnerRadius(0); // No inner radius for pie
    }
  }, [chartType]);

  useEffect(() => {
    if (selectedYAxes.length > 0) {
      // Automatically set the first Y-axis field as the range field
      const firstYField = selectedYAxes[0];
      setSelectedRangeField(firstYField);

      // Auto-calculate range when field is set
      if (tasks.length > 0) {
        const values = tasks
          .map((task) => parseFloat(task[firstYField]) || 0)
          .filter((v) => !isNaN(v));
        if (values.length > 0) {
          const min = Math.min(...values);
          const max = Math.max(...values);
          setRangeMin(min);
          setRangeMax(max);
        }
      }
    } else {
      // Clear range field when no Y-axes selected
      setSelectedRangeField("");
    }
  }, [selectedYAxes, tasks]);

  useEffect(() => {
    if (chartType === "stackedBar" || chartType === "horizontalStackedBar") {
      setDataLabelPosition("center");
    } else {
      setDataLabelPosition("top"); // or whatever your default should be
    }
  }, [chartType]);

  const [isDragging, setIsDragging] = useState({ min: false, max: false });
  const sliderRef = useRef(null);

  // Add these helper functions
  const dataMin = tasks.length > 0 ? 0 : 0;

  const dataMax = tasks.length > 0 ? 0 : 100;

  const valueToPercent = (value) => {
    if (dataMax === dataMin) return 50;
    return ((value - dataMin) / (dataMax - dataMin)) * 100;
  };

  const getValueFromPosition = useCallback(
    (clientX) => {
      if (!sliderRef.current) return dataMin;

      const rect = sliderRef.current.getBoundingClientRect();
      const percent = Math.max(
        0,
        Math.min(100, ((clientX - rect.left) / rect.width) * 100),
      );
      return dataMin + (percent / 100) * (dataMax - dataMin);
    },
    [dataMin, dataMax],
  );

  const handleMouseDown = (type) => (e) => {
    e.preventDefault();
    setIsDragging({ ...isDragging, [type]: true });
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDragging.min && !isDragging.max) return;

      const newValue = getValueFromPosition(e.clientX);

      if (isDragging.min) {
        const maxAllowed = rangeMax - (dataMax - dataMin) * 0.01;
        const adjustedValue = Math.max(dataMin, Math.min(newValue, maxAllowed));
        setRangeMin(Math.floor(adjustedValue));
      }

      if (isDragging.max) {
        const minAllowed = rangeMin + (dataMax - dataMin) * 0.01;
        const adjustedValue = Math.min(dataMax, Math.max(newValue, minAllowed));
        setRangeMax(Math.floor(adjustedValue));
      }
    },
    [isDragging, rangeMin, rangeMax, dataMin, dataMax, getValueFromPosition],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging({ min: false, max: false });
  }, []);

  // Add this useEffect for global event listeners
  useEffect(() => {
    if (isDragging.min || isDragging.max) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const getEffectiveChartType = () => {
    // If pie or donut chart has more than 1 Y-axis field, make it stacked
    if (
      (chartType === "pie" || chartType === "donut") &&
      selectedYAxes.length > 1
    ) {
      return chartType === "pie" ? "stackedPie" : "stackedDonut";
    }
    return chartType;
  };

  const fetchChartData = useCallback(
    async (userFilter) => {
      try {
        setIsLoading(true);

        // Use provided data only
        const res = Array.isArray(chartDataFromBot) ? chartDataFromBot : [];
        console.log("Using chart data from backend:", res);

        // Check if res is a valid array
        if (!Array.isArray(res) || res.length === 0) {
          console.warn("No data available");
          setTasks([]);
          return;
        }

        const sampleData = res[0];
        const allFields = Object.keys(sampleData);

        const textFieldsList = [];
        const numericFieldsList = [];

        allFields.forEach((field) => {
          if (isNumericField(field, sampleData)) {
            numericFieldsList.push(field);
          } else {
            textFieldsList.push(field);
          }
        });

        setTextFields(textFieldsList);
        setNumericFields(numericFieldsList);

        // Process X and Y axes
        const processedChartXAxis = chartXAxis?.includes(":")
          ? chartXAxis.split(":")[1].trim()
          : chartXAxis;

        const processedChartYAxis = chartYAxis?.includes(":")
          ? chartYAxis.split(":")[1].trim()
          : chartYAxis;

        const lowerTextFields = textFieldsList.map((f) => f.toLowerCase());
        const lowerNumericFields = numericFieldsList.map((f) =>
          f.toLowerCase(),
        );

        let finalXAxes = [...selectedXAxes];
        if (finalXAxes.length === 0) {
          if (
            processedChartXAxis &&
            lowerTextFields.includes(processedChartXAxis.toLowerCase())
          ) {
            const matchedXField = textFieldsList.find(
              (f) => f.toLowerCase() === processedChartXAxis.toLowerCase(),
            );
            finalXAxes = [matchedXField];
          } else if (textFieldsList.length > 0) {
            finalXAxes = [textFieldsList[0]];
          }
          setSelectedXAxes(finalXAxes);
        }

        let finalYAxes = [...selectedYAxes];
        if (finalYAxes.length === 0) {
          if (
            processedChartYAxis &&
            lowerNumericFields.includes(processedChartYAxis.toLowerCase())
          ) {
            const matchedYField = numericFieldsList.find(
              (f) => f.toLowerCase() === processedChartYAxis.toLowerCase(),
            );
            finalYAxes = [matchedYField];
          } else if (numericFieldsList.length > 0) {
            finalYAxes = [numericFieldsList[0]];
          }
          setSelectedYAxes(finalYAxes);
        }

        // Group data manually
        if (finalXAxes.length > 0 && finalYAxes.length > 0) {
          const groupedData = manualGroupData(
            res,
            finalXAxes,
            finalYAxes,
            yAxisAggregations,
          );
          console.log("Grouped chart data:", groupedData);

          if (Array.isArray(groupedData)) {
            setTasks(groupedData);
          } else {
            console.warn(
              "Grouped data is not an array. Falling back to raw data.",
            );
            setTasks(res);
          }
        } else {
          console.warn("X or Y axis not selected properly. Showing raw data.");
          setTasks(res);
        }
      } catch (error) {
        console.error("Failed to process chart data", error);
        setTasks([]);
      } finally {
        setIsLoading(false);
      }
    },
    [
      chartXAxis,
      chartYAxis,
      selectedXAxes,
      selectedYAxes,
      yAxisAggregations,
      chartDataFromBot,
    ],
  );

  // Manual grouping function
  const manualGroupData = (
    data,
    groupColumns,
    summaryColumns,
    aggregations,
  ) => {
    const grouped = {};

    data.forEach((item) => {
      // Create combined key from group columns
      const groupKey = groupColumns
        .map((col) => item[col] || "Unknown")
        .join(" | ");

      if (!grouped[groupKey]) {
        grouped[groupKey] = {
          combinedKey: groupKey,
          name: groupKey,
          ...groupColumns.reduce((acc, col) => {
            acc[col] = item[col] || "Unknown";
            return acc;
          }, {}),
        };

        // Initialize summary columns
        summaryColumns.forEach((col) => {
          grouped[groupKey][col] = 0;
        });
      }

      // Aggregate summary columns
      summaryColumns.forEach((col) => {
        const aggType = aggregations[col] || "SUM";
        const value = parseFloat(item[col]) || 0;

        if (aggType === "SUM") {
          grouped[groupKey][col] += value;
        } else if (aggType === "COUNT") {
          grouped[groupKey][col] += 1;
        } else if (aggType === "AVG") {
          // For average, we'll store sum and count separately and calculate later
          if (!grouped[groupKey][`${col}_sum`]) {
            grouped[groupKey][`${col}_sum`] = 0;
            grouped[groupKey][`${col}_count`] = 0;
          }
          grouped[groupKey][`${col}_sum`] += value;
          grouped[groupKey][`${col}_count`] += 1;
        }
      });
    });

    // Calculate averages if needed
    const result = Object.values(grouped).map((item) => {
      const newItem = { ...item };
      summaryColumns.forEach((col) => {
        const aggType = aggregations[col] || "SUM";
        if (aggType === "AVG") {
          const sum = newItem[`${col}_sum`] || 0;
          const count = newItem[`${col}_count`] || 1;
          newItem[col] = sum / count;
          // Remove temporary fields
          delete newItem[`${col}_sum`];
          delete newItem[`${col}_count`];
        }
      });
      return newItem;
    });

    return result;
  };

  useEffect(() => {
    if (
      DashBoardID &&
      ChartNo &&
      (selectedXAxes.length > 0 || selectedYAxes.length > 0)
    ) {
      fetchChartData();
    }
  }, [selectedXAxes, selectedYAxes]);

  const handleXAxisChange = (field, checked) => {
    if (checked) {
      setSelectedXAxes([...selectedXAxes, field]);
    } else {
      setSelectedXAxes(selectedXAxes.filter((f) => f !== field));
    }
  };

  const handleYAxisChange = (field, checked) => {
    if (checked) {
      setSelectedYAxes([...selectedYAxes, field]);
    } else {
      setSelectedYAxes(selectedYAxes.filter((f) => f !== field));
    }
  };

  useEffect(() => {
    if (DashBoardID && ChartNo && selectedYAxes.length > 0) {
      fetchChartData();
    }
  }, [yAxisAggregations]);

  const handleAggregationChange = (field, aggType) => {
    setYAxisAggregations((prev) => ({
      ...prev,
      [field]: aggType,
    }));
  };

  useEffect(() => {
    if (tasks.length > 0 && selectedXAxes.length > 0) {
      const categoriesPerField = {};
      const selectedPerField = {};

      selectedXAxes.forEach((xField) => {
        const uniqueValues = new Set();

        tasks.forEach((task) => {
          const value = task[xField] || "Unknown";
          uniqueValues.add(String(value));
        });

        const sortedValues = Array.from(uniqueValues).sort();
        categoriesPerField[xField] = sortedValues;

        // If no categories are selected for this field, select all by default
        if (
          !selectedCategories[xField] ||
          selectedCategories[xField].length === 0
        ) {
          selectedPerField[xField] = sortedValues;
        } else {
          // Filter out any previously selected values that no longer exist
          selectedPerField[xField] = selectedCategories[xField].filter((val) =>
            sortedValues.includes(val),
          );
        }
      });

      setAvailableCategories(categoriesPerField);
      setSelectedCategories(selectedPerField);
    } else {
      setAvailableCategories({});
      setSelectedCategories({});
    }
  }, [tasks, selectedXAxes]);

  // Add handlers for category filtering
  const handleCategoryChange = (field, value, checked) => {
    setSelectedCategories((prev) => {
      const fieldCategories = prev[field] || [];
      if (checked) {
        return { ...prev, [field]: [...fieldCategories, value] };
      } else {
        return { ...prev, [field]: fieldCategories.filter((v) => v !== value) };
      }
    });
  };

  const selectAllCategories = (field) => {
    setSelectedCategories((prev) => ({
      ...prev,
      [field]: [...(availableCategories[field] || [])],
    }));
  };

  const deselectAllCategories = (field) => {
    setSelectedCategories((prev) => ({
      ...prev,
      [field]: [],
    }));
  };

  const processChartData = () => {
    if (selectedXAxes.length === 0 || selectedYAxes.length === 0) return [];

    const grouped = {};

    tasks.forEach((task) => {
      // Apply range filter if a Y-axis field is selected for filtering
      if (selectedRangeField && selectedYAxes.includes(selectedRangeField)) {
        const fieldValue = parseFloat(task[selectedRangeField]) || 0;
        if (fieldValue < rangeMin || fieldValue > rangeMax) {
          return;
        }
      }

      // NEW: Apply category filter - check each X-axis field
      let shouldInclude = true;
      for (const xField of selectedXAxes) {
        const fieldValue = String(task[xField] || "Unknown");
        const selectedForField = selectedCategories[xField] || [];

        if (
          selectedForField.length > 0 &&
          !selectedForField.includes(fieldValue)
        ) {
          shouldInclude = false;
          break;
        }
      }

      if (!shouldInclude) {
        return; // Skip this record
      }

      // Create combined X-axis key from selected X fields (values only, no headers)
      const xKey = selectedXAxes
        .map((xField) => {
          const value = task[xField];
          return value || "Unknown";
        })
        .join(" | ");

      if (!grouped[xKey]) {
        grouped[xKey] = { combinedKey: xKey, name: xKey }; // Add 'name' for pie chart
        selectedYAxes.forEach((yField) => {
          grouped[xKey][yField] = 0;
        });
      }

      selectedYAxes.forEach((yField) => {
        const yValue = parseFloat(task[yField]) || 0;
        grouped[xKey][yField] += yValue;
      });
    });

    let processedData = Object.values(grouped);

    // Apply sorting
    if (sortOrder !== "none" && selectedYAxes.length > 0) {
      const primaryYField = selectedYAxes[0];
      processedData.sort((a, b) => {
        const valueA = a[primaryYField] || 0;
        const valueB = b[primaryYField] || 0;
        return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
      });
    }

    // Limit number of bars
    if (maxBarsToShow > 0) {
      processedData = processedData.slice(0, maxBarsToShow);
    }

    return processedData;
  };

  const chartData = (() => {
    const fullData = processChartData();
    if (showFullChart) return fullData; // Show all data
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return fullData.slice(startIndex, endIndex);
  })();

  // 3. Make sure this line comes AFTER the processChartData function:
  // const chartData = processChartData()

  const fullDataLength = processChartData().length;
  const totalPages = Math.ceil(fullDataLength / itemsPerPage);

  const calculateTotal = (field) => {
    const agg = yAxisAggregations[field] || "SUM";
    const values = processChartData()
      .map((item) => parseFloat(item[field]) || 0)
      .filter((v) => !isNaN(v));

    switch (agg) {
      case "AVG":
        return values.length > 0
          ? values.reduce((a, b) => a + b, 0) / values.length
          : 0;
      case "COUNT":
        return values.length;
      case "SUM":
      default:
        return values.reduce((a, b) => a + b, 0);
    }
    return total.toFixed(2);
  };

  const formatValue = (value, fieldName = "") => {
    if (typeof value !== "number") return value;

    const aggType = yAxisAggregations[fieldName] || "SUM";

    // Skip formatting for COUNT aggregation
    if (aggType === "COUNT") {
      return value.toLocaleString();
    }

    // Helper function to format numbers in Indian style (lakhs/crores system)
    const formatIndianNumber = (num) => {
      const isNegative = num < 0;
      const absNum = Math.abs(num);
      const numStr = absNum.toString();

      if (numStr.length <= 3) {
        return (isNegative ? "-" : "") + numStr;
      }

      const firstThree = numStr.slice(-3);
      let remainingStr = numStr.slice(0, -3);
      let formatted = firstThree;

      while (remainingStr.length > 0) {
        if (remainingStr.length <= 2) {
          formatted = remainingStr + "," + formatted;
          break;
        } else {
          const lastTwo = remainingStr.slice(-2);
          formatted = lastTwo + "," + formatted;
          remainingStr = remainingStr.slice(0, -2);
        }
      }

      return (isNegative ? "-" : "") + formatted;
    };

    const isINR = userData?.companyCurrIsIndianStandard === false;
    switch (displayFormat) {
      case "K":
        return isINR
          ? `${formatIndianNumber(Math.round(value / 1000))}k`
          : `${(value / 1000).toFixed(userData?.companyCurrDecimals || 0)}k`;
      case "M":
        return isINR
          ? `${formatIndianNumber(Math.round(value / 1_000_000))}M`
          : `${(value / 1_000_000).toFixed(
              userData?.companyCurrDecimals || 0,
            )}M`;
      default:
        return isINR
          ? `${formatIndianNumber(Math.round(value))}`
          : value.toLocaleString();
    }
  };

  const [customColors, setCustomColors] = useState([
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#f97316",
  ]);

  const [showCustomColorPicker, setShowCustomColorPicker] = useState(false);
  const getColorSchemes = () => {
    const schemes = {
      default: staticColors, // Use static colors for default
      ocean: [
        "#0ea5e9",
        "#06b6d4",
        "#0891b2",
        "#0e7490",
        "#155e75",
        "#164e63",
        "#1e40af",
        "#1d4ed8",
      ],
      forest: [
        "#16a34a",
        "#15803d",
        "#166534",
        "#14532d",
        "#65a30d",
        "#84cc16",
        "#a3e635",
        "#bef264",
      ],
      sunset: [
        "#f97316",
        "#ea580c",
        "#dc2626",
        "#b91c1c",
        "#991b1b",
        "#7c2d12",
        "#f59e0b",
        "#d97706",
      ],
      purple: [
        "#8b5cf6",
        "#7c3aed",
        "#6d28d9",
        "#5b21b6",
        "#4c1d95",
        "#a855f7",
        "#c084fc",
        "#ddd6fe",
      ],
      monochrome: [
        "#374151",
        "#4b5563",
        "#6b7280",
        "#9ca3af",
        "#d1d5db",
        "#e5e7eb",
        "#1f2937",
        "#111827",
      ],
      custom: customColors,
    };
    return schemes[colorScheme] || schemes.default;
  };

  // Function to update a specific custom color
  const updateCustomColor = (index, color) => {
    const newColors = [...customColors];
    newColors[index] = color;
    setCustomColors(newColors);
  };

  // Function to add a new custom color
  const addCustomColor = () => {
    if (customColors.length < 12) {
      setCustomColors([...customColors, "#000000"]);
    }
  };

  // Function to remove a custom color
  const removeCustomColor = (index) => {
    if (customColors.length > 1) {
      const newColors = customColors.filter((_, i) => i !== index);
      setCustomColors(newColors);
    }
  };

  const getFieldColor = (fieldIndex) => {
    const colors = getColorSchemes();
    return colors[fieldIndex % colors.length];
  };

  const getDataLabelPosition = () => {
    const positions = {
      top: "top",
      inside: "inside",
      outside: "outside",
      center: "center",
      bottom: "bottom",
    };
    return positions[dataLabelPosition] || "top";
  };

  const handleBarClick = (data, index, event) => {
    if (!data || !data.payload) return;

    const clickedData = data.payload;
    const selectedCategory = clickedData.combinedKey || clickedData.name;

    console.log("Bar clicked - Category:", selectedCategory);
    console.log("Clicked data:", clickedData);
    console.log("X-Axis fields:", selectedXAxes);
    console.log("Y-Axis fields:", selectedYAxes);

    // Set data for dialog instead of navigating
    setSelectedChartData({
      dashboardId: DashBoardID,
      chartNo: ChartNo,
      chartTitle: customTitle,
      selectedCategory: selectedCategory,
      xAxisFields: selectedXAxes,
      yAxisFields: selectedYAxes,
      filterContext: {
        rangeMin: rangeMin,
        rangeMax: rangeMax,
        selectedRangeField: selectedRangeField,
        selectedCategories: selectedCategories,
        displayFormat: displayFormat,
        currencySymbol: currencySymbol,
        companyCurrDecimals: userData?.companyCurrDecimals || 0,
        companyCurrIsIndianStandard: userData?.companyCurrIsIndianStandard,
      },
      clickedBarData: clickedData,
    });

    setOpenChartDialog(true);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!showTooltip || !active || !payload || !payload.length) return null;
    return (
      <div className="bg-white dark:bg-slate-800 p-3 border rounded-lg shadow-lg max-w-xs">
        <p className="font-medium mb-2 text-sm break-words">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm">
            <span style={{ color: entry.color }}>●</span>
            {` ${formatFieldName(entry.dataKey || entry.name)}: ${formatValue(
              entry.value,
              entry.dataKey || entry.name,
            )}`}
          </p>
        ))}
      </div>
    );
  };

  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    outerRadius,
    percent,
    name,
  }) => {
    if (!showPieLabels) return null;

    // Hide very small labels
    if (percent < 0.01) return null;

    const RADIAN = Math.PI / 180;

    // Increased distance to avoid overlap
    const radius = outerRadius + 55;

    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    // Auto-size text
    const fontSize = percent < 0.05 ? 10 : 12;

    return (
      <text
        x={x}
        y={y}
        fontSize={fontSize}
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        className="fill-foreground"
      >
        {`${name.substring(0, 10)}...: ${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  const exportChartData = () => {
    const csvContent = [
      // Headers
      ["Category", ...selectedYAxes.map(formatFieldName)].join(","),
      // Data rows
      ...chartData.map((row) =>
        [
          row.combinedKey,
          ...selectedYAxes.map((field) => row[field] || 0),
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${customTitle.replace(/\s+/g, "_")}_data.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      const chartElement = document.querySelector(
        `#chart-container-${ChartNo}`,
      );
      if (!chartElement) {
        console.error("Chart element not found");
        setIsGeneratingPDF(false);
        return;
      }

      // Get user data from localStorage
      const userData =
        JSON.parse(localStorage.getItem("userData")) ||
        JSON.parse(sessionStorage.getItem("userData"));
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

      // Create a temporary container with fixed dimensions
      const tempContainer = document.createElement("div");
      tempContainer.style.width = "1000px";
      tempContainer.style.padding = "20px";
      tempContainer.style.paddingTop = "10px";
      tempContainer.style.backgroundColor = "white";
      tempContainer.style.boxSizing = "border-box";
      tempContainer.style.position = "fixed";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "0";
      tempContainer.style.color = "#000000";
      tempContainer.style.fontFamily = "Arial, sans-serif";

      // Create header container with three columns
      const header = document.createElement("div");
      header.style.display = "flex";
      header.style.justifyContent = "space-between";
      header.style.alignItems = "flex-start";
      header.style.marginBottom = "20px";
      header.style.borderBottom = "1px solid #ddd";
      header.style.paddingBottom = "15px";

      // Left column - Company logo and details
      const leftColumn = document.createElement("div");
      leftColumn.style.flex = "0 0 auto";
      leftColumn.style.display = "flex";
      leftColumn.style.alignItems = "flex-start";

      // Company logo
      if (companyLogoData) {
        const companyLogo = document.createElement("img");
        companyLogo.src = companyLogoData;
        companyLogo.style.width = "100px";
        companyLogo.style.height = "80px";
        companyLogo.style.objectFit = "cover";
        leftColumn.appendChild(companyLogo);
      }

      // Company details container
      const companyDetailsContainer = document.createElement("div");
      companyDetailsContainer.style.display = "flex";
      companyDetailsContainer.style.flexDirection = "column";

      const companyTitle = document.createElement("h3");
      companyTitle.textContent = userData?.companyName || "N/A";
      companyTitle.style.fontSize = "18px";
      companyTitle.style.fontWeight = "bold";
      companyTitle.style.marginBottom = "5px";
      companyTitle.style.color = "#1e40af";

      const companyAddress = document.createElement("div");
      companyAddress.innerHTML = `Company Address: ${
        userData?.companyAddress || "N/A"
      }<br>`;
      companyAddress.style.fontSize = "13px";
      companyAddress.style.lineHeight = "1.4";
      companyAddress.style.marginBottom = "5px";

      const companyContact = document.createElement("div");
      companyContact.innerHTML = `Email: ${userData?.userEmail || "N/A"}<br>`;
      companyContact.style.fontSize = "13px";
      companyContact.style.lineHeight = "1.4";

      companyDetailsContainer.appendChild(companyTitle);
      companyDetailsContainer.appendChild(companyAddress);
      companyDetailsContainer.appendChild(companyContact);
      leftColumn.appendChild(companyDetailsContainer);

      header.appendChild(leftColumn);

      // Middle column - PDF title (centered)
      const middleColumn = document.createElement("div");
      middleColumn.style.flex = "1";
      middleColumn.style.textAlign = "center";
      middleColumn.style.display = "flex";
      middleColumn.style.flexDirection = "column";
      middleColumn.style.alignItems = "center";
      middleColumn.style.justifyContent = "center";

      const pdfTitle = document.createElement("h3");
      pdfTitle.textContent = "HR Overview";
      pdfTitle.style.fontSize = "22px";
      pdfTitle.style.fontWeight = "bold";
      pdfTitle.style.marginBottom = "5px";
      pdfTitle.style.color = "black";

      middleColumn.appendChild(pdfTitle);
      header.appendChild(middleColumn);

      // Right column - Date and time
      const rightColumn = document.createElement("div");
      rightColumn.style.flex = "0 0 auto";
      rightColumn.style.textAlign = "right";

      header.appendChild(rightColumn);
      tempContainer.appendChild(header);

      // Add centered title
      const title = document.createElement("h2");
      title.textContent = customTitle;
      title.style.fontSize = "22px";
      title.style.fontWeight = "bold";
      title.style.marginBottom = "20px";
      title.style.textAlign = "center";
      title.style.color = "#000000";
      title.style.textRendering = "optimizeLegibility";
      title.style.webkitFontSmoothing = "antialiased";
      tempContainer.appendChild(title);

      // Rest of your existing content (chart, table, etc.)
      const chartClone = chartElement.cloneNode(true);

      // Apply light mode styles to the cloned chart
      chartClone.style.backgroundColor = "white";
      chartClone.style.color = "#000000";

      // Find and modify all elements within the chart to ensure visibility
      const elements = chartClone.querySelectorAll("*");
      elements.forEach((el) => {
        // Force text color to black and improve rendering
        el.style.color = "#000000";

        // Improve text rendering for all text elements
        if (el.tagName === "text" || el.tagName === "tspan") {
          el.style.fill = "#000000";
          el.style.stroke = "none";
          el.style.textRendering = "optimizeLegibility";
          el.style.webkitFontSmoothing = "antialiased";
        }

        // Force background to white if it's dark
        if (
          window
            .getComputedStyle(el)
            .backgroundColor.includes("rgb(3, 7, 18)") ||
          window
            .getComputedStyle(el)
            .backgroundColor.includes("rgba(0, 0, 0, 0)")
        ) {
          el.style.backgroundColor = "white";
        }

        // Force stroke colors to be visible
        if (
          el.tagName === "path" ||
          el.tagName === "line" ||
          el.tagName === "rect"
        ) {
          const stroke = el.getAttribute("stroke");
          if (
            stroke &&
            (stroke === "currentColor" || stroke.includes("rgb(255, 255, 255)"))
          ) {
            el.setAttribute("stroke", "#000000");
          }
        }
      });

      chartClone.style.width = "100%";
      chartClone.style.marginBottom = "20px";
      tempContainer.appendChild(chartClone);

      // Create table with improved text rendering
      const table = document.createElement("table");
      table.style.width = "100%";
      table.style.borderCollapse = "collapse";
      table.style.fontFamily = "Arial, sans-serif";
      table.style.fontSize = "15px";
      table.style.marginTop = "20px";
      table.style.color = "#000000";
      table.style.textRendering = "optimizeLegibility";
      table.style.webkitFontSmoothing = "antialiased";

      // Table header
      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      headerRow.style.backgroundColor = "#f0f0f0";
      headerRow.style.border = "1px solid #000000";

      const categoryHeader = document.createElement("th");
      categoryHeader.textContent = "Category";
      categoryHeader.style.padding = "10px";
      categoryHeader.style.textAlign = "left";
      categoryHeader.style.border = "1px solid #000000";
      categoryHeader.style.fontWeight = "bold";
      categoryHeader.style.fontSize = "15px";
      headerRow.appendChild(categoryHeader);

      selectedYAxes.forEach((field) => {
        const th = document.createElement("th");
        th.textContent = formatFieldName(field);
        th.style.padding = "10px";
        th.style.textAlign = "right";
        th.style.border = "1px solid #000000";
        th.style.fontWeight = "bold";
        th.style.fontSize = "15px";
        headerRow.appendChild(th);
      });

      thead.appendChild(headerRow);
      table.appendChild(thead);

      // Table body
      const tbody = document.createElement("tbody");
      chartData.slice(0, 40).forEach((row, index) => {
        const tr = document.createElement("tr");
        tr.style.border = "1px solid #000000";
        tr.style.backgroundColor = index % 2 === 0 ? "#ffffff" : "#f8f8f8";

        const categoryCell = document.createElement("td");
        categoryCell.textContent =
          row.combinedKey.length > 45
            ? row.combinedKey.substring(0, 42) + "..."
            : row.combinedKey;
        categoryCell.style.padding = "8px";
        categoryCell.style.textAlign = "left";
        categoryCell.style.border = "1px solid #000000";
        tr.appendChild(categoryCell);

        selectedYAxes.forEach((field) => {
          const td = document.createElement("td");
          td.textContent = formatValue(row[field]);
          td.style.padding = "8px";
          td.style.textAlign = "right";
          td.style.border = "1px solid #000000";
          tr.appendChild(td);
        });

        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      tempContainer.appendChild(table);

      // Create footer with date/time on right and page number centered
      const footer = document.createElement("div");
      footer.style.display = "flex";
      footer.style.justifyContent = "space-between";
      footer.style.alignItems = "center";
      footer.style.marginTop = "20px";
      footer.style.paddingTop = "10px";
      footer.style.borderTop = "1px solid #ddd";
      footer.style.fontSize = "12px";
      footer.style.color = "#666";

      // Current date/time for footer (right side)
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

      const dateTimeFooter = document.createElement("div");
      dateTimeFooter.textContent = formattedDateTime;
      dateTimeFooter.style.textAlign = "right";

      // Page number placeholder (centered)
      const pageInfo = document.createElement("div");
      pageInfo.id = "page-info";
      pageInfo.style.textAlign = "center";
      pageInfo.style.flex = "1"; // Take up remaining space to center properly

      // Empty div to balance the flex layout
      const emptyDiv = document.createElement("div");
      emptyDiv.style.width = dateTimeFooter.offsetWidth + "px"; // Match width of dateTimeFooter

      footer.appendChild(emptyDiv);
      footer.appendChild(pageInfo);
      footer.appendChild(dateTimeFooter);
      tempContainer.appendChild(footer);

      // Add to document temporarily
      document.body.appendChild(tempContainer);

      // Generate high-quality canvas
      const canvas = await html2canvas(tempContainer, {
        scale: 3,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          // Ensure all fonts are loaded in the cloned document
          const style = clonedDoc.createElement("style");
          style.textContent = `
          * {
            text-rendering: optimizeLegibility !important;
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
          }
        `;
          clonedDoc.head.appendChild(style);
        },
      });

      // Create PDF with vector-like quality
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      // Convert canvas to high-quality image with smart compression
      let quality = 0.95;
      let imgData;
      let attempts = 0;
      const maxAttempts = 5;

      do {
        imgData = canvas.toDataURL("image/png"); // Use PNG for text clarity

        // Check approximate size
        const approximateSize = (imgData.length * 0.75) / (1024 * 1024); // Size in MB

        if (approximateSize <= 2 || attempts >= maxAttempts) {
          break;
        }

        // If too large, reduce quality and try JPEG
        quality -= 0.1;
        imgData = canvas.toDataURL("image/jpeg", quality);
        attempts++;
      } while (attempts < maxAttempts);

      // Calculate dimensions to fit the page while maintaining aspect ratio
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Reduce margins to start content at top (minimal top margin)
      const marginTop = 5; // Very small top margin
      const marginSide = 10; // Side margins
      const marginBottom = 15; // Bottom margin for page numbers

      const maxWidth = pdfWidth - marginSide * 2;
      const maxHeight = pdfHeight - marginTop - marginBottom;

      const canvasAspectRatio = canvas.width / canvas.height;
      const pageAspectRatio = maxWidth / maxHeight;

      let finalWidth, finalHeight;

      if (canvasAspectRatio > pageAspectRatio) {
        // Canvas is wider relative to page
        finalWidth = maxWidth;
        finalHeight = maxWidth / canvasAspectRatio;
      } else {
        // Canvas is taller relative to page
        finalHeight = maxHeight;
        finalWidth = maxHeight * canvasAspectRatio;
      }

      const centerX = (pdfWidth - finalWidth) / 2;
      const startY = marginTop; // Start from top with minimal margin

      // Add image with optimal settings for text clarity
      pdf.addImage(
        imgData,
        imgData.startsWith("data:image/png") ? "PNG" : "JPEG",
        centerX,
        startY,
        finalWidth,
        finalHeight,
        undefined,
        "SLOW", // Use SLOW compression for better quality
      );

      // Add page numbers centered and date/time on right side
      const pageCount = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(10);
        pdf.setTextColor(100);

        // Add page number centered
        pdf.text(`Page ${i} of ${pageCount}`, pdfWidth / 2, pdfHeight - 10, {
          align: "center",
        });

        // Add date/time on right side
        pdf.text(formattedDateTime, pdfWidth - 15, pdfHeight - 10, {
          align: "right",
        });
      }

      // Clean up
      document.body.removeChild(tempContainer);

      // Save with progress indication
      setTimeout(() => {
        pdf.save(`${customTitle.replace(/\s+/g, "_")}_chart.pdf`);
        setIsGeneratingPDF(false);
      }, 500);
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      setIsGeneratingPDF(false);
    }
  };

  const getChartScrollStyle = () => {
    if (chartType === "bar" || chartType === "stackedBar") {
      return {
        container: { overflowX: "auto", overflowY: "hidden", width: "100%" },
        inner: { width: `${chartData.length * 50}px`, minWidth: "100%" },
      };
    } else if (
      chartType === "horizontalBar" ||
      chartType === "horizontalStackedBar"
    ) {
      return {
        container: {
          overflowY: "auto",
          overflowX: "hidden",
          maxHeight: "450px",
        },
        inner: { height: `${chartData.length * 35}px`, minHeight: "100%" },
      };
    } else {
      return { container: {}, inner: {} };
    }
  };

  const { container, inner } = getChartScrollStyle();
  const didAutoTrigger = useRef(false);

  useEffect(() => {
    const isChartEmpty =
      processChartData().length === 0 &&
      selectedXAxes.length === 0 &&
      selectedYAxes.length === 0;

    if (isChartEmpty && !didAutoTrigger.current) {
      fetchChartData();
      didAutoTrigger.current = true;
    }
  }, [selectedXAxes, selectedYAxes, dbData]);

  // Fixed X-Axis Popover Component
  const XAxisPopover = () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/60 dark:border-slate-600/60 hover:shadow-md transition-all duration-300 group"
        >
          <span className="truncate text-sm">
            {selectedXAxes.length > 0
              ? selectedXAxes.map((field) => formatFieldName(field)).join(", ")
              : "Select fields..."}
          </span>
          <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-96 backdrop-blur-sm z-[9999999] bg-white/95 dark:bg-slate-900/95 border-slate-200/60 dark:border-slate-700/60 shadow-xl"
        align="start"
      >
        <div className="space-y-4">
          {/* Field Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Text & String Fields</h4>
              <Badge
                variant="secondary"
                className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
              >
                {textFields.length}
              </Badge>
            </div>
            <ScrollArea className="h-32">
              <div className="space-y-2">
                {textFields.length > 0 ? (
                  textFields.map((field) => (
                    <div
                      key={`x-${field}`}
                      className="flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Checkbox
                        id={`x-${field}`}
                        checked={selectedXAxes.includes(field)}
                        onCheckedChange={(checked) =>
                          handleXAxisChange(field, checked)
                        }
                      />
                      <label
                        htmlFor={`x-${field}`}
                        className="text-sm cursor-pointer flex-1 truncate"
                      >
                        {formatFieldName(field)}
                      </label>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">
                      No text fields found
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Category Filters */}
          {selectedXAxes.length > 0 &&
            Object.keys(availableCategories).length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                      <Eye className="h-3 w-3 text-orange-600 dark:text-orange-300" />
                    </div>
                    <h4 className="font-medium text-sm">Category Filters</h4>
                  </div>

                  <ScrollArea className="h-48">
                    <div className="space-y-3">
                      {selectedXAxes.map((field) => (
                        <div
                          key={`category-filter-${field}`}
                          className="space-y-2 p-3 border rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
                        >
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                              {formatFieldName(field)}
                            </label>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">
                                {(selectedCategories[field] || []).length}/
                                {(availableCategories[field] || []).length}
                              </Badge>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => selectAllCategories(field)}
                                  className="h-6 px-2 text-xs hover:bg-green-50 dark:hover:bg-green-900/20"
                                >
                                  All
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deselectAllCategories(field)}
                                  className="h-6 px-2 text-xs hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                  None
                                </Button>
                              </div>
                            </div>
                          </div>

                          <div className="max-h-24 overflow-y-auto">
                            <div className="space-y-1">
                              {(availableCategories[field] || []).map(
                                (value) => (
                                  <div
                                    key={`${field}-${value}`}
                                    className="flex items-center space-x-2 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-700"
                                  >
                                    <Checkbox
                                      id={`${field}-${value}`}
                                      checked={(
                                        selectedCategories[field] || []
                                      ).includes(value)}
                                      onCheckedChange={(checked) =>
                                        handleCategoryChange(
                                          field,
                                          value,
                                          checked,
                                        )
                                      }
                                    />
                                    <label
                                      htmlFor={`${field}-${value}`}
                                      className="text-sm cursor-pointer flex-1 break-words"
                                      title={value}
                                    >
                                      {String(value).length > 20
                                        ? `${String(value).substring(0, 20)}...`
                                        : String(value)}
                                    </label>
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </>
            )}
        </div>
      </PopoverContent>
    </Popover>
  );

  // Fixed Y-Axis Popover Component
  const YAxisPopover = () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/60 dark:border-slate-600/60 hover:shadow-md transition-all duration-300 group"
        >
          <span className="truncate text-sm">
            {selectedYAxes.length > 0
              ? selectedYAxes.map((field) => formatFieldName(field)).join(", ")
              : "Select metrics..."}
          </span>
          <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 backdrop-blur-sm z-[9999999] bg-white/95 dark:bg-slate-900/95 border-slate-200/60 dark:border-slate-700/60 shadow-xl"
        align="start"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">Numeric Fields</h4>
            <Badge
              variant="secondary"
              className="text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
            >
              {numericFields.length}
            </Badge>
          </div>
          <ScrollArea className="h-40">
            <div className="space-y-3">
              {numericFields.length > 0 ? (
                numericFields.map((field) => (
                  <div
                    key={`y-${field}`}
                    className="space-y-2 p-2 border rounded-lg bg-white/50 dark:bg-slate-800/50"
                  >
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`y-${field}`}
                        checked={selectedYAxes.includes(field)}
                        onCheckedChange={(checked) =>
                          handleYAxisChange(field, checked)
                        }
                      />
                      <label
                        htmlFor={`y-${field}`}
                        className="text-sm cursor-pointer flex-1 truncate font-medium"
                      >
                        {formatFieldName(field)}
                      </label>
                    </div>

                    {selectedYAxes.includes(field) && (
                      <div className="ml-6 space-y-2">
                        <div className="flex gap-1">
                          {["SUM", "AVG", "COUNT"].map((aggType) => (
                            <button
                              key={aggType}
                              type="button"
                              onClick={() =>
                                handleAggregationChange(field, aggType)
                              }
                              className={`px-2 py-1 text-xs rounded-md border transition-all duration-200 ${
                                (yAxisAggregations[field] || "SUM") === aggType
                                  ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm scale-105"
                                  : "bg-white/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:shadow-md"
                              }`}
                            >
                              {aggType}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">
                    No numeric fields found
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  );

  const XAxisFullScreenPopover = ({
    selectedXAxes,
    textFields,
    availableCategories,
    selectedCategories,
    formatFieldName,
    handleXAxisChange,
    handleCategoryChange,
    selectAllCategories,
    deselectAllCategories,
  }) => {
    return (
      <div className="space-y-6 h-[calc(100vh-200px)] overflow-auto">
        {/* Text & String Fields Selection */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium underline text-xs flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FileText className="h-4 w-4 text-blue-600 dark:text-blue-300" />
              </div>
              Text & String Fields
            </h4>
            <Badge variant="secondary" className="text-xs">
              {textFields.length}
            </Badge>
          </div>

          <ScrollArea className=" rounded-lg border">
            <div className="p-2 space-y-1">
              {textFields.length > 0 ? (
                textFields.map((field) => (
                  <label
                    key={`x-${field}`}
                    className="flex items-center space-x-2 p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedXAxes.includes(field)}
                      onCheckedChange={(checked) =>
                        handleXAxisChange(field, checked)
                      }
                    />
                    <span className="text-sm truncate flex-1">
                      {formatFieldName(field)}
                    </span>
                  </label>
                ))
              ) : (
                <p className="text-center py-8 text-sm text-muted-foreground">
                  No text fields available
                </p>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Category Filters */}
        {selectedXAxes.length > 0 &&
          Object.keys(availableCategories).length > 0 && (
            <>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-orange-600 dark:text-orange-300" />
                  <h4 className="font-medium underline text-xs">
                    Category Filters
                  </h4>
                </div>

                <ScrollArea className="">
                  <div className="space-y-2 pr-3">
                    {selectedXAxes.map((field) => {
                      const categories = availableCategories[field] || [];
                      const selectedCount = (selectedCategories[field] || [])
                        .length;

                      return (
                        <div
                          key={`filter-${field}`}
                          className="p-1 border rounded-lg bg-muted/30"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-xs truncate">
                              {formatFieldName(field)}
                            </span>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {selectedCount}/{categories.length}
                              </Badge>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => selectAllCategories(field)}
                                  className="h-7 px-2 text-xs"
                                >
                                  All
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => deselectAllCategories(field)}
                                  className="h-7 px-2 text-xs"
                                >
                                  None
                                </Button>
                              </div>
                            </div>
                          </div>

                          <ScrollArea className="h-48">
                            <div className="space-y-1">
                              {categories.map((value) => (
                                <label
                                  key={`${field}-${value}`}
                                  className="flex items-center space-x-3 p-2 rounded hover:bg-background/80 cursor-pointer"
                                >
                                  <Checkbox
                                    checked={(
                                      selectedCategories[field] || []
                                    ).includes(value)}
                                    onCheckedChange={(checked) =>
                                      handleCategoryChange(
                                        field,
                                        value,
                                        checked,
                                      )
                                    }
                                  />
                                  <span
                                    className="text-sm truncate flex-1"
                                    title={String(value)}
                                  >
                                    {String(value).length > 30
                                      ? `${String(value).substring(0, 30)}...`
                                      : String(value)}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>
            </>
          )}
      </div>
    );
  };

  // Y-Axis Popover (Pure Tailwind)
  // ==================== Y-AXIS FULLSCREEN POPOVER CONTENT ====================
  const YAxisFullScreenPopover = ({
    selectedYAxes,
    numericFields,
    yAxisAggregations,
    formatFieldName,
    handleYAxisChange,
    handleAggregationChange,
  }) => {
    return (
      <div className="space-y-4 h-[calc(100vh-200px)] overflow-auto">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-xs underline flex items-center gap-2">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-300" />
            </div>
            Numeric Fields (Metrics)
          </h4>
          <Badge variant="secondary" className="text-xs">
            {numericFields.length}
          </Badge>
        </div>

        <ScrollArea className=" rounded-lg border">
          <div className="p-2 space-y-2">
            {numericFields.length > 0 ? (
              numericFields.map((field) => {
                const isSelected = selectedYAxes.includes(field);
                const currentAgg = yAxisAggregations[field] || "SUM";

                return (
                  <div
                    key={`y-${field}`}
                    className="p-2 border rounded-lg bg-muted/30 space-y-2"
                  >
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          handleYAxisChange(field, checked)
                        }
                      />
                      <span className="font-medium text-sm truncate flex-1">
                        {formatFieldName(field)}
                      </span>
                    </label>

                    {isSelected && (
                      <div className="ml-8 flex flex-wrap gap-2">
                        {["SUM", "AVG", "COUNT"].map((agg) => (
                          <Button
                            key={agg}
                            size="sm"
                            variant={currentAgg === agg ? "default" : "outline"}
                            onClick={() => handleAggregationChange(field, agg)}
                            className={`text-xs h-8 ${
                              currentAgg === agg
                                ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                                : ""
                            }`}
                          >
                            {agg}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">No numeric fields available</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    );
  };

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: {
        top: 20,
        right: 30,
        left: chartType === "horizontalBar" ? 100 : 20,
        bottom: chartType === "pie" || chartType === "donut" ? 10 : 10, // Reduced bottom margin
      },
    };

    const xAxisProps =
      chartType === "horizontalBar"
        ? {
            type: "number",
            tickLine: false,
            axisLine: false,
            fontSize: fontSize,
            tickFormatter: formatValue,
          }
        : {
            dataKey: "combinedKey",
            tickLine: false,
            axisLine: false,
            tickMargin: 10,
            fontSize: fontSize,
            angle: -45,
            textAnchor: "end",
            height: 120,
            tickFormatter: (value) => {
              return String(value).length > 15
                ? String(value).substring(0, 15) + "..."
                : String(value);
            },
          };

    const yAxisProps =
      chartType === "horizontalBar"
        ? {
            type: "category",
            dataKey: "combinedKey",
            tickLine: false,
            axisLine: false,
            fontSize: fontSize,
            width: 100,
            tickFormatter: (value) => {
              return String(value).length > 15
                ? String(value).substring(0, 15) + "..."
                : String(value);
            },
          }
        : {
            tickLine: false,
            axisLine: false,
            fontSize: fontSize,
            tickFormatter: formatValue,
            grid: showGrid,
          };

    switch (chartType) {
      case "bar":
        return (
          <BarChart {...commonProps} barGap={barGap}>
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />

            {showTooltip && (
              <Tooltip cursor={false} content={<CustomTooltip />} />
            )}

            {selectedYAxes.length > 1 && showLegend && (
              <Legend
                formatter={(value) => formatFieldName(value)}
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: `${legendFontSize}px`,
                }}
                layout={
                  legendPosition === "left" || legendPosition === "right"
                    ? "vertical"
                    : "horizontal"
                }
                align={
                  legendPosition === "left"
                    ? "left"
                    : legendPosition === "right"
                      ? "right"
                      : "center"
                }
                verticalAlign={legendPosition === "top" ? "top" : "bottom"}
              />
            )}

            {selectedYAxes.map((field, index) => (
              <Bar
                key={field}
                dataKey={field}
                fill={getFieldColor(index)}
                radius={barRadius}
                name={formatFieldName(field)}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              >
                {showDataLabels && (
                  <LabelList
                    dataKey={field}
                    position={getDataLabelPosition()}
                    formatter={(value) => formatValue(value, field)}
                    className="fill-foreground"
                    fontSize={fontSize - 2}
                  />
                )}
              </Bar>
            ))}
          </BarChart>
        );

      case "horizontalBar":
        return (
          <BarChart
            {...commonProps}
            layout="vertical"
            barGap={barGap}
            margin={{ top: 20, right: 50, left: 150, bottom: 20 }}
          >
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              fontSize={fontSize}
              tickFormatter={formatValue}
              grid={showGrid}
            />
            <YAxis
              type="category"
              dataKey="combinedKey"
              tickLine={false}
              axisLine={false}
              fontSize={fontSize}
              width={140}
              tickFormatter={(value) => {
                return String(value).length > 20
                  ? String(value).substring(0, 20) + "..."
                  : String(value);
              }}
            />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}

            {selectedYAxes.length > 1 && showLegend && (
              <Legend
                formatter={(value) => formatFieldName(value)}
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: `${legendFontSize}px`,
                }}
                layout={
                  legendPosition === "left" || legendPosition === "right"
                    ? "vertical"
                    : "horizontal"
                }
                align={
                  legendPosition === "left"
                    ? "left"
                    : legendPosition === "right"
                      ? "right"
                      : "center"
                }
                verticalAlign={legendPosition === "top" ? "top" : "bottom"}
              />
            )}

            {selectedYAxes.map((field, index) => (
              <Bar
                key={field}
                dataKey={field}
                fill={getFieldColor(index)}
                radius={[0, barRadius, barRadius, 0]}
                name={formatFieldName(field)}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              >
                {showDataLabels && (
                  <LabelList
                    dataKey={field}
                    position="right"
                    formatter={(value) => formatValue(value, field)}
                    className="fill-foreground"
                    fontSize={fontSize - 2}
                  />
                )}
              </Bar>
            ))}
          </BarChart>
        );

      case "horizontalStackedBar":
        return (
          <BarChart
            {...commonProps}
            layout="vertical"
            barGap={barGap}
            margin={{ top: 20, right: 50, left: 150, bottom: 20 }}
          >
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              fontSize={fontSize}
              tickFormatter={formatValue}
              grid={showGrid}
            />
            <YAxis
              type="category"
              dataKey="combinedKey"
              tickLine={false}
              axisLine={false}
              fontSize={fontSize}
              width={140}
              tickFormatter={(value) => {
                return String(value).length > 20
                  ? String(value).substring(0, 20) + "..."
                  : String(value);
              }}
            />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}

            <Legend
              formatter={(value) => formatFieldName(value)}
              wrapperStyle={{
                paddingTop: "20px",
                fontSize: `${legendFontSize}px`,
              }}
              layout={
                legendPosition === "left" || legendPosition === "right"
                  ? "vertical"
                  : "horizontal"
              }
              align={
                legendPosition === "left"
                  ? "left"
                  : legendPosition === "right"
                    ? "right"
                    : "center"
              }
              verticalAlign={legendPosition === "top" ? "top" : "bottom"}
            />

            {selectedYAxes.map((field, index) => (
              <Bar
                key={field}
                dataKey={field}
                stackId="horizontalStack"
                fill={getFieldColor(index)}
                radius={
                  index === selectedYAxes.length - 1
                    ? [0, barRadius, barRadius, 0]
                    : [0, 0, 0, 0]
                }
                name={formatFieldName(field)}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              >
                {showDataLabels && (
                  <LabelList
                    dataKey={field}
                    position={
                      dataLabelPosition === "center"
                        ? "inside"
                        : getDataLabelPosition()
                    }
                    formatter={(value) => formatValue(value, field)}
                    className="fill-foreground"
                    fontSize={fontSize - 2}
                  />
                )}
              </Bar>
            ))}
          </BarChart>
        );
      case "line":
        return (
          <LineChart {...commonProps}>
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}

            {selectedYAxes.length > 1 && showLegend && (
              <Legend
                formatter={(value) => formatFieldName(value)}
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: `${legendFontSize}px`,
                }}
              />
            )}

            {selectedYAxes.map((field, index) => (
              <Line
                key={field}
                type={curveType}
                dataKey={field}
                stroke={getFieldColor(index)}
                strokeWidth={strokeWidth}
                dot={showDots ? { r: 4 } : false}
                name={formatFieldName(field)}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              />
            ))}
          </LineChart>
        );

      case "area":
        return (
          <AreaChart {...commonProps}>
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}

            {selectedYAxes.length > 1 && showLegend && (
              <Legend
                formatter={(value) => formatFieldName(value)}
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: `${legendFontSize}px`,
                }}
              />
            )}

            {selectedYAxes.map((field, index) => (
              <Area
                key={field}
                type={curveType}
                dataKey={field}
                stroke={getFieldColor(index)}
                fill={getFieldColor(index)}
                fillOpacity={fillOpacity}
                strokeWidth={strokeWidth}
                name={formatFieldName(field)}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              />
            ))}
          </AreaChart>
        );

      case "stackedBar":
        return (
          <BarChart {...commonProps} barGap={barGap}>
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}

            <Legend
              formatter={(value) => formatFieldName(value)}
              wrapperStyle={{
                paddingTop: "20px",
                fontSize: `${legendFontSize}px`,
              }}
              layout={
                legendPosition === "left" || legendPosition === "right"
                  ? "vertical"
                  : "horizontal"
              }
              align={
                legendPosition === "left"
                  ? "left"
                  : legendPosition === "right"
                    ? "right"
                    : "center"
              }
              verticalAlign={legendPosition === "top" ? "top" : "bottom"}
            />

            {selectedYAxes.map((field, index) => (
              <Bar
                key={field}
                dataKey={field}
                stackId="stack1"
                fill={getFieldColor(index)}
                radius={
                  index === selectedYAxes.length - 1
                    ? [barRadius, barRadius, 0, 0]
                    : [0, 0, 0, 0]
                }
                name={formatFieldName(field)}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              >
                {showDataLabels && (
                  <LabelList
                    dataKey={field}
                    position={
                      dataLabelPosition === "center"
                        ? "inside"
                        : getDataLabelPosition()
                    }
                    formatter={(value) => formatValue(value, field)}
                    className="fill-foreground"
                    fontSize={fontSize - 2}
                  />
                )}
              </Bar>
            ))}
          </BarChart>
        );

      case "pie":
      case "donut":
      case "stackedPie":
      case "stackedDonut":
        const effectiveType = getEffectiveChartType();
        const isStacked =
          effectiveType === "stackedPie" || effectiveType === "stackedDonut";
        const isDonut =
          effectiveType === "donut" || effectiveType === "stackedDonut";

        // For regular pie/donut with single Y-axis
        if (!isStacked) {
          return (
            <PieChart {...commonProps}>
              {showTooltip && <Tooltip content={<CustomTooltip />} />}

              {showLegend && chartData.length > 1 && (
                <Legend
                  formatter={(value) => value}
                  layout={
                    legendPosition === "left" || legendPosition === "right"
                      ? "vertical"
                      : "horizontal"
                  }
                  align={
                    legendPosition === "left"
                      ? "left"
                      : legendPosition === "right"
                        ? "right"
                        : "center"
                  }
                  verticalAlign={legendPosition === "top" ? "top" : "bottom"}
                  wrapperStyle={{
                    paddingTop: "10px",
                    fontSize: `${legendFontSize}px`,
                    overflowX: "auto",
                    whiteSpace: "nowrap",
                    display: "block",
                    width: "95%",
                  }}
                />
              )}

              <Pie
                data={chartData}
                dataKey={selectedYAxes[0]}
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={pieOuterRadius}
                innerRadius={isDonut ? pieInnerRadius : 0}
                fill="#8884d8"
                label={renderCustomLabel}
                labelLine={false}
                startAngle={pieStartAngle}
                endAngle={pieEndAngle}
                onClick={handleBarClick}
                style={{ cursor: "pointer" }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getFieldColor(index)} />
                ))}
              </Pie>
            </PieChart>
          );
        }

        // For stacked pie/donut with multiple Y-axis fields
        if (selectedYAxes.length < 2) {
          return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <PieChartIcon className="h-12 w-12 mb-4 mx-auto" />
                <p className="text-lg mb-2">
                  Stacked {isDonut ? "Donut" : "Pie"} Chart
                </p>
                <p className="text-sm">
                  Multiple Y-axis fields detected. Showing stacked view.
                </p>
              </div>
            </div>
          );
        }

        return (
          <PieChart {...commonProps}>
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && (
              <Legend
                formatter={(value) => formatFieldName(value)}
                layout={
                  legendPosition === "left" || legendPosition === "right"
                    ? "vertical"
                    : "horizontal"
                }
                align={
                  legendPosition === "left"
                    ? "left"
                    : legendPosition === "right"
                      ? "right"
                      : "center"
                }
                verticalAlign={legendPosition === "top" ? "top" : "bottom"}
              />
            )}

            <Pie
              data={chartData}
              dataKey={selectedYAxes[0]}
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={pieOuterRadius}
              innerRadius={isDonut ? pieInnerRadius : pieInnerRadius}
              fill="#8884d8"
              label={showPieLabels ? renderCustomLabel : false}
              labelLine={false}
              startAngle={pieStartAngle}
              endAngle={pieEndAngle}
              onClick={(data) => {
                setSelectedChartData({
                  dashboardId: DashBoardID,
                  chartNo: ChartNo,
                  chartTitle,
                  selectedCategory: data?.xAxisValue,
                  filterField: chartXAxis,
                  filterValue: data?.payload?.[chartXAxis],
                  xAxisFields: [chartXAxis],
                  yAxisFields: [chartYAxis],
                });
                setOpenChartDialog(true);
              }}
              style={{ cursor: "pointer" }}
            >
              {chartData.map((entry, index) => (
                <Cell key={`outer-cell-${index}`} fill={getFieldColor(index)} />
              ))}
            </Pie>

            {selectedYAxes.slice(1).map((field, fieldIndex) => {
              const ringIndex = fieldIndex + 1;
              const currentOuterRadius = Math.max(
                30,
                pieOuterRadius - ringIndex * 25,
              );
              const currentInnerRadius = Math.max(10, currentOuterRadius - 20);

              return (
                <Pie
                  key={`ring-${fieldIndex}`}
                  data={chartData}
                  dataKey={field}
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={currentOuterRadius}
                  innerRadius={currentInnerRadius}
                  fill="#82ca9d"
                  startAngle={pieStartAngle}
                  endAngle={pieEndAngle}
                  onClick={(data) => {
                    setSelectedChartData({
                      dashboardId: DashBoardID,
                      chartNo: ChartNo,
                      chartTitle,
                      selectedCategory: data?.xAxisValue,
                      filterField: chartXAxis,
                      filterValue: data?.payload?.[chartXAxis],
                      xAxisFields: [chartXAxis],
                      yAxisFields: [chartYAxis],
                    });
                    setOpenChartDialog(true);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`ring-${fieldIndex}-cell-${index}`}
                      fill={getFieldColor(
                        index + ringIndex * selectedYAxes.length,
                      )}
                    />
                  ))}
                </Pie>
              );
            })}
          </PieChart>
        );

      case "funnel":
        // Funnel chart needs data sorted by value (descending)
        const funnelData = [...chartData].sort((a, b) => {
          const aVal = parseFloat(a[selectedYAxes[0]]) || 0;
          const bVal = parseFloat(b[selectedYAxes[0]]) || 0;
          return bVal - aVal;
        });

        return (
          <FunnelChart {...commonProps}>
            {showTooltip && <Tooltip content={<CustomTooltip />} />}

            {showLegend && (
              <Legend
                formatter={(value) => formatFieldName(value)}
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: `${legendFontSize}px`,
                }}
                layout={
                  legendPosition === "left" || legendPosition === "right"
                    ? "vertical"
                    : "horizontal"
                }
                align={
                  legendPosition === "left"
                    ? "left"
                    : legendPosition === "right"
                      ? "right"
                      : "center"
                }
                verticalAlign={legendPosition === "top" ? "top" : "bottom"}
              />
            )}

            <Funnel
              dataKey={selectedYAxes[0]}
              data={funnelData}
              isAnimationActive
              labelLine={false}
              label={
                showFunnelLabels
                  ? {
                      position: funnelLabelPosition,
                      fill:
                        funnelLabelPosition === "inside"
                          ? "#fff"
                          : "currentColor",
                      formatter: (value, entry) =>
                        `${entry.name || entry.combinedKey}: ${formatValue(
                          value,
                          selectedYAxes[0],
                        )}`,
                    }
                  : false
              }
              onClick={handleBarClick}
              style={{ cursor: "pointer" }}
            >
              {funnelData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getFieldColor(index)} />
              ))}
            </Funnel>
          </FunnelChart>
        );

      default:
        return null;
    }
  };

  // Rest of the component remains the same...
  // Due to character limits, I'm showing the key changes above.
  // The rest of the JSX remains identical to your original component

  return (
    <div>
      <Card className="w-full h-full  border-none shadow-none p-0">
        <CardHeader className="p-0 ">
          {/* Top row: Title and Controls */}
          <div className="flex flex-wrap gap-2 items-center justify-between">
            {/* Title Section */}
            <div className="flex gap-2">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center min-w-0 flex-shrink">
                <h3 className="text-sm sm:text-md font-bold truncate flex  gap-1 items-center justify-between">
                  {chartTitle}
                  {showCurrency && (
                    <span className="text-xs font-semibold">
                      (in {userData?.companyCurrName || "USD"})
                    </span>
                  )}
                </h3>
              </div>
            </div>

            {/* Dropdown Toggle Button */}
            <div className="flex flex-row gap-2">
              {/* Action Buttons */}
              <div className="flex  gap-2">
                {/* TABLE DIALOG */}
                <Dialog
                  open={isTableDialogOpen}
                  onOpenChange={(open) => {
                    setIsTableDialogOpen(open);
                    if (!open) {
                      setShowFullTableData(false);
                      setFullTableData([]);
                    }
                  }}
                >
                  <TooltipProvider>
                    <FormateTooltip>
                      <TooltipTrigger asChild>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900 dark:to-green-900"
                          >
                            <Table className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Table View</p>
                      </TooltipContent>
                    </FormateTooltip>
                  </TooltipProvider>

                  <DialogContent className="w-[96vw] h-[90vh] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between px-3 mb-1">
                      <h4 className="text-lg font-bold">
                        Table View - {customTitle}
                        {showFullTableData && (
                          <span className="ml-2 text-sm text-blue-600 dark:text-blue-400">
                            (Full Data - {fullTableData.length} rows)
                          </span>
                        )}
                      </h4>

                      <div className="flex items-center justify-center gap-2">
                        {showFullTableData && (
                          <p className="text-sm bg-blue-50 dark:bg-blue-900/20 rounded-lg px-2 py-1.5 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300">
                            <strong>Note:</strong> Displaying all raw data (
                            {fullTableData.length} rows)
                          </p>
                        )}
                        <Button
                          variant={showFullTableData ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            if (!showFullTableData) {
                              fetchFullTableData();
                            } else {
                              setShowFullTableData(false);
                              setFullTableData([]);
                              setColumnFilters([]);
                              setGlobalFilter("");
                            }
                          }}
                          disabled={isLoadingFullData}
                          className="gap-2"
                        >
                          {isLoadingFullData ? (
                            <>
                              <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              Loading...
                            </>
                          ) : showFullTableData ? (
                            <>
                              <Eye className="w-4 h-4" />
                              Show Grouped Data
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4" />
                              Show Full Data
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* TABLE TOOLBAR */}
                    <div className="mb-1">
                      <TableListToolBar
                        columnFilters={columnFilters}
                        setColumnFilters={setColumnFilters}
                        columnValues={columnValues}
                        onClearFilters={clearAllFilters}
                        tableRef={tableRef}
                        filteredData={filteredTableData}
                        visibleColumns={visibleColumns}
                        setVisibleColumns={setVisibleColumns}
                        allColumns={
                          showFullTableData
                            ? allColumns
                            : [...selectedXAxes, ...selectedYAxes]
                        }
                        globalFilter={globalFilter}
                        setGlobalFilter={setGlobalFilter}
                        badgeTitle={customTitle}
                        selectedRows={selectedRows}
                      />
                    </div>

                    {/* TABLE CONTAINER */}
                    <div
                      className="overflow-auto rounded-lg border flex-1"
                      ref={tableRef}
                    >
                      <table className="w-full border text-sm text-left">
                        <thead className="bg-slate-100 border font-sans  text-gray-700 dark:text-gray-400 font-semibold dark:bg-slate-800 sticky top-0 z-10">
                          <tr>
                            {visibleColumns.map((field) => {
                              // detect if numeric column
                              const sampleValue = paginatedData?.find(
                                (r) =>
                                  r[field] !== null && r[field] !== undefined,
                              )?.[field];
                              const isNumberHeader =
                                typeof sampleValue === "number" ||
                                (!isNaN(sampleValue) && sampleValue !== "");

                              return (
                                <th
                                  key={field}
                                  className={`p-2 whitespace-nowrap border text-left`}
                                >
                                  <div
                                    className={`flex items-center gap-1 ${
                                      isNumberHeader
                                        ? "justify-end"
                                        : "justify-between"
                                    }`}
                                  >
                                    <span>{formatFieldName(field)}</span>

                                    <div onClick={(e) => e.stopPropagation()}>
                                      <ExcelFilter
                                        column={field}
                                        columnValues={columnValues}
                                        columnFilters={columnFilters}
                                        setColumnFilters={setColumnFilters}
                                      />
                                    </div>
                                  </div>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>

                        <tbody>
                          {paginatedData.length === 0 ? (
                            <tr>
                              <td
                                colSpan={visibleColumns.length}
                                className="p-4 text-center text-muted-foreground"
                              >
                                No data found
                              </td>
                            </tr>
                          ) : (
                            paginatedData.map((row, index) => (
                              <tr key={index}>
                                {visibleColumns.map((field) => {
                                  const isNumber =
                                    typeof row[field] === "number" ||
                                    !isNaN(row[field]);

                                  return (
                                    <td
                                      key={field}
                                      className={`p-2 border text-xs font-normal whitespace-nowrap pr-5 ${
                                        isNumber
                                          ? "text-right font-mono font-semibold"
                                          : "text-left font-sans"
                                      }`}
                                    >
                                      {isNumber
                                        ? Number(row[field]).toLocaleString()
                                        : (row[field] ?? "")}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))
                          )}
                        </tbody>

                        {/* ================= TOTAL ROW ================= */}
                        {paginatedData.length > 0 && (
                          <tfoot>
                            {/* Page Total */}

                            {/* Grand Total */}
                            {/* <tr className="bg-slate-200 border-t font-bold dark:bg-slate-700">
                              {visibleColumns.map((field, index) => {
                                const isNumeric = filteredTableData.some(
                                  (row) => !isNaN(row[field]),
                                );
                                const grandTotal = isNumeric
                                  ? filteredTableData.reduce(
                                      (acc, row) =>
                                        acc + (Number(row[field]) || 0),
                                      0,
                                    )
                                  : null;

                                return (
                                  <td
                                    key={`grand-${field}`}
                                    className={`p-2 pr-5 whitespace-nowrap ${
                                      isNumeric
                                        ? "text-right font-mono"
                                        : "text-left"
                                    }`}
                                  >
                                    {currencySymbol}{" "}
                                    {index === 0
                                      ? `GRAND TOTAL (${filteredTableData.length} rows)`
                                      : isNumeric
                                        ? grandTotal.toLocaleString()
                                        : ""}
                                  </td>
                                );
                              })}
                            </tr> */}
                          </tfoot>
                        )}
                      </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="">
                      <CustomPagination
                        currentPage={currentTablePage}
                        totalItems={filteredTableData.length}
                        itemsPerPage={tableItemsPerPage}
                        onPageChange={setCurrentTablePage}
                        onItemsPerPageChange={setTableItemsPerPage}
                      />
                    </div>
                  </DialogContent>
                </Dialog>

                <Button
                  variant="outline"
                  size="sm"
                  className="relative flex-1 sm:flex-none bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/50 dark:to-blue-900/50 border-purple-200/60 dark:border-purple-700/60 hover:shadow-lg hover:scale-105 transition-all duration-300 group overflow-hidden"
                  onClick={() => setShowSettings(true)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Settings className="h-4 w-4 text-purple-600 dark:text-purple-300 group-hover:scale-110 transition-transform duration-300" />
                </Button>

                {/* Fullscreen Button */}
                <TooltipProvider>
                  <FormateTooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900 dark:to-purple-900"
                        onClick={() => setIsFullscreenOpen(true)}
                      >
                        <Maximize className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>View Fullscreen</p>
                    </TooltipContent>
                  </FormateTooltip>
                </TooltipProvider>

                {showSettings && (
                  <div className="fixed inset-0 z-[999999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in-0 duration-300">
                    <div className="bg-white dark:bg-slate-900 sm:rounded-4xl rounded-xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60 max-w-3xl w-full max-h-[90vh] overflow-hidden animate-in fade-in-0 zoom-in-95 duration-300">
                      <div className="flex flex-col max-h-[90vh] overflow-auto">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/20 dark:to-blue-900/20">
                          <div className="space-y-1">
                            <h4 className="font-bold text-2xl bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                              Chart Customization
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              Fine-tune your chart appearance and behavior
                            </p>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowSettings(false)}
                            className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto">
                          <div className="p-6 space-y-6">
                            {/* Chart Type Selection */}
                            <div className="flex sm:flex-row flex-col gap-4 sm:gap-0 items-center justify-between">
                              <div className="space-y-1">
                                <Label className="text-sm font-semibold">
                                  Chart Type
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                  Select the type of chart to display your data
                                </p>
                              </div>

                              <div className="flex items-center gap-3">
                                <Select
                                  value={chartType}
                                  onValueChange={setChartType}
                                >
                                  <SelectTrigger className="w-48 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-300">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="backdrop-blur-sm z-[999999] bg-white/95 dark:bg-slate-900/95 border-slate-200/60 dark:border-slate-700/60">
                                    <SelectItem
                                      value="bar"
                                      className="focus:bg-purple-50 dark:focus:bg-purple-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <BarChart3 className="h-4 w-4 text-blue-500" />
                                        <span>Vertical Bar Chart</span>
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="stackedBar"
                                      className="focus:bg-blue-50 dark:focus:bg-blue-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ChartColumnStacked className="h-4 w-4 text-green-500" />
                                        <span>Stacked Bar Chart</span>
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="horizontalBar"
                                      className="focus:bg-orange-50 dark:focus:bg-orange-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ChartBar className="h-4 w-4 text-orange-500" />
                                        <span>Horizontal Bar Chart</span>
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="horizontalStackedBar"
                                      className="focus:bg-red-50 dark:focus:bg-red-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ChartBarStacked className="h-4 w-4 text-red-500" />
                                        <span>Horizontal Stacked Bar</span>
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="line"
                                      className="focus:bg-purple-50 dark:focus:bg-purple-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <Activity className="h-4 w-4 text-purple-500" />
                                        Line Chart
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="area"
                                      className="focus:bg-green-50 dark:focus:bg-green-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <AreaChartIcon className="h-4 w-4 text-green-500" />
                                        Area Chart
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="pie"
                                      className="focus:bg-pink-50 dark:focus:bg-pink-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <PieChartIcon className="h-4 w-4 text-pink-500" />
                                        Pie Chart
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="donut"
                                      className="focus:bg-indigo-50 dark:focus:bg-indigo-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <PieChartIcon className="h-4 w-4 text-indigo-500" />
                                        Donut Chart
                                      </div>
                                    </SelectItem>
                                    <SelectItem
                                      value="funnel"
                                      className="focus:bg-yellow-50 dark:focus:bg-yellow-900/20"
                                    >
                                      <div className="flex items-center gap-2">
                                        <TrendingDown className="h-4 w-4 text-yellow-500" />
                                        Funnel Chart
                                      </div>
                                    </SelectItem>
                                  </SelectContent>
                                </Select>

                                {/* Download Button */}
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="relative flex-1 sm:flex-none bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/50 dark:to-emerald-900/50 border-green-200/60 dark:border-green-700/60 hover:shadow-md hover:scale-105 transition-all duration-300 group overflow-hidden"
                                    >
                                      <div className="absolute  inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                      <Download className="h-4 w-4 text-green-600 dark:text-green-300 group-hover:scale-110 transition-transform duration-300" />
                                    </Button>
                                  </PopoverTrigger>

                                  <PopoverContent className="w-48 p-3 z-[999999] backdrop-blur-sm bg-white/95 dark:bg-slate-900/95 border-slate-200/60 dark:border-slate-700/60 shadow-xl animate-in fade-in-0 zoom-in-95">
                                    <div className="space-y-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={exportChartData}
                                        className="w-full justify-start text-sm hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-300"
                                      >
                                        Export CSV
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={exportToPDF}
                                        disabled={isGeneratingPDF}
                                        className="w-full justify-start text-sm hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors duration-300"
                                      >
                                        {isGeneratingPDF ? (
                                          <div className="flex items-center gap-2">
                                            <div className="h-3 w-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                                            Generating...
                                          </div>
                                        ) : (
                                          "Export PDF"
                                        )}
                                      </Button>
                                    </div>
                                  </PopoverContent>
                                </Popover>
                              </div>
                            </div>

                            {/* Axis Selection Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* X-Axis Card */}
                              <div className="bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4 border border-blue-100/50 dark:border-blue-800/30">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                    <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-300" />
                                  </div>
                                  <div>
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                      X-Axis Dimensions
                                    </label>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      Text & Category fields
                                    </p>
                                  </div>
                                </div>
                                <XAxisPopover />
                              </div>

                              {/* Y-Axis Card */}
                              <div className="bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-100/50 dark:border-green-800/30">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                                    <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-300" />
                                  </div>
                                  <div>
                                    <div className="flex items-center  justify-between gap-20">
                                      <label className="text-sm whitespace-nowrap font-semibold text-slate-700 dark:text-slate-300">
                                        Y-Axis Metrics
                                      </label>
                                      <div className="flex items-center bg-grren-100 dark:bg-green-900/20 py-1 px-1 rounded-lg whitespace-nowrap gap-1 border border-green-300 ">
                                        <Checkbox
                                          className="w-3 h-3 rounded-sm"
                                          checked={showCurrency}
                                          onCheckedChange={(checked) =>
                                            setShowCurrency(checked)
                                          }
                                        />
                                        <Label className="text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                          Show Currency
                                        </Label>
                                      </div>
                                    </div>

                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      Numeric fields & aggregation
                                    </p>
                                  </div>
                                </div>
                                <YAxisPopover />
                              </div>
                            </div>

                            {/* Configuration Sections */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {/* Color & Appearance */}
                              <div className="space-y-4">
                                <div className="bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-100/50 dark:border-purple-800/30">
                                  <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                    Color & Appearance
                                  </h5>

                                  <div className="space-y-3">
                                    <div className="space-y-2">
                                      <Label className="text-sm font-medium">
                                        Color Scheme
                                      </Label>
                                      <Select
                                        value={colorScheme}
                                        onValueChange={setColorScheme}
                                      >
                                        <SelectTrigger className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="backdrop-blur-sm z-[999999] bg-white/95 dark:bg-slate-900/95">
                                          <SelectItem value="default">
                                            Default (Static Colors)
                                          </SelectItem>
                                          <SelectItem value="ocean">
                                            Ocean
                                          </SelectItem>
                                          <SelectItem value="forest">
                                            Forest
                                          </SelectItem>
                                          <SelectItem value="sunset">
                                            Sunset
                                          </SelectItem>
                                          <SelectItem value="purple">
                                            Purple
                                          </SelectItem>
                                          <SelectItem value="monochrome">
                                            Monochrome
                                          </SelectItem>
                                          <SelectItem value="custom">
                                            <div className="flex items-center gap-2">
                                              <Palette className="h-4 w-4" />
                                              Custom Colors
                                            </div>
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    {colorScheme === "custom" && (
                                      <div className="mt-3 p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg border">
                                        <div className="flex items-center justify-between mb-3">
                                          <h6 className="text-sm font-medium">
                                            Custom Color Palette
                                          </h6>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={addCustomColor}
                                            disabled={customColors.length >= 12}
                                            className="h-7 px-2 text-xs hover:bg-green-50 dark:hover:bg-green-900/20"
                                          >
                                            + Add Color
                                          </Button>
                                        </div>

                                        <div className="grid grid-cols-4 gap-3">
                                          {customColors.map((color, index) => (
                                            <div
                                              key={index}
                                              className="relative group"
                                            >
                                              <div className="flex items-center gap-1">
                                                <input
                                                  type="color"
                                                  value={color}
                                                  onChange={(e) =>
                                                    updateCustomColor(
                                                      index,
                                                      e.target.value,
                                                    )
                                                  }
                                                  className="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
                                                  title={`Color ${index + 1}`}
                                                />
                                                {customColors.length > 1 && (
                                                  <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                      removeCustomColor(index)
                                                    }
                                                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                  >
                                                    <X className="h-3 w-3 text-red-500" />
                                                  </Button>
                                                )}
                                              </div>
                                              <div className="text-xs text-center mt-1 text-slate-500 font-mono">
                                                {color.toUpperCase()}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Data Labels */}
                                <div className="bg-gradient-to-br from-blue-50/50 to-cyan-50/50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-4 border border-blue-100/50 dark:border-blue-800/30">
                                  <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                    Data Labels
                                  </h5>

                                  <div className="space-y-3">
                                    <div className="flex items-center space-x-2">
                                      <Checkbox
                                        id="dataLabels"
                                        checked={
                                          chartType === "pie" ||
                                          chartType === "donut"
                                            ? showPieLabels
                                            : showDataLabels
                                        }
                                        onCheckedChange={
                                          chartType === "pie" ||
                                          chartType === "donut"
                                            ? setShowPieLabels
                                            : setShowDataLabels
                                        }
                                      />
                                      <Label
                                        htmlFor="dataLabels"
                                        className="text-sm"
                                      >
                                        Show Data Labels
                                      </Label>
                                    </div>
                                    {chartType === "funnel" && (
                                      <div className="space-y-4">
                                        <h5 className="font-medium text-sm">
                                          Funnel Options
                                        </h5>

                                        <div className="space-y-2">
                                          <Label className="text-sm">
                                            Funnel Width (%):
                                          </Label>
                                          <Input
                                            type="number"
                                            value={funnelWidth}
                                            onChange={(e) =>
                                              setFunnelWidth(
                                                Number(e.target.value),
                                              )
                                            }
                                            min="50"
                                            max="100"
                                          />
                                        </div>

                                        <div className="flex items-center space-x-2">
                                          <Checkbox
                                            id="showFunnelLabels"
                                            checked={showFunnelLabels}
                                            onCheckedChange={
                                              setShowFunnelLabels
                                            }
                                          />
                                          <Label
                                            htmlFor="showFunnelLabels"
                                            className="text-sm"
                                          >
                                            Show Funnel Labels
                                          </Label>
                                        </div>

                                        {showFunnelLabels && (
                                          <div className="space-y-2 ml-6">
                                            <Label className="text-sm">
                                              Label Position
                                            </Label>
                                            <Select
                                              value={funnelLabelPosition}
                                              onValueChange={
                                                setFunnelLabelPosition
                                              }
                                            >
                                              <SelectTrigger className="bg-white/80 dark:bg-slate-800/80">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="inside">
                                                  Inside
                                                </SelectItem>
                                                <SelectItem value="outside">
                                                  Outside
                                                </SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>
                                        )}

                                        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                                          <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                            <strong>Funnel Chart:</strong> Best
                                            for visualizing stages in a process
                                            where data decreases progressively
                                            (e.g., sales funnel, conversion
                                            rates). Data is automatically sorted
                                            by value in descending order.
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                    {(chartType === "pie" ||
                                    chartType === "donut"
                                      ? showPieLabels
                                      : showDataLabels) &&
                                      chartType !== "pie" &&
                                      chartType !== "donut" && (
                                        <div className="sm:ml-6 ml-0 space-y-3 animate-in fade-in-0 slide-in-from-top-2">
                                          <div className="space-y-2">
                                            <Label className="text-sm">
                                              Label Position
                                            </Label>
                                            <Select
                                              value={dataLabelPosition}
                                              onValueChange={
                                                setDataLabelPosition
                                              }
                                            >
                                              <SelectTrigger className="bg-white/80 dark:bg-slate-800/80">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent className="z-[999999]">
                                                <SelectItem value="top">
                                                  Top (Outside)
                                                </SelectItem>
                                                <SelectItem value="inside">
                                                  Inside
                                                </SelectItem>
                                                <SelectItem value="center">
                                                  Center
                                                </SelectItem>
                                                <SelectItem value="bottom">
                                                  Bottom
                                                </SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div className="space-y-2">
                                            <Label className="text-sm">
                                              Font Size
                                            </Label>
                                            <Input
                                              type="number"
                                              value={fontSize}
                                              onChange={(e) =>
                                                setFontSize(
                                                  Number(e.target.value),
                                                )
                                              }
                                              min="8"
                                              max="20"
                                              className="bg-white/80 dark:bg-slate-800/80"
                                            />
                                          </div>
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>

                              {/* Layout & Display */}
                              <div className="space-y-4">
                                <div className="bg-gradient-to-br from-orange-50/50 to-amber-50/50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-4 border border-orange-100/50 dark:border-orange-800/30">
                                  <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                    Layout & Display
                                  </h5>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="space-y-2">
                                      <Label className="text-sm font-medium">
                                        Sort Order
                                      </Label>
                                      <Select
                                        value={sortOrder}
                                        onValueChange={setSortOrder}
                                      >
                                        <SelectTrigger className="bg-white/80 dark:bg-slate-800/80 text-sm z-[999999]">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="z-[999999]">
                                          <SelectItem value="none">
                                            None
                                          </SelectItem>
                                          <SelectItem value="asc">
                                            Value: Ascending
                                          </SelectItem>
                                          <SelectItem value="desc">
                                            Value: Descending
                                          </SelectItem>
                                          <SelectItem value="alphaAsc">
                                            Name: A to Z
                                          </SelectItem>
                                          <SelectItem value="alphaDesc">
                                            Name: Z to A
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    <div className="space-y-2">
                                      <Label className="text-sm font-medium">
                                        Chart Height
                                      </Label>
                                      <Input
                                        type="number"
                                        value={chartHeight}
                                        onChange={(e) =>
                                          setChartHeight(Number(e.target.value))
                                        }
                                        min="300"
                                        max="800"
                                        className="bg-white/80 dark:bg-slate-800/80"
                                      />
                                    </div>

                                    <div className="space-y-2">
                                      <Label className="text-sm font-medium">
                                        Max Items
                                      </Label>
                                      <Input
                                        type="number"
                                        value={maxBarsToShow}
                                        onChange={(e) =>
                                          setMaxBarsToShow(
                                            Number(e.target.value),
                                          )
                                        }
                                        min="5"
                                        max="100"
                                        className="bg-white/80 dark:bg-slate-800/80"
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* Legend Options */}
                                <div className="bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-100/50 dark:border-green-800/30">
                                  <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                    Legend
                                  </h5>

                                  <div className="space-y-3">
                                    <div className="flex items-center space-x-2">
                                      <Checkbox
                                        id="showLegend"
                                        checked={showLegend}
                                        onCheckedChange={setShowLegend}
                                      />
                                      <Label
                                        htmlFor="showLegend"
                                        className="text-sm"
                                      >
                                        Show Legend
                                      </Label>
                                    </div>

                                    {showLegend && (
                                      <div className="sm:ml-6 ml-0 space-y-3 animate-in fade-in-0 slide-in-from-top-2">
                                        <div className="space-y-2">
                                          <Label className="text-sm">
                                            Position
                                          </Label>
                                          <Select
                                            value={legendPosition}
                                            onValueChange={setLegendPosition}
                                          >
                                            <SelectTrigger className="bg-white/80 dark:bg-slate-800/80">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="z-[999999]">
                                              <SelectItem value="top">
                                                Top
                                              </SelectItem>
                                              <SelectItem value="bottom">
                                                Bottom
                                              </SelectItem>
                                              <SelectItem value="left">
                                                Left
                                              </SelectItem>
                                              <SelectItem value="right">
                                                Right
                                              </SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <div className="space-y-2">
                                          <Label className="text-sm">
                                            Font Size
                                          </Label>
                                          <Input
                                            type="number"
                                            value={legendFontSize}
                                            onChange={(e) =>
                                              setLegendFontSize(
                                                Number(e.target.value),
                                              )
                                            }
                                            min="8"
                                            max="20"
                                            className="bg-white/80 dark:bg-slate-800/80"
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* General Settings */}
                            <div className="bg-gradient-to-br from-slate-50/50 to-gray-50/50 dark:from-slate-900/20 dark:to-gray-900/20 rounded-xl p-4 border border-slate-100/50 dark:border-slate-700/30">
                              <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                General Settings
                              </h5>

                              <div className="flex sm:flex-row flex-col items-start sm:items-center sm:space-x-6 gap-2 sm:gap-0">
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id="showGrid"
                                    checked={showGrid}
                                    onCheckedChange={setShowGrid}
                                  />
                                  <Label htmlFor="showGrid" className="text-sm">
                                    Show Grid
                                  </Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id="showTooltip"
                                    checked={showTooltip}
                                    onCheckedChange={setShowTooltip}
                                  />
                                  <Label
                                    htmlFor="showTooltip"
                                    className="text-sm"
                                  >
                                    Show Tooltip
                                  </Label>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                          <Button
                            variant="outline"
                            onClick={() => setShowSettings(false)}
                            className="hover:bg-slate-100 h-8 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={() => setShowSettings(false)}
                            className="bg-gradient-to-r h-8 from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                          >
                            Apply Changes
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex sm:flex-row flex-col gap-2  items-center justify-between">
            <div className="flex flex-row gap-1">
              {selectedYAxes.map((field) => (
                <Popover
                  open={openSumPopup}
                  onOpenChange={setOpenSumPopup}
                  key={field}
                >
                  <PopoverTrigger asChild>
                    <div className="cursor-pointer bg-white dark:bg-slate-950 p-2 rounded-lg border border-purple-200 dark:border-purple-800 shadow-sm shadow-purple-100 hover:shadow-md transition-shadow hover:bg-gray-50 dark:hover:bg-slate-800 group">
                      <div className="flex items-center justify-between gap-2">
                        <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-md group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors">
                          <BarChart3 className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="relative">
                          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-0.5 truncate">
                            {yAxisAggregations[field] || "SUM"} of{" "}
                            {formatFieldName(field)}
                          </div>
                          <div className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                            {formatValue(calculateTotal(field), field)}
                          </div>
                        </div>
                        <div className=" h-5 w-5 flex items-center justify-center mt-4 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                          {openSumPopup ? (
                            <ChevronUp className="h-3 w-3 text-purple-400 dark:text-purple-500" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-purple-400 dark:text-purple-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  </PopoverTrigger>

                  <PopoverContent
                    align="start"
                    className="w-full  p-0 shadow-xl border-slate-200 dark:border-slate-700"
                  >
                    <div className="max-h-full overflow-hidden">
                      {/* Header */}
                      <div>
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                          <div className="flex items-center justify-between gap-8">
                            {/* Left: Title and Description */}
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                <Settings2 className="h-4 w-4" />
                                Configure Axes
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Select X and Y axis fields
                              </p>
                            </div>

                            {/* Show Currency Name Toggle */}
                            <div className="flex items-center justify-center gap-3">
                              <Label
                                htmlFor="show-currency"
                                className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                              >
                                Show Currency Name
                              </Label>
                              <Switch
                                id="show-currency"
                                checked={showCurrency}
                                onCheckedChange={setShowCurrency}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 flex  w-full overflow-y-auto gap-2">
                        {/* X-Axis Section */}
                        <div className="space-y-3  w-full overflow-auto h-[calc(100vh-60vh)]">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                              <div className="p-1 bg-blue-100 dark:bg-blue-900/30 rounded">
                                <BarChart3 className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                              </div>
                              X-Axis (Dimensions)
                            </h5>
                            <Badge
                              variant="secondary"
                              className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                            >
                              {textFields.length}
                            </Badge>
                          </div>

                          {textFields.length > 0 ? (
                            <div className="space-y-2">
                              {textFields.map((textField) => (
                                <div
                                  key={`x-${textField}`}
                                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                >
                                  <Checkbox
                                    id={`x-${textField}`}
                                    checked={selectedXAxes.includes(textField)}
                                    onCheckedChange={(checked) =>
                                      handleXAxisChange(textField, checked)
                                    }
                                    className="data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                                  />
                                  <label
                                    htmlFor={`x-${textField}`}
                                    className="text-xs cursor-pointer flex-1 truncate text-slate-700 dark:text-slate-300"
                                  >
                                    {formatFieldName(textField)}
                                  </label>
                                  {selectedXAxes.includes(textField) && (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] px-1.5 py-0 h-4"
                                    >
                                      Selected
                                    </Badge>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-3">
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                No text fields available
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Y-Axis Section */}
                        <div className="space-y-3 w-full overflow-auto h-[calc(100vh-60vh)]">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                              <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded">
                                <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                              </div>
                              Y-Axis (Metrics)
                            </h5>
                            <Badge
                              variant="secondary"
                              className="text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            >
                              {numericFields.length}
                            </Badge>
                          </div>

                          {numericFields.length > 0 ? (
                            <div className="space-y-3">
                              {numericFields.map((numField) => (
                                <div
                                  key={`y-${numField}`}
                                  className="space-y-2 p-2 border rounded-lg bg-white/50 dark:bg-slate-800/50"
                                >
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`y-${numField}`}
                                      checked={selectedYAxes.includes(numField)}
                                      onCheckedChange={(checked) =>
                                        handleYAxisChange(numField, checked)
                                      }
                                      className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                                    />
                                    <label
                                      htmlFor={`y-${numField}`}
                                      className="text-xs cursor-pointer flex-1 truncate font-medium text-slate-700 dark:text-slate-300"
                                    >
                                      {formatFieldName(numField)}
                                    </label>
                                    {selectedYAxes.includes(numField) && (
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] px-1.5 py-0 h-4"
                                      >
                                        Selected
                                      </Badge>
                                    )}
                                  </div>

                                  {selectedYAxes.includes(numField) && (
                                    <div className="ml-6 space-y-2">
                                      <Label className="text-xs text-slate-500 dark:text-slate-400">
                                        Aggregation
                                      </Label>
                                      <div className="flex gap-1">
                                        {["SUM", "AVG", "COUNT"].map(
                                          (aggType) => (
                                            <Button
                                              key={aggType}
                                              type="button"
                                              variant={
                                                (yAxisAggregations[numField] ||
                                                  "SUM") === aggType
                                                  ? "default"
                                                  : "outline"
                                              }
                                              size="sm"
                                              onClick={() =>
                                                handleAggregationChange(
                                                  numField,
                                                  aggType,
                                                )
                                              }
                                              className={`text-xs h-6 px-2 ${
                                                (yAxisAggregations[numField] ||
                                                  "SUM") === aggType
                                                  ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-sm"
                                                  : "bg-white/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:shadow-md"
                                              }`}
                                            >
                                              {aggType}
                                            </Button>
                                          ),
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-3">
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                No numeric fields available
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20  ">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center justify-center gap-2">
                            <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              Show Values in
                            </Label>
                            <Select
                              value={displayFormat}
                              onValueChange={setDisplayFormat}
                            >
                              <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select format" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="D">
                                  <div className="flex flex-col">
                                    <span className="font-medium">Default</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="K">
                                  <div className="flex flex-col">
                                    <span className="font-medium">
                                      Thousands (K)
                                    </span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="M">
                                  <div className="flex flex-col">
                                    <span className="font-medium">
                                      Millions (M)
                                    </span>
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              ))}
            </div>

            {/* Y-Axes */}
            <div className="flex flex-row gap-1 items-center justify-between ">
              <div className="w-[150px]">
                {selectedYAxes.length > 0 && selectedRangeField && (
                  <div className="flex-1 ">
                    <div className="px-2  bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="space-y-1 text-xs">
                        <div className="flex w-full items-center justify-between">
                          <span
                            className="text-blue-700 dark:text-blue-300 truncate"
                            style={{ fontSize: "10px" }}
                          >
                            {formatFieldName(selectedRangeField)}
                          </span>
                          <div className="flex items-center gap-1 bg-transparent px-1 ">
                            <button
                              className="ml-1 text-red-500 text-[10px] underline"
                              onClick={() => {
                                setRangeMin(dataMin);
                                setRangeMax(dataMax);
                                setErrorMsg("");
                              }}
                            >
                              Reset
                            </button>
                          </div>
                        </div>

                        {errorMsg && (
                          <div className="text-red-500 text-[10px] text-center">
                            {errorMsg}
                          </div>
                        )}

                        {/* Compact Range Slider */}
                        <div
                          className="relative w-full h-1 flex items-center mt-1"
                          ref={sliderRef}
                        >
                          <div className="absolute w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-lg shadow-inner"></div>
                          <div
                            className="absolute h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg shadow-md"
                            style={{
                              left: `${valueToPercent(rangeMin)}%`,
                              width: `${
                                valueToPercent(rangeMax) -
                                valueToPercent(rangeMin)
                              }%`,
                            }}
                          ></div>

                          {/* Min thumb */}
                          <div
                            className={`absolute w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-lg cursor-pointer transform -translate-x-1/2 z-20 transition-transform hover:scale-110 ${
                              isDragging.min ? "scale-110" : ""
                            }`}
                            style={{ left: `${valueToPercent(rangeMin)}%` }}
                            onMouseDown={handleMouseDown("min")}
                          />

                          {/* Max thumb */}
                          <div
                            className={`absolute w-4 h-4 bg-indigo-500 border-2 border-white rounded-full shadow-lg cursor-pointer transform -translate-x-1/2 z-20 transition-transform hover:scale-110 ${
                              isDragging.max ? "scale-110" : ""
                            }`}
                            style={{ left: `${valueToPercent(rangeMax)}%` }}
                            onMouseDown={handleMouseDown("max")}
                          />
                          <Popover>
                            <PopoverTrigger asChild>
                              <div className="cursor-pointer inline-block">
                                <Legend
                                  formatter={(value) => formatFieldName(value)}
                                  wrapperStyle={{
                                    paddingTop: "20px",
                                    fontSize: `${legendFontSize}px`,
                                    cursor: "pointer",
                                  }}
                                  layout={
                                    legendPosition === "left" ||
                                    legendPosition === "right"
                                      ? "vertical"
                                      : "horizontal"
                                  }
                                  align={
                                    legendPosition === "left"
                                      ? "left"
                                      : legendPosition === "right"
                                        ? "right"
                                        : "center"
                                  }
                                  verticalAlign={
                                    legendPosition === "top" ? "top" : "bottom"
                                  }
                                />
                              </div>
                            </PopoverTrigger>

                            <PopoverContent className="w-64 p-2">
                              <ScrollArea className="h-32">
                                <div className="space-y-2">
                                  {textFields.length > 0 ? (
                                    textFields.map((field) => (
                                      <div
                                        key={`x-${field}`}
                                        className="flex items-center space-x-2"
                                      >
                                        <Checkbox
                                          id={`x-${field}`}
                                          checked={selectedXAxes.includes(
                                            field,
                                          )}
                                          onCheckedChange={(checked) =>
                                            handleXAxisChange(field, checked)
                                          }
                                        />
                                        <label
                                          htmlFor={`x-${field}`}
                                          className="text-xs cursor-pointer flex-1 truncate"
                                        >
                                          {formatFieldName(field)}
                                        </label>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-xs text-muted-foreground text-center py-4">
                                      No text fields found
                                    </p>
                                  )}
                                </div>
                              </ScrollArea>
                            </PopoverContent>
                          </Popover>

                          {/* Invisible range inputs for keyboard support */}
                          <input
                            type="range"
                            min={dataMin}
                            max={dataMax}
                            step={(dataMax - dataMin) / 100}
                            value={rangeMin}
                            onChange={(e) => {
                              const value = Number(e.target.value);
                              const adjusted = Math.max(
                                dataMin,
                                Math.min(value, rangeMax - 1),
                              );
                              setRangeMin(adjusted);
                            }}
                            className="absolute w-full h-1 bg-transparent appearance-none cursor-pointer opacity-0 z-10"
                          />
                          <input
                            type="range"
                            min={dataMin}
                            max={dataMax}
                            step={(dataMax - dataMin) / 100}
                            value={rangeMax}
                            onChange={(e) => {
                              const value = Number(e.target.value);
                              const adjusted = Math.min(
                                dataMax,
                                Math.max(value, rangeMin + 1),
                              );
                              setRangeMax(adjusted);
                            }}
                            className="absolute w-full h-1 bg-transparent appearance-none cursor-pointer opacity-0 z-10"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 bg-transparent px-1 w-full">
                            <input
                              type="number"
                              placeholder="Start"
                              value={tempRangeMin}
                              onChange={(e) => {
                                setTempRangeMin(e.target.value); // allow free typing
                              }}
                              onBlur={() => {
                                const num = parseFloat(tempRangeMin);
                                if (
                                  !isNaN(num) &&
                                  num < rangeMax &&
                                  num >= dataMin
                                ) {
                                  setRangeMin(num);
                                  setErrorMsg("");
                                } else {
                                  setErrorMsg(`Start must be ≥ ${dataMin}`);
                                  setTempRangeMin(rangeMin.toFixed(0)); // reset to valid
                                }
                              }}
                              className="w-full bg-transparent text-blue-600 dark:text-blue-400 text-left outline-none text-xs"
                              style={{ fontSize: "10px" }}
                            />

                            <input
                              type="number"
                              placeholder="End"
                              value={tempRangeMax}
                              onChange={(e) => {
                                setTempRangeMax(e.target.value); // allow free typing
                              }}
                              onBlur={() => {
                                const num = parseFloat(tempRangeMax);
                                if (
                                  !isNaN(num) &&
                                  num > rangeMin &&
                                  num <= dataMax
                                ) {
                                  setRangeMax(num);
                                  setErrorMsg("");
                                } else {
                                  setErrorMsg(`End must be ≤ ${dataMax}`);
                                  setTempRangeMax(rangeMax.toFixed(0)); // reset to valid
                                }
                              }}
                              className="w-full bg-transparent text-blue-600 dark:text-blue-400 text-right outline-none text-xs"
                              style={{ fontSize: "10px" }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        {/* Chart Content */}
        <CardContent className="relative p-0">
          {/* Loading indicator */}
          <div style={container}>
            {isLoading && (
              <div
                id={`chart-container-${ChartNo}`}
                className="w-full h-full min-h-[300px]"
                style={{
                  height: `${chartHeight}px`,
                  maxHeight: "calc(100vh - 300px)",
                  inner,
                }}
              >
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-500 mt-6"></div>
                </div>
              </div>
            )}
          </div>
          {chartData.length > 0 &&
          selectedXAxes.length > 0 &&
          selectedYAxes.length > 0 ? (
            <div style={container}>
              <div
                id={`chart-container-${ChartNo}`}
                className="w-full h-full min-h-[300px]"
                style={{
                  height: `${chartHeight}px`,
                  maxHeight: "calc(100vh - 300px)",
                  inner,
                }}
              >
                <ResponsiveContainer width="100%" height="100%" debounce={150}>
                  {renderChart()}
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground">
              <div className="mt-4 text-center px-4"></div>
            </div>
          )}
        </CardContent>

        {fullDataLength > itemsPerPage && (
          <div className="flex justify-center items-center gap-1 pb-2 px-4">
            {!showFullChart && (
              <>
                <Button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="h-5 px-2 text-xs"
                >
                  Previous
                </Button>

                <span className="text-xs">
                  {currentPage} of {totalPages}
                </span>

                <Button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="h-5 px-2 text-xs"
                >
                  Next
                </Button>
              </>
            )}

            {fullDataLength > itemsPerPage && (
              <Button
                onClick={() => setShowFullChart((prev) => !prev)}
                variant="outline"
                className="h-5 px-2 text-xs"
              >
                {showFullChart ? "Compact View" : "View All"}
              </Button>
            )}
          </div>
        )}
      </Card>

      {/* Chart Dialog */}
      <Dialog open={openChartDialog} onOpenChange={setOpenChartDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          {selectedChartData && <ChartDetails {...selectedChartData} />}
        </DialogContent>
      </Dialog>

      {/* Fullscreen Dialog */}
      <Dialog open={isFullscreenOpen} onOpenChange={setIsFullscreenOpen}>
        <DialogContent
          className={`w-screen h-screen p-0 ${
            showFullScreenSettings ? "overflow-hidden" : "overflow-auto"
          }`}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex px-4 pr-10 py-4 items-center justify-between border-b bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/50 dark:to-purple-900/50">
              <div className="flex items-center ">
                <h3 className="text-lg font-bold">{customTitle}</h3>
                {showCurrency && (
                  <p className="text-lg font-bold">
                    in {userData?.companyCurrName || "USD"}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                {/* TABLE DIALOG */}
                <Dialog
                  open={isTableDialogOpen}
                  onOpenChange={(open) => {
                    setIsTableDialogOpen(open);
                    if (!open) {
                      setShowFullTableData(false);
                      setFullTableData([]);
                    }
                  }}
                >
                  <TooltipProvider>
                    <FormateTooltip>
                      <TooltipTrigger asChild>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900 dark:to-green-900"
                          >
                            <Table className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Table View</p>
                      </TooltipContent>
                    </FormateTooltip>
                  </TooltipProvider>

                  <DialogContent className="max-w-5xl h-[96vh] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between px-3 mb-1">
                      <h4 className="text-lg font-bold">
                        Table View - {customTitle}
                        {showFullTableData && (
                          <span className="ml-2 text-sm text-blue-600 dark:text-blue-400">
                            (Full Data - {fullTableData.length} rows)
                          </span>
                        )}
                      </h4>

                      <div className="flex items-center justify-center gap-2">
                        {showFullTableData && (
                          <p className="text-sm bg-blue-50 dark:bg-blue-900/20 rounded-lg px-2 py-1.5 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300">
                            <strong>Note:</strong> Displaying all raw data (
                            {fullTableData.length} rows)
                          </p>
                        )}
                        <Button
                          variant={showFullTableData ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            if (!showFullTableData) {
                              fetchFullTableData();
                            } else {
                              setShowFullTableData(false);
                              setFullTableData([]);
                              setColumnFilters([]);
                              setGlobalFilter("");
                            }
                          }}
                          disabled={isLoadingFullData}
                          className="gap-2"
                        >
                          {isLoadingFullData ? (
                            <>
                              <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              Loading...
                            </>
                          ) : showFullTableData ? (
                            <>
                              <Eye className="w-4 h-4" />
                              Show Grouped Data
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4" />
                              Show Full Data
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* TABLE TOOLBAR */}
                    <div className="mb-1">
                      <TableListToolBar
                        columnFilters={columnFilters}
                        setColumnFilters={setColumnFilters}
                        columnValues={columnValues}
                        onClearFilters={clearAllFilters}
                        tableRef={tableRef}
                        filteredData={filteredTableData}
                        visibleColumns={visibleColumns}
                        setVisibleColumns={setVisibleColumns}
                        allColumns={
                          showFullTableData
                            ? allColumns
                            : [...selectedXAxes, ...selectedYAxes]
                        }
                        globalFilter={globalFilter}
                        setGlobalFilter={setGlobalFilter}
                        badgeTitle={customTitle}
                        selectedRows={selectedRows}
                      />
                    </div>

                    {/* TABLE CONTAINER */}
                    <div
                      className="overflow-auto rounded-lg border flex-1"
                      ref={tableRef}
                    >
                      <table className="w-full border text-sm text-left">
                        <thead className="bg-slate-100 border font-sans  text-gray-700 dark:text-gray-400 font-semibold dark:bg-slate-800 sticky top-0 z-10">
                          <tr>
                            {visibleColumns.map((field) => {
                              // detect if numeric column
                              const sampleValue = paginatedData?.find(
                                (r) =>
                                  r[field] !== null && r[field] !== undefined,
                              )?.[field];
                              const isNumberHeader =
                                typeof sampleValue === "number" ||
                                (!isNaN(sampleValue) && sampleValue !== "");

                              return (
                                <th
                                  key={field}
                                  className={`p-2 whitespace-nowrap border text-left`}
                                >
                                  <div
                                    className={`flex items-center gap-1 ${
                                      isNumberHeader
                                        ? "justify-end"
                                        : "justify-between"
                                    }`}
                                  >
                                    <span>{formatFieldName(field)}</span>

                                    <div onClick={(e) => e.stopPropagation()}>
                                      <ExcelFilter
                                        column={field}
                                        columnValues={columnValues}
                                        columnFilters={columnFilters}
                                        setColumnFilters={setColumnFilters}
                                      />
                                    </div>
                                  </div>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>

                        <tbody>
                          {paginatedData.length === 0 ? (
                            <tr>
                              <td
                                colSpan={visibleColumns.length}
                                className="p-4 text-center text-muted-foreground"
                              >
                                No data found
                              </td>
                            </tr>
                          ) : (
                            paginatedData.map((row, index) => (
                              <tr key={index}>
                                {visibleColumns.map((field) => {
                                  const isNumber =
                                    typeof row[field] === "number" ||
                                    !isNaN(row[field]);

                                  return (
                                    <td
                                      key={field}
                                      className={`p-2 border text-xs font-normal whitespace-nowrap pr-5 ${
                                        isNumber
                                          ? "text-right font-mono font-semibold"
                                          : "text-left font-sans"
                                      }`}
                                    >
                                      {isNumber
                                        ? Number(row[field]).toLocaleString()
                                        : (row[field] ?? "")}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))
                          )}
                        </tbody>

                        {/* ================= TOTAL ROW ================= */}
                        {paginatedData.length > 0 && (
                          <tfoot>
                            <tr className="bg-slate-200 border-t font-bold dark:bg-slate-700">
                              {visibleColumns.map((field, index) => {
                                const isNumeric = paginatedData.some(
                                  (row) => !isNaN(row[field]),
                                );

                                const total = isNumeric
                                  ? paginatedData.reduce(
                                      (acc, row) =>
                                        acc + (Number(row[field]) || 0),
                                      0,
                                    )
                                  : null;

                                return (
                                  <td
                                    key={field}
                                    className={`p-2 pr-5 whitespace-nowrap ${
                                      isNumeric
                                        ? "text-right font-mono"
                                        : "text-left"
                                    }`}
                                  >
                                    {index === 0
                                      ? "TOTAL"
                                      : isNumeric
                                        ? total.toLocaleString()
                                        : ""}
                                  </td>
                                );
                              })}
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="">
                      <CustomPagination
                        currentPage={currentTablePage}
                        totalItems={filteredTableData.length}
                        itemsPerPage={tableItemsPerPage}
                        onPageChange={setCurrentTablePage}
                        onItemsPerPageChange={setTableItemsPerPage}
                      />
                    </div>
                  </DialogContent>
                </Dialog>

                {/* SETTINGS */}
                <Button
                  variant="outline"
                  size="sm"
                  className="relative flex-1 sm:flex-none bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/50 dark:to-blue-900/50 border-purple-200/60 dark:border-purple-700/60 hover:shadow-lg hover:scale-105 transition-all duration-300 group overflow-hidden"
                  onClick={() => setShowFullScreenSettings(true)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Settings className="h-4 w-4 text-purple-600 dark:text-purple-300 group-hover:scale-110 transition-transform duration-300" />
                </Button>
              </div>
            </div>

            {showFullScreenSettings && (
              <div className="fixed inset-0 z-[999999] bg-gray-800/50 dark:bg-slate-900 flex items-center justify-center p-4 animate-in fade-in duration-300">
                <div className="bg-white   dark:bg-slate-900 sm:rounded-xl rounded-xl shadow-4xl bg-gradient-to-r from-purple-50/60 to-blue-50/60 dark:from-purple-900/30 dark:to-blue-900/30 border  border-gray-300 dark:border-slate-700/60 max-w-3xl w-full max-h-[90vh] overflow-hidden">
                  <div className="flex flex-col max-h-[90vh]">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-slate-700 bg-gradient-to-r from-purple-50/60 to-blue-50/60 dark:from-purple-900/30 dark:to-blue-900/30">
                      <div className="space-y-1">
                        <h4 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                          Chart Customization
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          Fine-tune your chart appearance and behavior
                        </p>
                      </div>
                      <button
                        onClick={() => setShowFullScreenSettings(false)}
                        className="h-6 w-6 rounded-lg flex items-center justify-center hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto">
                      <div className="p-4 space-y-4">
                        {/* Chart Type + Download */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div>
                            <h5 className="font-semibold text-slate-800 dark:text-slate-200">
                              Chart Type
                            </h5>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                              Select the type of chart to display your data
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <Select
                              value={chartType}
                              onValueChange={setChartType}
                            >
                              <SelectTrigger className="w-48 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-300">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="backdrop-blur-sm z-[999999] bg-white/95 dark:bg-slate-900/95 border-slate-200/60 dark:border-slate-700/60">
                                <SelectItem
                                  value="bar"
                                  className="focus:bg-purple-50 dark:focus:bg-purple-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <BarChart3 className="h-4 w-4 text-blue-500" />
                                    <span>Vertical Bar Chart</span>
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="stackedBar"
                                  className="focus:bg-blue-50 dark:focus:bg-blue-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <ChartColumnStacked className="h-4 w-4 text-green-500" />
                                    <span>Stacked Bar Chart</span>
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="horizontalBar"
                                  className="focus:bg-orange-50 dark:focus:bg-orange-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <ChartBar className="h-4 w-4 text-orange-500" />
                                    <span>Horizontal Bar Chart</span>
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="horizontalStackedBar"
                                  className="focus:bg-red-50 dark:focus:bg-red-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <ChartBarStacked className="h-4 w-4 text-red-500" />
                                    <span>Horizontal Stacked Bar</span>
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="line"
                                  className="focus:bg-purple-50 dark:focus:bg-purple-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-purple-500" />
                                    Line Chart
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="area"
                                  className="focus:bg-green-50 dark:focus:bg-green-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <AreaChartIcon className="h-4 w-4 text-green-500" />
                                    Area Chart
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="pie"
                                  className="focus:bg-pink-50 dark:focus:bg-pink-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <PieChartIcon className="h-4 w-4 text-pink-500" />
                                    Pie Chart
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="donut"
                                  className="focus:bg-indigo-50 dark:focus:bg-indigo-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <PieChartIcon className="h-4 w-4 text-indigo-500" />
                                    Donut Chart
                                  </div>
                                </SelectItem>
                                <SelectItem
                                  value="funnel"
                                  className="focus:bg-yellow-50 dark:focus:bg-yellow-900/20"
                                >
                                  <div className="flex items-center gap-2">
                                    <TrendingDown className="h-4 w-4 text-yellow-500" />
                                    Funnel Chart
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>

                            {/* Download Button */}
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="relative flex-1 sm:flex-none bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/50 dark:to-emerald-900/50 border-green-200/60 dark:border-green-700/60 hover:shadow-md hover:scale-105 transition-all duration-300 group overflow-hidden"
                                >
                                  <div className="absolute  inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                  <Download className="h-4 w-4 text-green-600 dark:text-green-300 group-hover:scale-110 transition-transform duration-300" />
                                </Button>
                              </PopoverTrigger>

                              <PopoverContent className="w-48 p-3 z-[999999] backdrop-blur-sm bg-white/95 dark:bg-slate-900/95 border-slate-200/60 dark:border-slate-700/60 shadow-xl animate-in fade-in-0 zoom-in-95">
                                <div className="space-y-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={exportChartData}
                                    className="w-full justify-start text-sm hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-300"
                                  >
                                    Export CSV
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={exportToPDF}
                                    disabled={isGeneratingPDF}
                                    className="w-full justify-start text-sm hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors duration-300"
                                  >
                                    {isGeneratingPDF ? (
                                      <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                                        Generating...
                                      </div>
                                    ) : (
                                      "Export PDF"
                                    )}
                                  </Button>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>

                        {/* Axis Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* X-Axis */}
                          <div className="bg-gradient-to-br from-blue-50/60 to-purple-50/60 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-5 border border-blue-200/40 dark:border-blue-700/30">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-blue-100 dark:bg-blue-900/60 rounded-lg">
                                <svg
                                  className="w-5 h-5 text-blue-600 dark:text-blue-300"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                  />
                                </svg>
                              </div>
                              <div>
                                <h6 className="font-semibold text-slate-800 dark:text-slate-200">
                                  X-Axis Dimensions
                                </h6>
                                <p className="text-xs text-slate-600 dark:text-slate-400">
                                  Text & Category fields
                                </p>
                              </div>
                            </div>
                            <XAxisFullScreenPopover
                              selectedXAxes={selectedXAxes}
                              textFields={textFields}
                              availableCategories={availableCategories}
                              selectedCategories={selectedCategories}
                              formatFieldName={formatFieldName}
                              handleXAxisChange={handleXAxisChange}
                              handleCategoryChange={handleCategoryChange}
                              selectAllCategories={selectAllCategories}
                              deselectAllCategories={deselectAllCategories}
                            />
                          </div>

                          {/* Y-Axis */}
                          <div className="bg-gradient-to-br from-green-50/60 to-emerald-50/60 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200/40 dark:border-green-700/30">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-100 dark:bg-green-900/60 rounded-lg">
                                  <svg
                                    className="w-5 h-5 text-green-600 dark:text-green-300"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                                    />
                                  </svg>
                                </div>
                                <div>
                                  <h6 className="font-semibold text-slate-800 dark:text-slate-200">
                                    Y-Axis Metrics
                                  </h6>
                                  <p className="text-xs line-clamp-1 text-slate-600 dark:text-slate-400">
                                    Numeric fields & aggregation
                                  </p>
                                </div>
                              </div>
                              <label className="flex border border-green-300 bg-green-100 px-2 py-1 rounded-lg items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={showCurrency}
                                  onChange={(e) =>
                                    setShowCurrency(e.target.checked)
                                  }
                                  className="w-3 h-3 text-green-600 rounded bg-green-100 border border-green-300 focus:ring-green-500"
                                />
                                <span className="text-xs font-medium whitespace-nowrap text-green-600 dark:text-green-300">
                                  Show Currency
                                </span>
                              </label>
                            </div>
                            <YAxisFullScreenPopover
                              selectedYAxes={selectedYAxes}
                              numericFields={numericFields}
                              yAxisAggregations={yAxisAggregations}
                              formatFieldName={formatFieldName}
                              handleYAxisChange={handleYAxisChange}
                              handleAggregationChange={handleAggregationChange}
                            />
                          </div>
                        </div>

                        {/* Configuration Sections */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Color & Appearance */}
                          <div className="space-y-4">
                            <div className="bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-100/50 dark:border-purple-800/30">
                              <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                Color & Appearance
                              </h5>

                              <div className="space-y-3">
                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">
                                    Color Scheme
                                  </Label>
                                  <Select
                                    value={colorScheme}
                                    onValueChange={setColorScheme}
                                  >
                                    <SelectTrigger className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="backdrop-blur-sm z-[999999] bg-white/95 dark:bg-slate-900/95">
                                      <SelectItem value="default">
                                        Default (Static Colors)
                                      </SelectItem>
                                      <SelectItem value="ocean">
                                        Ocean
                                      </SelectItem>
                                      <SelectItem value="forest">
                                        Forest
                                      </SelectItem>
                                      <SelectItem value="sunset">
                                        Sunset
                                      </SelectItem>
                                      <SelectItem value="purple">
                                        Purple
                                      </SelectItem>
                                      <SelectItem value="monochrome">
                                        Monochrome
                                      </SelectItem>
                                      <SelectItem value="custom">
                                        <div className="flex items-center gap-2">
                                          <Palette className="h-4 w-4" />
                                          Custom Colors
                                        </div>
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                {colorScheme === "custom" && (
                                  <div className="mt-3 p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg border">
                                    <div className="flex items-center justify-between mb-3">
                                      <h6 className="text-sm font-medium">
                                        Custom Color Palette
                                      </h6>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={addCustomColor}
                                        disabled={customColors.length >= 12}
                                        className="h-7 px-2 text-xs hover:bg-green-50 dark:hover:bg-green-900/20"
                                      >
                                        + Add Color
                                      </Button>
                                    </div>

                                    <div className="grid grid-cols-4 gap-3">
                                      {customColors.map((color, index) => (
                                        <div
                                          key={index}
                                          className="relative group"
                                        >
                                          <div className="flex items-center gap-1">
                                            <input
                                              type="color"
                                              value={color}
                                              onChange={(e) =>
                                                updateCustomColor(
                                                  index,
                                                  e.target.value,
                                                )
                                              }
                                              className="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
                                              title={`Color ${index + 1}`}
                                            />
                                            {customColors.length > 1 && (
                                              <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() =>
                                                  removeCustomColor(index)
                                                }
                                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-50 dark:hover:bg-red-900/20"
                                              >
                                                <X className="h-3 w-3 text-red-500" />
                                              </Button>
                                            )}
                                          </div>
                                          <div className="text-xs text-center mt-1 text-slate-500 font-mono">
                                            {color.toUpperCase()}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Data Labels */}
                            <div className="bg-gradient-to-br from-blue-50/50 to-cyan-50/50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-4 border border-blue-100/50 dark:border-blue-800/30">
                              <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                Data Labels
                              </h5>

                              <div className="space-y-3">
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id="dataLabels"
                                    checked={
                                      chartType === "pie" ||
                                      chartType === "donut"
                                        ? showPieLabels
                                        : showDataLabels
                                    }
                                    onCheckedChange={
                                      chartType === "pie" ||
                                      chartType === "donut"
                                        ? setShowPieLabels
                                        : setShowDataLabels
                                    }
                                  />
                                  <Label
                                    htmlFor="dataLabels"
                                    className="text-sm"
                                  >
                                    Show Data Labels
                                  </Label>
                                </div>
                                {chartType === "funnel" && (
                                  <div className="space-y-4">
                                    <h5 className="font-medium text-sm">
                                      Funnel Options
                                    </h5>

                                    <div className="space-y-2">
                                      <Label className="text-sm">
                                        Funnel Width (%):
                                      </Label>
                                      <Input
                                        type="number"
                                        value={funnelWidth}
                                        onChange={(e) =>
                                          setFunnelWidth(Number(e.target.value))
                                        }
                                        min="50"
                                        max="100"
                                      />
                                    </div>

                                    <div className="flex items-center space-x-2">
                                      <Checkbox
                                        id="showFunnelLabels"
                                        checked={showFunnelLabels}
                                        onCheckedChange={setShowFunnelLabels}
                                      />
                                      <Label
                                        htmlFor="showFunnelLabels"
                                        className="text-sm"
                                      >
                                        Show Funnel Labels
                                      </Label>
                                    </div>

                                    {showFunnelLabels && (
                                      <div className="space-y-2 ml-6">
                                        <Label className="text-sm">
                                          Label Position
                                        </Label>
                                        <Select
                                          value={funnelLabelPosition}
                                          onValueChange={setFunnelLabelPosition}
                                        >
                                          <SelectTrigger className="bg-white/80 dark:bg-slate-800/80">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="inside">
                                              Inside
                                            </SelectItem>
                                            <SelectItem value="outside">
                                              Outside
                                            </SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    )}

                                    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                        <strong>Funnel Chart:</strong> Best for
                                        visualizing stages in a process where
                                        data decreases progressively (e.g.,
                                        sales funnel, conversion rates). Data is
                                        automatically sorted by value in
                                        descending order.
                                      </p>
                                    </div>
                                  </div>
                                )}
                                {(chartType === "pie" || chartType === "donut"
                                  ? showPieLabels
                                  : showDataLabels) &&
                                  chartType !== "pie" &&
                                  chartType !== "donut" && (
                                    <div className="sm:ml-6 ml-0 space-y-3 animate-in fade-in-0 slide-in-from-top-2">
                                      <div className="space-y-2">
                                        <Label className="text-sm">
                                          Label Position
                                        </Label>
                                        <Select
                                          value={dataLabelPosition}
                                          onValueChange={setDataLabelPosition}
                                        >
                                          <SelectTrigger className="bg-white/80 dark:bg-slate-800/80">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent className="z-[999999]">
                                            <SelectItem value="top">
                                              Top (Outside)
                                            </SelectItem>
                                            <SelectItem value="inside">
                                              Inside
                                            </SelectItem>
                                            <SelectItem value="center">
                                              Center
                                            </SelectItem>
                                            <SelectItem value="bottom">
                                              Bottom
                                            </SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>

                                      <div className="space-y-2">
                                        <Label className="text-sm">
                                          Font Size
                                        </Label>
                                        <Input
                                          type="number"
                                          value={fontSize}
                                          onChange={(e) =>
                                            setFontSize(Number(e.target.value))
                                          }
                                          min="8"
                                          max="20"
                                          className="bg-white/80 dark:bg-slate-800/80"
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
                            </div>
                          </div>

                          {/* Layout & Display */}
                          <div className="space-y-4">
                            <div className="bg-gradient-to-br from-orange-50/50 to-amber-50/50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-4 border border-orange-100/50 dark:border-orange-800/30">
                              <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                Layout & Display
                              </h5>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">
                                    Sort Order
                                  </Label>
                                  <Select
                                    value={sortOrder}
                                    onValueChange={setSortOrder}
                                  >
                                    <SelectTrigger className="bg-white/80 dark:bg-slate-800/80 text-sm z-[999999]">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="z-[999999]">
                                      <SelectItem value="none">None</SelectItem>
                                      <SelectItem value="asc">
                                        Value: Ascending
                                      </SelectItem>
                                      <SelectItem value="desc">
                                        Value: Descending
                                      </SelectItem>
                                      <SelectItem value="alphaAsc">
                                        Name: A to Z
                                      </SelectItem>
                                      <SelectItem value="alphaDesc">
                                        Name: Z to A
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">
                                    Chart Height
                                  </Label>
                                  <Input
                                    type="number"
                                    value={chartHeight}
                                    onChange={(e) =>
                                      setChartHeight(Number(e.target.value))
                                    }
                                    min="300"
                                    max="800"
                                    className="bg-white/80 dark:bg-slate-800/80"
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">
                                    Max Items
                                  </Label>
                                  <Input
                                    type="number"
                                    value={maxBarsToShow}
                                    onChange={(e) =>
                                      setMaxBarsToShow(Number(e.target.value))
                                    }
                                    min="5"
                                    max="100"
                                    className="bg-white/80 dark:bg-slate-800/80"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Legend Options */}
                            <div className="bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-100/50 dark:border-green-800/30">
                              <h5 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">
                                Legend
                              </h5>

                              <div className="space-y-3">
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id="showLegend"
                                    checked={showLegend}
                                    onCheckedChange={setShowLegend}
                                  />
                                  <Label
                                    htmlFor="showLegend"
                                    className="text-sm"
                                  >
                                    Show Legend
                                  </Label>
                                </div>

                                {showLegend && (
                                  <div className="sm:ml-6 ml-0 space-y-3 animate-in fade-in-0 slide-in-from-top-2">
                                    <div className="space-y-2">
                                      <Label className="text-sm">
                                        Position
                                      </Label>
                                      <Select
                                        value={legendPosition}
                                        onValueChange={setLegendPosition}
                                      >
                                        <SelectTrigger className="bg-white/80 dark:bg-slate-800/80">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="z-[999999]">
                                          <SelectItem value="top">
                                            Top
                                          </SelectItem>
                                          <SelectItem value="bottom">
                                            Bottom
                                          </SelectItem>
                                          <SelectItem value="left">
                                            Left
                                          </SelectItem>
                                          <SelectItem value="right">
                                            Right
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    <div className="space-y-2">
                                      <Label className="text-sm">
                                        Font Size
                                      </Label>
                                      <Input
                                        type="number"
                                        value={legendFontSize}
                                        onChange={(e) =>
                                          setLegendFontSize(
                                            Number(e.target.value),
                                          )
                                        }
                                        min="8"
                                        max="20"
                                        className="bg-white/80 dark:bg-slate-800/80"
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* General Settings */}
                        <div className="bg-gradient-to-br from-slate-50/60 to-gray-50/60 dark:from-slate-900/20 dark:to-gray-900/20 rounded-xl p-5 border border-slate-200/40 dark:border-slate-700/30">
                          <h5 className="font-semibold mb-4 text-slate-800 dark:text-slate-200">
                            General Settings
                          </h5>
                          <div className="flex flex-wrap gap-8">
                            <label className="flex items-center gap-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={showGrid}
                                onChange={(e) => setShowGrid(e.target.checked)}
                                className="w-4 h-4 text-purple-600 rounded"
                              />
                              <span className="text-sm">Show Grid</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={showTooltip}
                                onChange={(e) =>
                                  setShowTooltip(e.target.checked)
                                }
                                className="w-4 h-4 text-purple-600 rounded"
                              />
                              <span className="text-sm">Show Tooltip</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
                      <button
                        onClick={() => setShowFullScreenSettings(false)}
                        className="px-2 py-1 text-sm  rounded-sm border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => setShowFullScreenSettings(false)}
                        className="px-2 py-1 text-sm rounded-sm bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium shadow-lg transition"
                      >
                        Apply Changes
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Summary header */}
            <div className="flex p-3 flex-row gap-2 flex-wrap items-center justify-between">
              <div className="flex flex-row gap-1">
                {selectedYAxes.map((field) => (
                  <div key={field} className="relative group">
                    <div className="cursor-pointer bg-white dark:bg-slate-950 p-2 rounded-lg border border-purple-200 dark:border-purple-800 shadow-sm shadow-purple-100 hover:shadow-md transition-shadow hover:bg-gray-50 dark:hover:bg-slate-800 group">
                      <div className="flex items-center justify-between gap-2">
                        <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-md group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors">
                          <BarChart3 className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="relative">
                          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-0.5 truncate">
                            {yAxisAggregations[field] || "SUM"} of{" "}
                            {formatFieldName(field)}
                          </div>
                          <div className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                            {formatValue(calculateTotal(field), field)}
                          </div>
                        </div>
                        <div className=" h-5 w-5 flex items-center justify-center mt-4 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                          {openSumPopup ? (
                            <ChevronUp className="h-3 w-3 text-purple-400 dark:text-purple-500" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-purple-400 dark:text-purple-500" />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="absolute z-50 hidden group-hover:block min-w-[280px]  bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-4 mt-1">
                      <div className="max-h-80 overflow-x-hidden overflow-y-auto">
                        <div>
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                            <div className="flex  items-center justify-between gap-8">
                              {/* Left: Title and Description */}
                              <div className="flex  flex-col min-w-0">
                                <h4 className="text-sm font-semibold whitespace-nowrap text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                  <Settings2 className="h-4 w-4" />
                                  Configure Axes
                                </h4>
                                <p className="text-xs whitespace-nowrap text-slate-500 dark:text-slate-400 mt-1">
                                  Select X and Y axis fields
                                </p>
                              </div>

                              {/* Show Currency Name Toggle */}
                              <div className="flex flex-col items-center justify-center gap-3">
                                <Label
                                  htmlFor="show-currency"
                                  className="text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                                >
                                  Show Currency Name
                                </Label>
                                <Switch
                                  id="show-currency"
                                  checked={showCurrency}
                                  onCheckedChange={setShowCurrency}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-4 flex items-center justify-between gap-4">
                          {/* Y-Axis Fields Section */}
                          {numericFields.length > 0 && (
                            <div>
                              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 pb-1 border-b border-gray-200 dark:border-gray-700">
                                Y-Axis (Metrics)
                              </h4>
                              <div className="space-y-3">
                                {numericFields.map((numField) => (
                                  <div
                                    key={`y-${numField}`}
                                    className="space-y-1 p-1 border border-gray-100 dark:border-slate-700 rounded"
                                  >
                                    <div className="flex items-center justify-between space-x-2">
                                      <label
                                        htmlFor={`y-${numField}`}
                                        className="text-xs cursor-pointer flex-1 truncate font-medium text-gray-700 dark:text-gray-300"
                                      >
                                        {formatFieldName(numField)}
                                      </label>
                                      <Checkbox
                                        id={`y-${numField}`}
                                        checked={selectedYAxes.includes(
                                          numField,
                                        )}
                                        onCheckedChange={(checked) =>
                                          handleYAxisChange(numField, checked)
                                        }
                                        className="h-3.5 w-3.5"
                                      />
                                    </div>

                                    {selectedYAxes.includes(numField) && (
                                      <div className="ml-3 space-y-1">
                                        <div className="flex gap-1">
                                          {["SUM", "AVG", "COUNT"].map(
                                            (aggType) => (
                                              <button
                                                key={aggType}
                                                type="button"
                                                onClick={() =>
                                                  handleAggregationChange(
                                                    numField,
                                                    aggType,
                                                  )
                                                }
                                                className={`px-2 py-1 text-xs rounded-md border transition-all duration-200 ${
                                                  (yAxisAggregations[
                                                    numField
                                                  ] || "SUM") === aggType
                                                    ? "bg-blue-500 text-white border-blue-500 shadow-sm"
                                                    : "bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-slate-600"
                                                }`}
                                              >
                                                {aggType}
                                              </button>
                                            ),
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* X-Axis Fields Section */}
                          {textFields.length > 0 && (
                            <div>
                              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 pb-1 border-b border-gray-200 dark:border-gray-700">
                                X-Axis (Dimensions)
                              </h4>
                              <div className="space-y-2">
                                {textFields.map((textField) => (
                                  <div
                                    key={`x-${textField}`}
                                    className="flex items-center justify-between space-x-2 p-1 hover:bg-gray-50 dark:hover:bg-slate-800 rounded"
                                  >
                                    <label
                                      htmlFor={`x-${textField}`}
                                      className="text-xs cursor-pointer flex-1 truncate text-gray-700 dark:text-gray-300"
                                    >
                                      {formatFieldName(textField)}
                                    </label>
                                    <Checkbox
                                      id={`x-${textField}`}
                                      checked={selectedXAxes.includes(
                                        textField,
                                      )}
                                      onCheckedChange={(checked) =>
                                        handleXAxisChange(textField, checked)
                                      }
                                      className="h-3.5 w-3.5"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Show message if no fields */}
                          {textFields.length === 0 &&
                            numericFields.length === 0 && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">
                                No fields available
                              </p>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Filter Display */}
              <div
                onClick={() => setIsFilterDisplayDialogOpen(true)}
                className="flex items-center justify-center"
              >
                <span className="hidden sm:block sm:text-center sm:text-xs sm:font-semibold sm:cursor-pointer sm:hover:text-blue-600 dark:sm:hover:text-blue-400 sm:transition-colors sm:underline sm:decoration-dotted sm:whitespace-normal">
                  {chartFilterDisplayState || ""}
                </span>
                <span className="sm:hidden block items-center justify-center cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <FilterIcon size={16} />
                </span>
              </div>

              <div className="flex flex-row gap-1 items-center justify-between">
                {/* X-Axis Category Filter (Legend) */}
                {selectedXAxes.length > 0 && (
                  <div className="w-[140px]">
                    <Popover>
                      <PopoverTrigger asChild></PopoverTrigger>
                      <PopoverContent className="w-64 p-3">
                        <div className="space-y-3">
                          {selectedXAxes.map((xField) => (
                            <div key={xField} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                  {formatFieldName(xField)}
                                </h4>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => selectAllCategories(xField)}
                                    className="h-5 px-2 text-xs hover:bg-green-50 dark:hover:bg-green-900/20"
                                  >
                                    All
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      deselectAllCategories(xField)
                                    }
                                    className="h-5 px-2 text-xs hover:bg-red-50 dark:hover:bg-red-900/20"
                                  >
                                    None
                                  </Button>
                                </div>
                              </div>
                              <ScrollArea className="h-24">
                                <div className="space-y-1">
                                  {(availableCategories[xField] || []).map(
                                    (value) => (
                                      <div
                                        key={`${xField}-${value}`}
                                        className="flex items-center space-x-2 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-700"
                                      >
                                        <Checkbox
                                          id={`${xField}-${value}`}
                                          checked={(
                                            selectedCategories[xField] || []
                                          ).includes(value)}
                                          onCheckedChange={(checked) =>
                                            handleCategoryChange(
                                              xField,
                                              value,
                                              checked,
                                            )
                                          }
                                          className="h-3.5 w-3.5"
                                        />
                                        <label
                                          htmlFor={`${xField}-${value}`}
                                          className="text-xs cursor-pointer flex-1 break-words"
                                          title={value}
                                        >
                                          {String(value).length > 20
                                            ? `${String(value).substring(
                                                0,
                                                20,
                                              )}...`
                                            : String(value)}
                                        </label>
                                      </div>
                                    ),
                                  )}
                                </div>
                              </ScrollArea>
                            </div>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}

                {/* Y-Axis Range Filter */}
                {selectedYAxes.length > 0 && selectedRangeField && (
                  <div className="w-[150px]">
                    <div className="flex-1">
                      <div className="px-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="space-y-1 text-xs">
                          <div className="flex w-full items-center justify-between">
                            <span
                              className="text-blue-700 dark:text-blue-300 truncate"
                              style={{ fontSize: "10px" }}
                            >
                              {formatFieldName(selectedRangeField)}
                            </span>
                            <div className="flex items-center gap-1 bg-transparent px-1">
                              <button
                                className="ml-1 text-red-500 text-[10px] underline"
                                onClick={() => {
                                  setRangeMin(dataMin);
                                  setRangeMax(dataMax);
                                  setErrorMsg("");
                                }}
                              >
                                Reset
                              </button>
                            </div>
                          </div>

                          {errorMsg && (
                            <div className="text-red-500 text-[10px] text-center">
                              {errorMsg}
                            </div>
                          )}

                          <div
                            className="relative w-full h-1 flex items-center mt-1"
                            ref={sliderRef}
                          >
                            <div className="absolute w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-lg shadow-inner"></div>
                            <div
                              className="absolute h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg shadow-md"
                              style={{
                                left: `${valueToPercent(rangeMin)}%`,
                                width: `${
                                  valueToPercent(rangeMax) -
                                  valueToPercent(rangeMin)
                                }%`,
                              }}
                            ></div>

                            <div
                              className={`absolute w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-lg cursor-pointer transform -translate-x-1/2 z-20 transition-transform hover:scale-110 ${
                                isDragging.min ? "scale-110" : ""
                              }`}
                              style={{ left: `${valueToPercent(rangeMin)}%` }}
                              onMouseDown={handleMouseDown("min")}
                            />

                            <div
                              className={`absolute w-4 h-4 bg-indigo-500 border-2 border-white rounded-full shadow-lg cursor-pointer transform -translate-x-1/2 z-20 transition-transform hover:scale-110 ${
                                isDragging.max ? "scale-110" : ""
                              }`}
                              style={{ left: `${valueToPercent(rangeMax)}%` }}
                              onMouseDown={handleMouseDown("max")}
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 bg-transparent px-1 w-full">
                              <input
                                type="number"
                                placeholder="Start"
                                value={tempRangeMin}
                                onChange={(e) =>
                                  setTempRangeMin(e.target.value)
                                }
                                onBlur={() => {
                                  const num = parseFloat(tempRangeMin);
                                  if (
                                    !isNaN(num) &&
                                    num < rangeMax &&
                                    num >= dataMin
                                  ) {
                                    setRangeMin(num);
                                    setErrorMsg("");
                                  } else {
                                    setErrorMsg(`Start must be ≥ ${dataMin}`);
                                    setTempRangeMin(rangeMin.toFixed(0));
                                  }
                                }}
                                className="w-full bg-transparent text-blue-600 dark:text-blue-400 text-left outline-none text-xs"
                                style={{ fontSize: "10px" }}
                              />

                              <input
                                type="number"
                                placeholder="End"
                                value={tempRangeMax}
                                onChange={(e) =>
                                  setTempRangeMax(e.target.value)
                                }
                                onBlur={() => {
                                  const num = parseFloat(tempRangeMax);
                                  if (
                                    !isNaN(num) &&
                                    num > rangeMin &&
                                    num <= dataMax
                                  ) {
                                    setRangeMax(num);
                                    setErrorMsg("");
                                  } else {
                                    setErrorMsg(`End must be ≤ ${dataMax}`);
                                    setTempRangeMax(rangeMax.toFixed(0));
                                  }
                                }}
                                className="w-full bg-transparent text-blue-600 dark:text-blue-400 text-right outline-none text-xs"
                                style={{ fontSize: "10px" }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Display Format Toggle */}
                <TooltipProvider>
                  <div className="flex flex-row p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    <FormateTooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={displayFormat === "D" ? "default" : "ghost"}
                          onClick={() => setDisplayFormat("D")}
                          className={`flex-1 text-xs px-2 py-1 ${
                            displayFormat === "D" ? "shadow-sm" : ""
                          }`}
                        >
                          D
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Show values in default</p>
                      </TooltipContent>
                    </FormateTooltip>

                    <FormateTooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={displayFormat === "K" ? "default" : "ghost"}
                          onClick={() => setDisplayFormat("K")}
                          className={`flex-1 text-xs px-2 py-1 ${
                            displayFormat === "K" ? "shadow-sm" : ""
                          }`}
                        >
                          K
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Show values in thousands</p>
                      </TooltipContent>
                    </FormateTooltip>

                    <FormateTooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={displayFormat === "M" ? "default" : "ghost"}
                          onClick={() => setDisplayFormat("M")}
                          className={`flex-1 text-xs px-2 py-1 ${
                            displayFormat === "M" ? "shadow-sm" : ""
                          }`}
                        >
                          M
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Show values in millions</p>
                      </TooltipContent>
                    </FormateTooltip>
                  </div>
                </TooltipProvider>
              </div>
            </div>

            {/* Chart Content */}
            <div className="flex-1 p-6 overflow-auto">
              {chartData.length > 0 &&
              selectedXAxes.length > 0 &&
              selectedYAxes.length > 0 ? (
                <div style={{ height: "100%", minHeight: "500px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    {renderChart()}
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mb-4 mx-auto" />
                    <p className="text-lg mb-2">No data to display</p>
                    <p className="text-sm">Please select X and Y axis fields</p>
                  </div>
                </div>
              )}
            </div>

            {fullDataLength > itemsPerPage && (
              <div className="flex justify-center items-center gap-1 pb-2 px-4">
                {!showFullChart && (
                  <>
                    <Button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                      className="h-5 px-2 text-xs"
                    >
                      Previous
                    </Button>

                    <span className="text-xs">
                      {currentPage} of {totalPages}
                    </span>

                    <Button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="h-5 px-2 text-xs"
                    >
                      Next
                    </Button>
                  </>
                )}

                {fullDataLength > itemsPerPage && (
                  <Button
                    onClick={() => setShowFullChart((prev) => !prev)}
                    variant="outline"
                    className="h-5 px-2 text-xs"
                  >
                    {showFullChart ? "Compact View" : "View All"}
                  </Button>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

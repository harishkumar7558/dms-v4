import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart";
import { Skeleton } from "../ui/skeleton";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "../ui/tooltip";
import { AlertCircle, FileText, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// Chart configuration
const chartConfig = {
  documents: {
    label: "Document Count",
    color: "#FF6B6B",
  },
};

// Color palette
const COLORS = [
  "#b972d4ff", // Coral Red
  "#c09f71ff", // Teal
  "#aa63b1ff", // Golden Yellows
  "#c2c274ff", // Orange
  "#5b8ba8ff", // Purple
  "#b35980ff", // Pink
];
// Custom tooltip component
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border shadow-md">
        <p className="font-semibold text-xs text-gray-800 dark:text-gray-100">
          {payload[0].payload.category}
        </p>
        <p className="text-xs text-gray-600 dark:text-gray-100">
          Documents:{" "}
          <span className="font-medium">
            {payload[0].value.toLocaleString()}
          </span>
        </p>
        <p className="text-xs text-gray-600 dark:text-gray-100">
          Percentage:{" "}
          <span className="font-medium">{payload[0].payload.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

// Custom legend formatter with truncation
const renderLegend = (props) => {
  const { payload } = props;
  const truncateLength = 12;

  return (
    <div className="flex flex-wrap gap-2 justify-center mt-4">
      {payload.slice(0, 5).map((entry, index) => {
        const truncatedName =
          entry.value.length > truncateLength
            ? `${entry.value.substring(0, truncateLength)}...`
            : entry.value;

        return (
          <TooltipProvider key={`legend-${index}`}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 cursor-pointer">
                  <div
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: entry.color }}
                  ></div>
                  <span
                    className="text-[10px]"
                    style={{ color: entry.color }} // Match legend text color to segment color
                  >
                    {truncatedName}
                  </span>
                </div>
              </TooltipTrigger>
              {entry.value.length > truncateLength && (
                <TooltipContent className="z-50 max-w-xs text-[10px] break-words">
                  <p>{entry.value}</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        );
      })}
      {payload.length > 5 && (
        <div className="text-xs text-gray-500">+{payload.length - 5} more</div>
      )}
    </div>
  );
};

export function ModuleWisePieChart({ daysCount = 30 }) {
  const { userData } = useAuth();
  const [channelData, setChannelData] = useState([]);
  const [userRights, setUserRights] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  // Memoize chart configuration
  const memoizedChartConfig = useMemo(() => chartConfig, []);
  const memoizedColors = useMemo(() => COLORS, []);

  const fetchUserRights = useCallback(async () => {
    if (!userData) return;
    try {
      const userType = userData.isAdmin ? "ADMINISTRATOR" : "USER";
      const payload = {
        UserName: userData.userName,
        FormName: "DMS-DASHBOARDADMIN",
        FormDescription: "Dashboard Full View",
        UserType: userType,
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_CheckRights_ForTheUser",
        payload,
      );

      setUserRights(response || "");
    } catch (error) {
      console.error("Failed to fetch user rights:", error);
      setError("Failed to load user permissions. Please try again.");
    }
  }, [userData]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const hasAccess = userData?.isAdmin || userRights === "Allowed";
      const payload = {
        NoOfDays: daysCount,
        ForTheUser: hasAccess ? "" : userData?.userName || "",
      };

      const response = await callSoapService(
        userData?.clientURL || "",
        "DMS_GetDashboard_ModulesSummary",
        payload,
      );

      if (!response || !Array.isArray(response)) {
        setChannelData([]);
        return;
      }

      const totalCount = response.reduce(
        (sum, item) => sum + (Number(item.total_count) || 0),
        0,
      );

      const formattedData = response.map((item, index) => {
        const value = Number(item.total_count) || 0;
        const percentage = totalCount > 0 ? (value / totalCount) * 100 : 0;

        return {
          category: item.DOC_RELATED_TO || "Unknown",
          value,
          percentage: Number(percentage.toFixed(0)),
          fill: memoizedColors[index % memoizedColors.length],
        };
      });

      setChannelData(formattedData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching channel summary:", error);
      setError("Failed to load document data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [userData, userRights, daysCount, memoizedColors]);

  const handleRefresh = () => {
    fetchData();
  };

  useEffect(() => {
    if (userData) {
      fetchUserRights();
    }
  }, [userData, fetchUserRights]);

  useEffect(() => {
    if (userRights && userData) {
      fetchData();
    }
  }, [userRights, userData, daysCount, fetchData]);

  const handleClick = (data) => {
    if (data && data.category) {
      navigate("/document-view", { state: { category: data.category } });
    }
  };

  // Custom label renderer for category names outside the pie chart
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    outerRadius,
    name,
    percent,
    index,
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 20; // Adjust distance from pie edge
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const truncateLength = 12;
    const truncatedName =
      name.length > truncateLength
        ? `${name.substring(0, truncateLength)}...`
        : name;

    // Only show label if percentage is greater than 5%
    if (percent < 0.05) return null;

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <text
              x={x}
              y={y}
              fill={channelData[index]?.fill || "#333"} // Match label color to segment color
              textAnchor={x > cx ? "start" : "end"}
              dominantBaseline="central"
              fontSize={10}
              fontWeight="medium"
            >
              {truncatedName}
            </text>
          </TooltipTrigger>
          {name.length > truncateLength && (
            <TooltipContent className="z-50 max-w-xs break-words">
              <p>{name}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <div className="w-full h-[40vh] min-h-[210px] ">
      {isLoading ? (
        <div className="h-[300px] flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Loading document data...
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="h-[300px] flex flex-col items-center justify-center gap-3">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="text-destructive font-medium">{error}</p>
          <Button variant="outline" onClick={handleRefresh}>
            Try Again
          </Button>
        </div>
      ) : !channelData || channelData.length === 0 ? (
        <div className="h-[300px] flex flex-col items-center justify-center gap-3">
          <FileText className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">No document data available</p>
          <Button variant="outline" onClick={handleRefresh}>
            Refresh
          </Button>
        </div>
      ) : (
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={channelData}
              dataKey="value"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius="80%"
              innerRadius="30%"
              cornerRadius={5}
              paddingAngle={2}
              label={renderCustomizedLabel}
              labelLine={true}
              animationDuration={500}
              onClick={handleClick}
              isAnimationActive={true}
              cursor="pointer"
            >
              {channelData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <RechartsTooltip content={<CustomTooltip />} />

            <Legend
              content={renderLegend}
              layout="horizontal"
              verticalAlign="bottom"
              align="center"
              className="text-[10px]"
              style={{ fontSize: "10px" }}
              wrapperStyle={{ paddingTop: 10 }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

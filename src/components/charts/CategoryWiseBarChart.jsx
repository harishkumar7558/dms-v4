import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
import { AlertCircle, FileText } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "../ui/card";
import { ChartContainer, ChartTooltip } from "../ui/chart";
import { Skeleton } from "../ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { useNavigate } from "react-router-dom";

// Updated chart configuration
const chartConfig = {
  documents: {
    label: "Document Count",
    color: "#3b82f6",
  },
};

// Color palette for bars
const COLOR_PALETTE = [
  "#75bbcaff",
  "#86c9b4ff",
  "#bba67fff",
  "#d86464ff",
  "#7f5eccff",
  "#e368a5ff",
  "#71c9d9ff",
  "#d09469ff",
  "#b0d775ff",
  "#8183dbff",
];

// Fixed XAxis tick component with proper rotation and positioning
const CustomizedXAxisTick = ({
  x,
  y,
  payload,
  truncateLength = 12,
  channelData,
}) => {
  const value = payload.value;
  const truncatedValue =
    value.length > truncateLength
      ? `${value.substring(0, truncateLength)}...`
      : value;

  // Find the corresponding data entry to get the fill color
  const dataEntry = channelData.find((item) => item.category === value);

  const fillColor = dataEntry ? dataEntry.fill : "#666"; // Fallback to #666 if no match
  console.log("truncatedValue:", truncatedValue);
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <g transform={`translate(${x},${y})`}>
            <text
              x={0}
              y={0}
              textAnchor="end"
              fill={fillColor} // Match text color to bar color
              fontSize={12}
              transform="rotate(-40)"
            >
              {truncatedValue}
            </text>
          </g>
        </TooltipTrigger>
        {value.length > truncateLength && (
          <TooltipContent className="z-50 max-w-xs break-words">
            <p>{value}</p>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
};

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800  p-3 border rounded-lg shadow-md">
        <p className="font-semibold text-gray-800 text-[10px] dark:text-gray-100">
          {label}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-100">
          Documents:{" "}
          <span className="font-medium">
            {payload[0].value.toLocaleString()}
          </span>
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-100">
          Percentage:{" "}
          <span className="font-medium">{payload[0].payload.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

export function CategoryWiseBarChart({ daysCount = 30 }) {
  const { userData } = useAuth();
  const [channelData, setChannelData] = useState([]);
  const [userRights, setUserRights] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalDocuments, setTotalDocuments] = useState(0);
  const navigate = useNavigate();

  const fetchUserRights = useCallback(async () => {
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

      setUserRights(response);
    } catch (error) {
      console.error("Failed to fetch user rights:", error);
      setError("Failed to load user permissions");
    }
  }, [userData]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const hasAccess = userData?.isAdmin || userRights === "Allowed";
      const payload = {
        NoOfDays: daysCount,
        ForTheUser: hasAccess ? "" : userData.userName,
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDashboard_CategoriesSummary",
        payload,
      );

      // Handle empty response
      if (!response || !Array.isArray(response)) {
        setChannelData([]);
        setTotalDocuments(0);
        return;
      }

      const totalCount = response.reduce(
        (sum, item) => sum + (Number(item.total_count) || 0),
        0,
      );

      setTotalDocuments(totalCount);

      const formattedData = response.map((item, index) => {
        const value = Number(item.total_count) || 0;
        const percentage = totalCount > 0 ? (value / totalCount) * 100 : 0;

        return {
          category: item.DOC_RELATED_CATEGORY,
          value,
          percentage: Number(percentage.toFixed(0)),
          fill: COLOR_PALETTE[index % COLOR_PALETTE.length],
        };
      });

      setChannelData(formattedData);
    } catch (error) {
      console.error("Error fetching channel summary:", error);
      setError("Failed to load document data");
    } finally {
      setIsLoading(false);
    }
  }, [userData, userRights, daysCount]);

  useEffect(() => {
    if (userData) {
      fetchUserRights();
    }
  }, [userData, fetchUserRights]);

  useEffect(() => {
    if (userRights !== "" && userData) {
      fetchData();
    }
  }, [userRights, userData, daysCount, fetchData]);

  // Handle loading state
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <Skeleton className="w-full h-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  // Handle errors
  if (error) {
    return (
      <Card className="w-full border-red-200">
        <CardContent>
          <div className="h-[300px] flex flex-col items-center justify-center gap-2 text-red-500">
            <AlertCircle className="h-12 w-12" />
            <p>{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Handle empty data
  if (!channelData || channelData.length === 0) {
    return (
      <Card className="w-full">
        <CardContent>
          <div className="h-[300px] flex flex-col items-center justify-center gap-2 text-gray-500">
            <FileText className="h-12 w-12" />
            <p>No document data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full h-[40vh] min-h-[210px] shadow-none border-none relative ">
      <div>
        <ResponsiveContainer>
          <ChartContainer config={chartConfig}>
            <BarChart
              data={channelData}
              activeShape={{
                opacity: 1,
                stroke: "#000",
                strokeWidth: 2,
              }}
              margin={{ top: 0, right: 0, bottom: 100, left: 0 }}
              // style={{ cursor: "" }}
              barCategoryGap="10%"
            >
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={false}
                interval={0}
                onClick={(e) => {
                  if (e.value) {
                    navigate(`/document-view`, {
                      state: { category: e.value },
                    });
                  }
                }}
                tick={<CustomizedXAxisTick channelData={channelData} />} // Pass channelData to tick component
                style={{ cursor: "pointer" }}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <ChartTooltip content={<CustomTooltip />} />
              <Bar
                dataKey="value"
                name="Documents"
                radius={[4, 4, 0, 0]}
                barSize={75}
                onClick={(data) => {
                  if (data.category) {
                    navigate(`/document-view`, {
                      state: { category: data.category },
                    });
                  }
                }}
                style={{ cursor: "pointer", fontSize: "12px" }}
              >
                {channelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
                <LabelList
                  dataKey="value"
                  position="top"
                  className="font-medium text-[10px]"
                  formatter={(value) => value.toLocaleString()}
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="absolute bottom-0 left-0 right-0 flex flex-wrap gap-2 justify-center">
          {channelData.slice(0, 5).map((item, index) => (
            <TooltipProvider key={index}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1">
                    <div
                      className="w-3 h-3 rounded-sm"
                      style={{ backgroundColor: item.fill }}
                    ></div>
                    <span
                      className="text-[10px] font-medium"
                      style={{ color: item.fill }} // Match legend text color to bar color
                    >
                      {item.category.length > 12
                        ? `${item.category.substring(0, 12)}...`
                        : item.category}
                    </span>
                  </div>
                </TooltipTrigger>
                {item.category.length > 12 && (
                  <TooltipContent className="z-50 max-w-xs text-[10px] break-words">
                    <p>{item.category}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          ))}
          {channelData.length > 5 && (
            <div className="text-xs text-gray-500">
              +{channelData.length - 5} more
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

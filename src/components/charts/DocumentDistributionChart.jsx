import { callSoapService } from "@/api/callSoapService";
import { useEffect, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAuth } from "../../contexts/AuthContext";
import { MoonLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";

const DocumentDistributionChart = ({ daysCount = 30 }) => {
  const [overallSummaryData, setOverallSummaryData] = useState([]);
  const [userRights, setUserRights] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { userData } = useAuth();
  const navigate = useNavigate();

  // Expanded array with distinct colors suitable for dark and light themes
  const COLORS = [
    "#b16e5fff", // Coral Red
    "#cbce3fff", // Teal
    "#a3b86aff",
    "#9175beff", // Golden Yellow
    // Orange
    "#7183beff", // Purple
    "#5678aff5", // Pink
  ];

  const fetchUserRights = async () => {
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
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const hasAccess = userData?.isAdmin || userRights === "Allowed";
      const payloadForTheUser = hasAccess ? "" : userData.userName;

      const payload = {
        NoOfDays: daysCount,
        ForTheUser: payloadForTheUser,
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDashboard_OverallSummary",
        payload,
      );

      // Step 1: Calculate total of all counts
      const totalCount = response.reduce(
        (sum, item) => sum + (Number(item.total_count) || 0),
        0,
      );

      // Step 2: Map data with percentage calculation
      const formattedData = response.map((item, index) => {
        const value = Number(item.total_count) || 0;
        const percentage = totalCount > 0 ? (value / totalCount) * 100 : 0;

        return {
          name: `${item.CATEGORY} (${percentage.toFixed(0)}%)`,
          value,
          percentage: Number(percentage.toFixed(0)),
        };
      });

      setOverallSummaryData(formattedData);
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      await fetchUserRights();
    };
    initialize();
  }, [userData]);

  useEffect(() => {
    if (userRights !== "") {
      fetchData();
    }
  }, [userRights, daysCount]);

  const showNoDataMessage =
    !isLoading &&
    (overallSummaryData.length === 0 ||
      overallSummaryData.every((item) => item.value === 0));

  // Custom label rendering for Pie chart
  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    index,
  }) => {
    const percentage = overallSummaryData[index]?.percentage || 0;
    if (percentage < 5) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) + 30;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const name = overallSummaryData[index]?.name || "";

    return (
      <text
        x={x}
        y={y}
        fill={COLORS[index % COLORS.length]}
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        style={{ fontSize: "10px" }}
      >
        {name}
      </text>
    );
  };
  // const renderLegend = (value, entry, index) => {
  //   const color = COLORS[index % COLORS.length];
  //   return (
  //     <span style={{ color, fontSize: "11px" }}>
  //       {value.length > 12 ? `${value.substring(0, 12)}...` : value}
  //     </span>
  //   );
  // };

  const renderLegend = (value, entry, index) => {
    const item = overallSummaryData[index];
    if (!item) return value;

    return (
      <span style={{ color: COLORS[index % COLORS.length], fontSize: "10px" }}>
        {item.name}
      </span>
    );
  };

  console.log("Overall Summary Data:", overallSummaryData);

  return (
    <div className="w-full h-[40vh] min-h-[220px] ">
      {isLoading ? (
        <div className="h-full flex items-center justify-center">
          <MoonLoader color="#36d399" size={50} />
        </div>
      ) : showNoDataMessage ? (
        <div className="h-full flex flex-col items-center justify-center text-center p-4">
          <span className="text-lg font-semibold">
            No data available for the selected period
          </span>
          <span className="text-gray-400 text-xs">
            Try selecting a different time range
          </span>
        </div>
      ) : (
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={overallSummaryData}
              cx="50%"
              cy="50%"
              outerRadius="75%"
              cornerRadius={4}
              dataKey="value"
              labelLine={false}
              paddingAngle={1}
              label={renderCustomLabel}
              onClick={(data, index) => {
                const category = overallSummaryData[index]?.name.split(" (")[0];
                navigate(`/document-list`, { state: { category } });
              }}
            >
              {overallSummaryData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              wrapperStyle={{ outline: "none" }}
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #374151",
                borderRadius: "0.5rem",
                padding: "0.5rem 0.75rem",
                color: "#000000",
                fontSize: "0.875rem",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
              }}
              itemStyle={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.875rem",
                color: "#000000",
              }}
              labelStyle={{
                fontWeight: 600,
                fontSize: "0.875rem",
                color: "#93C5FD",
              }}
            />
            <Legend
              layout="horizontal"
              align="center"
              verticalAlign="bottom"
              wrapperStyle={{ paddingTop: 10 }}
              iconType="circle"
              fill={COLORS}
              formatter={renderLegend}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default DocumentDistributionChart;

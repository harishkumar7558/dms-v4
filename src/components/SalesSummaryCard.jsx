import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import {
  CheckCircle,
  ClipboardCheck,
  FileQuestion,
  FileText,
  Loader,
} from "lucide-react";
import { useEffect, useState } from "react";
import { callSoapService } from "../api/callSoapService";
import { useNavigate } from "react-router-dom";

const SalesSummaryCard = ({ daysCount = 30 }) => {
  const [summaryData, setSummaryData] = useState(null);
  const [userRights, setUserRights] = useState("");
  const { userData } = useAuth();
  const navigate = useNavigate();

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
    try {
      const hasAccess = userData?.isAdmin || userRights === "Allowed";

      const payloadForTheUser = hasAccess ? "" : userData.userName;

      const payload = {
        NoOfDays: daysCount,
        ForTheUser: payloadForTheUser,
        FilterCond: "",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDashboard_OverallSummary",
        payload,
      );

      const summaryObj = response.reduce((acc, item) => {
        acc[item.CATEGORY] = Number(item.total_count);
        return acc;
      }, {});

      setSummaryData(summaryObj);
      console.log("Dashboard Summary Data:", summaryObj);
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
    }
  };

  // Fetch dashboard summary data
  useEffect(() => {
    const initialize = async () => {
      await fetchUserRights(); // Only sets userRights, not summary
    };
    initialize();
  }, [daysCount, userData]);

  useEffect(() => {
    if (userRights !== "") {
      fetchData(); // This now runs *after* userRights is updated
    }
  }, [userRights, daysCount]);

  const safePct = (value, total) => {
    if (typeof value !== "number" || typeof total !== "number" || total <= 0)
      return 0;
    const pct = (value / total) * 100;
    return isNaN(pct) ? 0 : +pct.toFixed(1);
  };

  const stats = summaryData
    ? [
        {
          title: "Total Documents",
          count: summaryData["Total Documents"] || 0,
          icon: FileText,
          color: "#6366F1",
          percentage: null,
          navigateTo: () => {
            navigate("/document-list");
          },
        },
        {
          title: "Verified Documents",
          count: summaryData["Verfied Documents"] || 0,
          icon: CheckCircle,
          color: "#22C55E",
          percentage: safePct(
            summaryData["Verfied Documents"],
            summaryData["Total Documents"],
          ),
          navigateTo: () => {
            navigate("/document-list", { state: { verified: "verified" } });
          },
          name: "Total Documents",
        },
        {
          title: "Assigned Documents",
          count: summaryData["Assigned Documents"] || 0,
          icon: FileQuestion,
          color: "#EF4444",
          percentage: safePct(
            summaryData["Assigned Documents"],
            summaryData["Verified Documents"],
          ),
          name: "Verified Documents",
          navigateTo: () => {
            navigate("/document-list", {
              state: { assigned: "AWAITING FOR USER ACCEPTANCE" },
            });
          },
        },
        {
          title: "In-progress Documents",
          count: summaryData["Inprogress Documents"] || 0,
          icon: Loader,
          color: "#3B82F6",
          percentage: safePct(
            summaryData["Inprogress Documents"],
            summaryData["Verfied Documents"],
          ),
          name: "Inprogress Documents",
          navigateTo: () => {
            navigate("/document-list", {
              state: { inProgress: "IN PROGRESS" },
            });
          },
        },
        {
          title: "Completed Documents",
          count: summaryData["Completed Documents"] || 0,
          icon: ClipboardCheck,
          color: "#F59E0B",
          percentage: safePct(
            summaryData["Completed Documents"],
            summaryData["Verfied Documents"],
          ),
          name: "Verified Documents",
          navigateTo: () => {
            navigate("/document-list", { state: { completed: "COMPLETED" } });
          },
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
      {stats.map((stat, idx) => (
        <Card
          key={idx}
          className="bg-gradient-to-br from-slate-800 to-blue-900 text-white px-3 py-2"
          onClick={stat.navigateTo}
          style={{ cursor: stat.navigateTo ? "pointer" : "default" }}
        >
          <div className="flex flex-col gap-0 relative">
            {/* Top section - Heading + Icon */}
            <div className="flex justify-between items-start">
              <h3 className="text-xs font-medium">{stat.title}</h3>
              <div className="p-2 bg-white/20 rounded-lg">
                <stat.icon className="h-4 w-4" color="white" />
              </div>
            </div>

            {/* Bottom section - Count + Percentage */}
            <div className="flex gap-2 items-baseline mt-[-10px]">
              <div className="text-4xl font-bold tracking-tight ">
                {stat.count}
              </div>

              {stat.percentage != null && (
                <div
                  className="text-xs flex items-center gap-1 text-[10px] leading-none "
                  style={{ color: stat.color }}
                >
                  <span>
                    {typeof stat.percentage === "number"
                      ? stat.percentage.toFixed(1)
                      : stat.percentage}
                    %
                  </span>
                  <span className="line-clamp-1 text-[10px]">
                    of {stat.name}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default SalesSummaryCard;

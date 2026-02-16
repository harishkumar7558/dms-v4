import { CategoryWiseBarChart } from "@/components/charts/CategoryWiseBarChart";
import DocumentDistributionChart from "@/components/charts/DocumentDistributionChart";
import { ModuleWisePieChart } from "@/components/charts/ModuleWisePieChart";
import { WeeklyReports } from "@/components/charts/WeeklyReports";
import DocumentListDashboard from "@/components/DocumentListDashboard";
import SalesSummaryCard from "@/components/SalesSummaryCard";
import TimeRangeSelector from "@/components/TimeRangeSelector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { useTour } from "@reactour/tour";
import { useEffect, useState } from "react";
import AIPoweredInsights from "../components/AIPoweredInsights";
import OverAllChatBotUI from "@/components/OverAllChatBotUI";

const DashboardPage = () => {
  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  const { userData } = useAuth();
  console.log("userData", userData);
  const [filterDays, setFilterDays] = useState("365");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const { hasPermission } = usePermissions();
  const [isOpen, setOpen] = useState(false);
  const [canViewFullDashboard, setCanViewFullDashboard] = useState(false);

  useEffect(() => {
    const checkPermission = async () => {
      const result = await hasPermission("DASHBOARD_FULL_VIEW");
      setCanViewFullDashboard(result);
    };

    if (userData?.userEmail) {
      checkPermission();
    }
  }, [userData.userEmail]);

  // Define tour steps
  const dashboardSteps = [
    {
      selector: '[data-tour="time-range"]',
      content:
        "Here you can select different time ranges to filter dashboard data",
    },
    {
      selector: '[data-tour="sales-summary"]',
      content: "This shows key sales metrics for the selected period",
    },
    {
      selector: '[data-tour="document-distribution"]',
      content: "Visualizes document status across your organization",
    },
    {
      selector: '[data-tour="category-performance"]',
      content: "Shows performance breakdown by document categories",
    },
    {
      selector: '[data-tour="module-performance"]',
      content: "Displays performance metrics by business modules",
    },
    {
      selector: '[data-tour="ai-insights"]',
      content: "AI-powered analysis of your business data",
    },
    {
      selector: '[data-tour="channel-performance"]',
      content: "Compares performance across different channels",
    },
    {
      selector: '[data-tour="documents-by-channel"]',
      content: "Shows document distribution by channel source",
    },
    {
      selector: '[data-tour="restart-tour"]',
      content: "You can restart this tour anytime using this button",
      position: "top",
    },
  ];

  useEffect(() => {
    // Initialize tour steps
    setSteps(dashboardSteps);

    // Start tour on first visit
    const hasSeenTour = localStorage.getItem("dashboard_tour_seen");
    if (!hasSeenTour) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem("dashboard_tour_seen", "true");
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, []);

  const startTour = () => {
    setCurrentStep(0);
    setIsOpen(true);
  };
  // useEffect(() => {
  //   debugger;
  //   const checkPermission = async () => {
  //     const result = await hasPermission("DASHBOARD_FULL_VIEW");
  //     console.log("result", result);
  //     setCanViewFullDashboard(result);
  //   };

  //   if (userData?.userEmail) {
  //     checkPermission();
  //   }
  // }, [userData.userEmail]);

  // // Define tour steps
  // const dashboardSteps = [
  //   {
  //     selector: '[data-tour="time-range"]',
  //     content:
  //       "Here you can select different time ranges to filter dashboard data",
  //   },
  //   {
  //     selector: '[data-tour="sales-summary"]',
  //     content: "This shows key sales metrics for the selected period",
  //   },
  //   {
  //     selector: '[data-tour="document-distribution"]',
  //     content: "Visualizes document status across your organization",
  //   },
  //   {
  //     selector: '[data-tour="category-performance"]',
  //     content: "Shows performance breakdown by document categories",
  //   },
  //   {
  //     selector: '[data-tour="module-performance"]',
  //     content: "Displays performance metrics by business modules",
  //   },
  //   {
  //     selector: '[data-tour="ai-insights"]',
  //     content: "AI-powered analysis of your business data",
  //   },
  //   {
  //     selector: '[data-tour="channel-performance"]',
  //     content: "Compares performance across different channels",
  //   },
  //   {
  //     selector: '[data-tour="documents-by-channel"]',
  //     content: "Shows document distribution by channel source",
  //   },
  //   {
  //     selector: '[data-tour="restart-tour"]',
  //     content: "You can restart this tour anytime using this button",
  //     position: "top",
  //   },
  // ];

  // useEffect(() => {
  //   debugger;
  //   // Initialize tour steps
  //   setSteps(dashboardSteps);

  //   // Start tour on first visit
  //   const hasSeenTour = localStorage.getItem("dashboard_tour_seen");
  //   if (!hasSeenTour) {
  //     const timer = setTimeout(() => {
  //       setIsOpen(true);
  //       localStorage.setItem("dashboard_tour_seen", "true");
  //     }, 1500);

  //     return () => clearTimeout(timer);
  //   }
  // }, []);

  // const startTour = () => {
  //   debugger;
  //   setCurrentStep(0);
  //   setIsOpen(true);
  // };

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-6 gap-2">
      {/* Welcome Section with Hover Animation */}
      <div className="mb-1 col-span-6 transform transition-all duration-500 hover:scale-[1.01]">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-2.5 text-white relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/30 group">
          <div className="absolute inset-0 bg-black/10 transition-all duration-500 group-hover:bg-black/5"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 transition-all duration-700 group-hover:scale-110 group-hover:-translate-y-36 group-hover:translate-x-36"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24 transition-all duration-700 group-hover:scale-110 group-hover:translate-y-28 group-hover:-translate-x-28"></div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={userData?.userAvatar}
                  alt="User Avatar"
                  className="w-12 h-12 object-cover rounded-full border-4 border-white/20 shadow-xl transition-all duration-500 group-hover:border-white/30 group-hover:scale-105"
                />
                <div className="absolute bottom-1 right-1 w-4 h-4  bg-green-400 rounded-full border-2 border-white shadow-sm flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:shadow-md"></div>
              </div>

              <div>
                <h2 className="text-lg font-bold mb-1 transition-all duration-500 group-hover:translate-x-1">
                  Welcome back, {userData?.userName || "User"} 👋
                </h2>
                <p className="text-white/80 text-xs transition-all duration-500 group-hover:text-white/90">
                  Here's what's happening with your business today
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div
        className="col-span-6 md:col-span-6 lg:col-span-6 flex justify-end"
        data-tour="time-range"
      >
        <div className="flex flex-wrap justify-between items-center w-full gap-4">
          <h1 className="text-sm font-semibold">
            {userData?.isAdmin || canViewFullDashboard === "Allowed"
              ? "Admin Dashboard"
              : "User Dashboard"}
          </h1>
          <TimeRangeSelector
            onFilterChange={setFilterDays}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>
      </div>

      {/* Sales Summary */}
      <div
        className="col-span-6 md:col-span-6 lg:col-span-6"
        data-tour="sales-summary"
      >
        <SalesSummaryCard daysCount={filterDays} />
      </div>

      {/* First row of cards */}
      <Card
        className="col-span-6 md:col-span-6 px-1 py-1 lg:col-span-3"
        data-tour="document-distribution"
      >
        <CardHeader className="px-2 py-0">
          <CardTitle className="text-sm">
            Document Status Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentDistributionChart daysCount={filterDays} />
        </CardContent>
      </Card>

      <div
        className="col-span-6 md:col-span-6 p-1 border rounded-xl shadow-sm lg:col-span-3"
        data-tour="channel-performance"
      >
        <div className="px-2 py-1">
          <CardTitle className="text-sm">Recent Documents</CardTitle>
        </div>
        <div>
          <DocumentListDashboard
            startDateFilter={startDate}
            endDateFilter={endDate}
          />
        </div>
      </div>

      <Card
        className="col-span-6 p-1 md:col-span-6 lg:col-span-3"
        data-tour="category-performance"
      >
        <CardHeader className="px-2 py-1">
          <CardTitle className="text-sm">Category Wise Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-2 pt-0">
          <CategoryWiseBarChart daysCount={filterDays} />
        </CardContent>
      </Card>

      <Card
        className="col-span-6 p-1 md:col-span-6 lg:col-span-3"
        data-tour="module-performance"
      >
        <CardHeader className="px-2 py-1">
          <CardTitle className="text-sm">Module Wise Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ModuleWisePieChart daysCount={filterDays} />
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card
        className="col-span-6 p-1 md:col-span-6 lg:col-span-3"
        data-tour="ai-insights"
      >
        <CardHeader className="px-2 py-1">
          <CardTitle className="text-sm">AI-Powered Insights</CardTitle>
        </CardHeader>
        <CardContent className="p-2 pt-0">
          <AIPoweredInsights />
        </CardContent>
      </Card>

      <Card
        className="col-span-6 p-1 md:col-span-6 lg:col-span-3"
        data-tour="documents-by-channel"
      >
        <CardHeader className="px-2 py-1">
          <CardTitle className="text-sm">Weekly Report</CardTitle>
        </CardHeader>
        <CardContent className="p-2 pt-0">
          <WeeklyReports daysCount={filterDays} />
        </CardContent>
      </Card>

      {/* Tour Trigger Button */}
      <button
        onClick={startTour}
        className="fixed bottom-34 right-4 z-[9999] p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all"
        data-tour="restart-tour"
      >
        <p className="text-sm">Start Tour</p>
      </button>
    </div>
  );
};

export default DashboardPage;

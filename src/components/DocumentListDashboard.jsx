import AccessDenied from "@/components/AccessDenied";
import { usePermissions } from "@/hooks/usePermissions";
import { useTour } from "@reactour/tour";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { BarLoader } from "react-spinners";
import DocumentDashboardTable from "./DocumentDashBoardTable";
import { useToast } from "@/hooks/use-toast";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

const DocumentListDashboard = ({startDateFilter, endDateFilter}) => {
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  const formModalRef = useRef(null);
  const fetchDataRef = useRef(null);
  const location = useLocation();
  const [userRights, setUserRights] = useState("");
  const [rightsChecked, setRightsChecked] = useState(false);
  const [globalFilter, setGlobalFilter] = useState("");
  const { hasPermission } = usePermissions();

  // Populate global filter from location state
  useEffect(() => {
    if (location.state?.userName) {
      const userNameData = location.state.userName;
      setGlobalFilter(
        typeof userNameData === "object"
          ? userNameData.userName || ""
          : userNameData,
      );
    }
  }, [location.state]);

  useEffect(() => {
    fetchUserRights();
  }, []);

  const fetchData = () => {
    fetchDataRef.current && fetchDataRef.current();
  };

  const fetchUserRights = async () => {
    try {
      const result = await hasPermission("VIEW_ALL_DOCS");
      setUserRights(result ? "Allowed" : "Denied");
    } catch (error) {
      console.error("Permission check failed:", error);

      openDialog({
        title: "Permission Error",
        description: error.message || "Failed to check document permissions.",
        destructive: true,
      });
    } finally {
      setRightsChecked(true);
    }
  };

  // Define tour steps
  const dashboardSteps = [
    {
      selector: '[data-tour="add-document"]',
      content: "Click this button to add a new document to the system.",
    },
    {
      selector: '[data-tour="restart-tour"]',
      content: "Click here anytime to restart the guided tour.",
    },
  ];

  // Run tour on first load
  useEffect(() => {
    setSteps(dashboardSteps);

    const hasSeenTour = localStorage.getItem("dashboard_tour_seen");
    if (!hasSeenTour) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem("dashboard_tour_seen", "true");
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [setSteps, setIsOpen]);

  const startTour = () => {
    setCurrentStep(0);
    setIsOpen(true);
  };

  return (
    <div className="grid grid-cols-1 gap-2 w-full">
      {!rightsChecked ? (
        <div className="flex justify-center items-start">
          <BarLoader color="#36d399" height={2} width="100%" />
        </div>
      ) : userRights !== "Allowed" ? (
        <AccessDenied />
      ) : (
        <>
          <DocumentDashboardTable
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            fetchDataRef={fetchDataRef}
            startDate={startDateFilter}
            endDate={endDateFilter}
          />
        </>
      )}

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

export default DocumentListDashboard;

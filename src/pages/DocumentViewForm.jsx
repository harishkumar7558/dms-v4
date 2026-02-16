// src/pages/DocumentViewForm.jsx
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DataTable from "@/components/table/DataTable";
import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/useToast";
import AccessDenied from "@/components/AccessDenied";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

const defaultHiddenColumns = [
  "DOC_SOURCE_FROM",
  "CHANNEL_SOURCE",
  "X_VENDOR_ID",
  "X_VENDOR_NAME",
  "X_VENDOR_INVOICE_SNO",
  "X_VENDOR_INVOICE_NO",
  "X_VENDOR_INVOICE_DATE",
  "X_DELIVERY_NOTE_NO",
  "X_DELIVERY_DATE",
  "X_PURCHASE_ORDER_REFNO",
  "X_PURCHASE_ORDER_NO",
  "X_PURCHASE_ORDER_DATE",
  "X_GRN_NO",
  "X_GRN_DOCUMENT_NO",
  "X_GRN_DOCUMENT_DATE",
  "X_CLIENT_ID",
  "X_CLIENT_NAME",
  "X_CLIENT_INVOICE_SNO",
  "X_CLIENT_PO_NO",
  "X_CLIENT_PO_DATE",
  "X_CLIENT_TENDER_REF",
  "Column1",
];

export const DocumentViewForm = () => {
  const [dbData, setDbData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rightsChecked, setRightsChecked] = useState(false);
  const [userRights, setUserRights] = useState("");

  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const location = useLocation();
  const navigate = useNavigate();

  // Get initial filter values from location state
  const initialFilterDays = location.state?.daysCount
    ? location.state.daysCount.toString()
    : "365";
  const initialGlobalFilter =
    location.state?.category === "Unknown"
      ? ""
      : location.state?.category || "";

  const parseServiceDateToISO = (serviceDateValue) => {
    if (!serviceDateValue && serviceDateValue !== 0) return serviceDateValue;
    try {
      const s = String(serviceDateValue);
      const match = s.match(/\/Date\((\d+)\)\//);
      if (match) {
        const ts = Number(match[1]);
        return new Date(ts).toISOString();
      }
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d.toISOString();
      return serviceDateValue;
    } catch (e) {
      return serviceDateValue;
    }
  };

  const fetchDocuments = async () => {
    try {
      setIsLoading(true);
      const payload = {
        WhereCondition: userData.isAdmin
          ? ""
          : ` AND (USER_NAME = '${userData.userName}' OR ASSIGNED_USER = '${userData.userName}')`,
        Orderby: "REF_SEQ_NO DESC",
        IncludeEmpImage: false,
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDocMaster_List",
        payload
      );

      if (!Array.isArray(response) || response.length === 0) {
        setDbData([]);
        return;
      }

      const normalized = response.map((item) => {
        const mapped = { ...item };
        Object.keys(mapped).forEach((k) => {
          if (k.toLowerCase().includes("date") && mapped[k]) {
            mapped[k] = parseServiceDateToISO(mapped[k]);
          }
        });
        return mapped;
      });

      setDbData(normalized);
    } catch (err) {
     
      openDialog({  
        title: `${err.message}`,
        description: err.message,
        destructive: true,
      });
      setDbData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserRights = async () => {
    try {
      const payload = {
        UserName: userData.userName,
        FormName: "DMS-DOCUMENTVIEW",
        FormDescription: "Document View",
        UserType: userData.isAdmin ? "ADMINISTRATOR" : "USER",
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_CheckRights_ForTheUser",
        payload
      );
      setUserRights(response);
    } catch (error) {
     
      openDialog({
        title: `${error.message}`,
        description: error.message,
        destructive: true,
      });
    } finally {
      setRightsChecked(true);
    }
  };

  useEffect(() => {
    fetchUserRights();
    fetchDocuments();
  }, []);

  if (isLoading || !rightsChecked) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (String(userRights).toLowerCase() !== "allowed") {
    return <AccessDenied />;
  }

  return (
    <div className="p-1 space-y-2">
      <h1 className="text-xl font-bold tracking-tight">Document Analysis</h1>

      <DataTable
        rawData={dbData}
        defaultHiddenColumns={defaultHiddenColumns}
        badgeTitle="Document Analysis"
        fromDashboard={location.state?.from === "dashboard"}
        onBackToDashboard={() => navigate("/")}
        enableRowSelection={true}
        searchCategoryField="DOC_RELATED_CATEGORY" // Add this for enhanced search
        // NEW: Pass initial filter values
        initialFilterDays={initialFilterDays}
        initialGlobalFilter={initialGlobalFilter}
      />
    </div>
  );
};

export default DocumentViewForm;

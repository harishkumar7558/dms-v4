import {
  clearLocalQuestions,
  clearMessages,
  setAnalysisSummary,
  setDocumentAnalysis,
  setError,
  setSelectedType,
} from "@/app/actions";
import { UploadHeader } from "@/components";
import axios from "axios";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
export const UploadLayout = () => {
  const uploadRef = useRef();
  const { userData } = useAuth();
  const dispatch = useDispatch();
  const sessionid = useSelector((state) => state.sessionId);
  const referenceNo = useSelector((state) => state.referenceNo);
  const { openDialog } = useGlobalDialog();
  const API_URI = import.meta.env.VITE_AI_END_POINT;
  // const handleReset = async () => {
  //   debugger;
  //   if (sessionid) {
  //     try {
  //       const payloadGet = {
  //         DataModelName: "SYNM_DMS_MASTER",
  //         WhereCondition: `REF_SEQ_NO = ${referenceNo}`,
  //         Orderby: "",
  //       };
  //       const response = await callSoapService(
  //         userData.clientURL,
  //         "DataModel_GetData",
  //         payloadGet,
  //       );
  //       const category = (response[0].DOC_RELATED_CATEGORY = "" || null);
  //       if (category) {
  //         const endsession = await axios.delete(
  //           `${API_URI}/api/v1/session/end`,
  //           {
  //             params: {
  //               session_id: sessionid,
  //             },
  //             headers: {
  //               "user-id": "harish@demo.com",
  //               "client-id": "demo.com",
  //               "ngrok-skip-browser-warning": "true",
  //             },
  //           },
  //         );
  //       } else {
  //         const payloadDelete = {
  //           UserName: userData.userEmail,
  //           DataModelName: "SYNM_DMS_MASTER",
  //           WhereCondition: `REF_SEQ_NO = ${referenceNo}`,
  //         };
  //         const response = await callSoapService(
  //           userData.clientURL,
  //           "DataModel_DeleteData",
  //           payloadDelete,
  //         );
  //       }
  //     } catch (error) {
  //       console.log(error);
  //     }
  //     window.location.reload();
  //     uploadRef.current?.reset();
  //     dispatch(setAnalysisSummary([]));
  //     dispatch(setSelectedType(""));
  //     dispatch(setError(""));
  //     dispatch(setDocumentAnalysis(null));
  //     dispatch(clearLocalQuestions());
  //     dispatch(clearMessages());
  //   } else {
  //     window.location.reload();
  //     uploadRef.current?.reset();
  //     dispatch(setAnalysisSummary([]));
  //     dispatch(setSelectedType(""));
  //     dispatch(setError(""));
  //     dispatch(setDocumentAnalysis(null));
  //     dispatch(clearLocalQuestions());
  //     dispatch(clearMessages());
  //   }
  // };

  const handleReset = async () => {
    debugger;
    try {
      if (sessionid) {
        const payloadGet = {
          DataModelName: "SYNM_DMS_MASTER",
          WhereCondition: `REF_SEQ_NO = ${referenceNo}`,
          Orderby: "",
        };

        const response = await callSoapService(
          userData.clientURL,
          "DataModel_GetData",
          payloadGet,
        );

        // ✅ SAFE category check (no assignment!)
        const category = response?.[0]?.DOC_RELATED_CATEGORY;

        if (category) {
          // 🔹 End AI session if category exists
          await axios.delete(`${API_URI}/api/v1/session/end`, {
            params: { session_id: sessionid },
            headers: {
              "user-id": userData.userEmail,
              "client-id": userData.domain,
              "ngrok-skip-browser-warning": "true",
            },
          });
        } else {
          // 🔹 Otherwise delete document record
          const payloadDelete = {
            UserName: userData.userEmail,
            DataModelName: "SYNM_DMS_MASTER",
            WhereCondition: `REF_SEQ_NO = ${referenceNo}`,
          };

          await callSoapService(
            userData.clientURL,
            "DataModel_DeleteData",
            payloadDelete,
          );

          await axios.delete(`${API_URI}/api/v1/session/end`, {
            params: { session_id: sessionid },
            headers: {
              "user-id": userData.userEmail,
              "client-id": userData.domain,
              "ngrok-skip-browser-warning": "true",
            },
          });
        }
      }
    } catch (error) {
      console.error("Reset failed:", error);
    } finally {
      // ✅ Always run cleanup once
      uploadRef.current?.reset();
      dispatch(setAnalysisSummary([]));
      dispatch(setSelectedType(""));
      dispatch(setError(""));
      dispatch(setDocumentAnalysis(null));
      dispatch(clearLocalQuestions());
      dispatch(clearMessages());

      // 🔄 Reload LAST so cleanup isn’t interrupted
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen w-full bg-transparent dark:bg-slate-900">
      {/* Overlay Header */}
      <UploadHeader handleReset={handleReset} />

      {/* Main content gets full height, header overlays on top */}
      <main className="flex flex-col items-center justify-center relative">
        <Outlet context={{ uploadRef }} />
      </main>
    </div>
  );
};

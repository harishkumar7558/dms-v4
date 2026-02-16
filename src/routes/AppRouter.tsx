import HelpCenter from "@/components/HelpCenter";
import { DefaultLayout, UploadLayout } from "@/layouts";
import {
  CategoryAccessRightsPage,
  CategoryMasterPage,
  CategoryViewPage,
  DocumentListPage,
  DocumentTreePage,
  DocumentViewPage,
  ForgetPasswordPage,
  LoginFormPage,
  NotFoundPage,
  RoleAccessRightsPage,
  SignUpPage,
  TaskPage,
  TaskViewPage,
  TeamsPage,
  TimeSheetPage,
  UploadDocumentPage,
  UserAccessRightsPage,
  UserListPage,
  UserPreferences,
  UserRolePage,
} from "@/pages";
import DashboardPage from "@/pages/DashboardPage";
import DocumentAnalysis from "@/pages/DocumentAnalysis";
import { DocumentViewForm } from "@/pages/DocumentViewForm";
import UploadFiles from "@/pages/UploadFiles";
import { VendorMasterPage } from "@/pages/VendorMasterPage";
import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import UploadManagement from "@/pages/UploadManagement";



const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginFormPage />,
  },
  {
    path: "/signup",
    element: <SignUpPage />,
  },
  {
    path: "/forget-password",
    element: <ForgetPasswordPage />,
  },
  {
    path: "/upload-document",
    element: <ProtectedRoute />,
    children: [
      {
        element: <UploadLayout />,
        children: [{ index: true, element: <UploadDocumentPage /> }],
      },
    ],
  },

    {
    path: "/upload-new-document",
    element: <ProtectedRoute />,
    children: [
      {
        element: <UploadLayout />,
        children: [{ index: true, element: <UploadFiles /> }],
      },
    ],
  },

    {
    path: "/document-tree-view",
    element: <ProtectedRoute />,
    children: [
      {
        // element: <UploadLayout />,
        children: [{ index: true, element: <DocumentTreePage /> }],
      },
    ],
  },

  {
    path: "/upload-management",
    element: <UploadManagement />,
  },


  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        element: <DefaultLayout />,
        children: [
          { index: true, element: <DashboardPage /> }, // Restored DashboardPage as index
          { path: "teams", element: <TeamsPage /> },
          { path: "category-view", element: <CategoryViewPage /> },
          // { path: "document-tree-view", element: <DocumentTreePage /> },
          { path: "document-list", element: <DocumentListPage /> },
          { path: "document-view", element: <DocumentViewPage /> },
          { path: "task-view", element: <TaskViewPage /> },
          { path: "time-sheet", element: <TimeSheetPage /> },
          { path: "account-settings", element: <UserPreferences /> },
          { path: "task", element: <TaskPage /> },
          { path: "users", element: <UserListPage /> },
          { path: "user-role", element: <UserRolePage /> },
          {
            path: "category-access-rights",
            element: <CategoryAccessRightsPage />,
          }, // Fixed typo
          { path: "user-access-rights", element: <UserAccessRightsPage /> }, // Fixed typo
          { path: "role-access-rights", element: <RoleAccessRightsPage /> }, // Fixed typo
          { path: "category-master", element: <CategoryMasterPage /> },
          // { path: "vendor-master", element: <VendorMasterPage /> },
          { path: "help", element: <HelpCenter /> },
          { path: "document-view-form", element: <DocumentViewForm/> },
          // { path: "upload-new-document", element: <UploadFiles/> },
          { path: "document-Analysis", element: <DocumentAnalysis /> },
         
          
          // { path: "upload-management", element: <UploadManagement /> },

        
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default router;

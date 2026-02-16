import {
  BookCopyIcon,
  CalendarClock,
  ClipboardListIcon,
  FileCheck2,
  FileSearch,
  FileText,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LibraryBig,
  ShieldUser,
  TreePine,
  Upload,
  UploadCloud,
  Users,
  FilePlus2,
} from "lucide-react";

export const getNavbarLinks = (isAdmin) => [
  {
    title: "Main",
    links: [
      {
        label: "Dashboard",
        icon: Home,
        path: "/",
      },
      ...(isAdmin
        ? [
            {
              label: "Teams",
              icon: Users,
              path: "/teams",
            },
          ]
        : []),
      {
        label: "Categories",
        icon: LayoutGrid,
        path: "/category-view",
      },
      {
        label: "Document Explorer",
        icon: TreePine,
        path: "/document-tree-view",
      },
    ],
  },
  {
    title: "Documents",
    links: [
      {
        label: "Upload & Analyze",
        icon: UploadCloud,
        path: "/upload-document",
      },
      {
        label: "Direct Upload",
        icon: FilePlus2,
        path: "/upload-new-document",
      },
      {
        label: "Document List",
        icon: FileText,
        path: "/document-list",
      },
      {
        label: "Document View",
        icon: FileSearch,
        path: "/document-view",
      },
      // {
      //   label: "Upload Hub",
      //   icon: FileSearch,
      //   path: "/upload-management",
      //   // path: "/document-main",
      // },
      // {
      //   label: "Document Analyze",
      //   icon: BookCopyIcon,
      //   path: "/document-view-form",
      // },
    ],
  },
  {
    title: "Tasks",
    links: [
      {
        label: "Task View",
        icon: FileCheck2,
        path: "/task-view",
      },
      {
        label: "Time Sheet",
        icon: CalendarClock,
        path: "/time-sheet",
      },
      // {
      //   label: "Task management",
      //   icon: LayoutDashboard,
      //   path: "/task",
      // },
    ],
  },
  ...(isAdmin
    ? [
        {
          title: "Access Control",
          links: [
            {
              label: "User Administration",
              icon: ShieldUser,
              children: [
                {
                  label: "Users",
                  icon: LibraryBig,
                  path: "/users",
                },
                {
                  label: "User Role",
                  icon: LibraryBig,
                  path: "/user-role",
                },
                {
                  label: "User Access Rights",
                  icon: LibraryBig,
                  path: "/user-access-rights",
                },
                {
                  label: "Role Access Rights",
                  icon: LibraryBig,
                  path: "/role-access-rights",
                },
                {
                  label: "Category Access Rights",
                  icon: LibraryBig,
                  path: "/category-access-rights",
                },
              ],
            },
            {
              label: "Category Master",
              icon: LibraryBig,
              path: "/category-master",
            },
            // {
            //   label: "Vendor Master",
            //   icon: LibraryBig,
            //   path: "/vendor-master",
            // },
          ],
        },
      ]
    : []),
];

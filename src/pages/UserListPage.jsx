import AccessDenied from "@/components/AccessDenied";
import UserCreateModal from "@/components/dialog/UserCreateModal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { callSoapService } from "@/api/callSoapService";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import axios from "axios";
import {
  ArrowUpDown,
  IdCard,
  MoreHorizontal,
  Plus,
  Settings2,
  Trash2,
  User,
  Phone,
  Mail,
  BadgeCheck,
  Settings,
  CheckCircle2,
  Pencil,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PacmanLoader } from "react-spinners";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

export const UserListPage = () => {
  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();

  const [userTableData, setUserTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});

  const [selectedUser, setSelectedUser] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchAllUsersData();
  }, []);

  const fetchAllUsersData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await callSoapService(
        userData.clientURL,
        "UM_Get_All_Users_List",
        "",
      );
      setUserTableData(response);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageDelete = async (empNo) => {
    setLoading(true);

    try {
      const email = encodeURIComponent(userData.currentUserLogin);
      const fileName = encodeURIComponent(`EMPLOYEE_IMAGE_${empNo}`);
      const url = `https://cloud.istreams-erp.com:4498/api/empImage/delete?email=${email}&fileName=${fileName}`;

      const response = await axios.delete(url);

      if (response.status === 200) {
        openDialog({
          title: response.data.message,
        });
      } else {
        openDialog({
          title: `Image delete failed with status: ${response.status}`,
          destructive: true,
        });
      }
    } catch (error) {
      openDialog({
        title: "Error deleting image.",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Unknown error occurred.",
        destructive: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (user) => {
    const isConfirm = window.confirm(
      "Are you sure you want to delete this user? This action cannot be undone.",
    );

    if (!isConfirm) return;

    try {
      const payload = {
        FQ_USER_NAME: user.EMAIL_ADDRESS,
        USER_NAME_ONLY: user.USER_NAME,
      };

      const response = await callSoapService(
        userData.clientURL,
        "UM_Delete_User",
        payload,
      );

      openDialog({
        title: response,
        destructive: true,
      });
      await handleImageDelete(user.EMP_NO);

      fetchAllUsersData();
    } catch (error) {
      console.error("Error deleting user:", error);

      openDialog({
        title: error?.message || "Unknown error occurred.",
        destructive: true,
      });
    }
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setSelectedUser(null);
    setIsDialogOpen(false);
    fetchAllUsersData();
  };

  // const columns = [
  //   {
  //     id: "select",
  //     header: ({ table }) => (
  //       <Checkbox
  //         checked={
  //           table.getIsAllPageRowsSelected() ||
  //           (table.getIsSomePageRowsSelected() && "indeterminate")
  //         }
  //         onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //         aria-label="Select all"
  //       />
  //     ),
  //     cell: ({ row }) => (
  //       <Checkbox
  //         checked={row.getIsSelected()}
  //         onCheckedChange={(value) => row.toggleSelected(!!value)}
  //         aria-label="Select row"
  //       />
  //     ),
  //     enableSorting: false,
  //     enableHiding: false,
  //   },
  //   {
  //     accessorKey: "EMP_NO",
  //     header: () => <div>Employee No</div>,
  //     cell: ({ row }) => (
  //       <div className="capitalize flex gap-2 font-mono">
  //         <IdCard className="mr-2 h-4 w-4" />
  //         {row.getValue("EMP_NO") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "USER_NAME",
  //     header: ({ column }) => {
  //       return (
  //         <Button
  //           variant="ghost"
  //           onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //           className="p-0"
  //         >
  //           User Name
  //           <ArrowUpDown />
  //         </Button>
  //       );
  //     },
  //     cell: ({ row }) => (
  //       <div className="capitalize flex gap-2 font-mono">
  //         <User className="mr-2 h-4 w-4" />
  //         {row.getValue("USER_NAME") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "FULL_NAME",
  //     header: "Full Name",
  //     cell: ({ row }) => (
  //       <div className="capitalize">{row.getValue("FULL_NAME") || "-"}</div>
  //     ),
  //   },
  //   {
  //     accessorKey: "USER_TYPE",
  //     header: "User Type",
  //     cell: ({ row }) => (
  //       <div className="capitalize">{row.getValue("USER_TYPE")}</div>
  //     ),
  //   },
  //   {
  //     accessorKey: "EMAIL_ADDRESS",
  //     header: ({ column }) => {
  //       return (
  //         <Button
  //           variant="ghost"
  //           onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //           className="p-0"
  //         >
  //           Email
  //           <ArrowUpDown />
  //         </Button>
  //       );
  //     },
  //     cell: ({ row }) => <div>{row.getValue("EMAIL_ADDRESS") || "-"}</div>,
  //   },
  //   {
  //     accessorKey: "MOBILE_NO",
  //     header: () => <div>Mobile No</div>,
  //     cell: ({ row }) => <div>{row.getValue("MOBILE_NO") || "-"}</div>,
  //   },
  //   {
  //     accessorKey: "action",
  //     header: () => <div>Action</div>,
  //     id: "actions",
  //     // enableHiding: false,
  //     cell: ({ row }) => {
  //       const user = row.original;
  //       return (
  //         <DropdownMenu>
  //           <DropdownMenuTrigger asChild>
  //             <Button variant="ghost" className="h-8 w-8 p-0">
  //               <span className="sr-only">Open menu</span>
  //               <MoreHorizontal />
  //             </Button>
  //           </DropdownMenuTrigger>
  //           <DropdownMenuContent align="end">
  //             <DropdownMenuLabel>Actions</DropdownMenuLabel>
  //             <DropdownMenuSeparator />
  //             <DropdownMenuItem
  //               onClick={() => handleEditUser(user)}
  //               className="flex items-center gap-1"
  //             >
  //               <Pencil /> Edit
  //             </DropdownMenuItem>
  //             <DropdownMenuItem
  //               className="text-red-600 flex items-center gap-1"
  //               onClick={() => handleDeleteUser(user)}
  //             >
  //               {" "}
  //               <Trash2 /> Delete
  //             </DropdownMenuItem>
  //           </DropdownMenuContent>
  //         </DropdownMenu>
  //       );
  //     },
  //   },
  // ];
  // const columns = [
  //   {
  //     id: "select",
  //     header: ({ table }) => (
  //       <div className="flex items-center justify-center">
  //         <Checkbox
  //           className="h-4 w-4"
  //           checked={
  //             table.getIsAllPageRowsSelected() ||
  //             (table.getIsSomePageRowsSelected() && "indeterminate")
  //           }
  //           onCheckedChange={(value) =>
  //             table.toggleAllPageRowsSelected(!!value)
  //           }
  //           aria-label="Select all"
  //         />
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center justify-center">
  //         <Checkbox
  //           className="h-4 w-4"
  //           checked={row.getIsSelected()}
  //           onCheckedChange={(value) => row.toggleSelected(!!value)}
  //           aria-label="Select row"
  //         />
  //       </div>
  //     ),
  //     enableSorting: false,
  //     enableHiding: false,
  //   },
  //   {
  //     accessorKey: "EMP_NO",
  //     header: () => (
  //       <div className="text-xs font-semibold text-muted-foreground">
  //         Employee No
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
  //         <IdCard className="h-3.5 w-3.5 text-blue-500" />
  //         {row.getValue("EMP_NO") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "USER_NAME",
  //     header: ({ column }) => (
  //       <Button
  //         variant="ghost"
  //         size="sm"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //         className="p-0 h-auto text-xs font-semibold text-muted-foreground hover:bg-transparent"
  //       >
  //         User Name
  //         <ArrowUpDown className="ml-1 h-3.5 w-3.5" />
  //       </Button>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
  //         <User className="h-3.5 w-3.5 text-green-500" />
  //         {row.getValue("USER_NAME") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "FULL_NAME",
  //     header: () => (
  //       <div className="text-xs font-semibold text-muted-foreground">
  //         Full Name
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="text-xs text-gray-700 dark:text-gray-300">
  //         {row.getValue("FULL_NAME") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "USER_TYPE",
  //     header: () => (
  //       <div className="text-xs font-semibold text-muted-foreground">
  //         User Type
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="text-xs">
  //         <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 text-[10px] font-medium">
  //           {row.getValue("USER_TYPE") || "-"}
  //         </span>
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "EMAIL_ADDRESS",
  //     header: ({ column }) => (
  //       <Button
  //         variant="ghost"
  //         size="sm"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //         className="p-0 h-auto text-xs font-semibold text-muted-foreground hover:bg-transparent"
  //       >
  //         Email
  //         <ArrowUpDown className="ml-1 h-3.5 w-3.5" />
  //       </Button>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-[180px]">
  //         {row.getValue("EMAIL_ADDRESS") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "MOBILE_NO",
  //     header: () => (
  //       <div className="text-xs font-semibold text-muted-foreground">
  //         Mobile No
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="text-xs text-gray-600 dark:text-gray-400">
  //         {row.getValue("MOBILE_NO") || "-"}
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "action",
  //     header: () => (
  //       <div className="text-xs font-semibold text-muted-foreground">
  //         Action
  //       </div>
  //     ),
  //     id: "actions",
  //     cell: ({ row }) => {
  //       const user = row.original;
  //       return (
  //         <DropdownMenu>
  //           <DropdownMenuTrigger asChild>
  //             <Button
  //               variant="ghost"
  //               size="icon"
  //               className="h-7 w-7 p-0 hover:bg-muted rounded-md"
  //             >
  //               <MoreHorizontal className="h-4 w-4 text-gray-600 dark:text-gray-300" />
  //             </Button>
  //           </DropdownMenuTrigger>

  //           <DropdownMenuContent align="end" className="text-xs w-32 p-1">
  //             <DropdownMenuLabel className="text-[11px] text-muted-foreground px-2 py-1">
  //               Actions
  //             </DropdownMenuLabel>
  //             <DropdownMenuSeparator />

  //             <DropdownMenuItem
  //               onClick={() => handleEditUser(user)}
  //               className="flex items-center gap-2 text-xs cursor-pointer"
  //             >
  //               <Pencil className="h-3.5 w-3.5 text-blue-500" />
  //               Edit
  //             </DropdownMenuItem>

  //             <DropdownMenuItem
  //               className="flex items-center gap-2 text-xs text-red-600 focus:text-red-600 cursor-pointer"
  //               onClick={() => handleDeleteUser(user)}
  //             >
  //               <Trash2 className="h-3.5 w-3.5" />
  //               Delete
  //             </DropdownMenuItem>
  //           </DropdownMenuContent>
  //         </DropdownMenu>
  //       );
  //     },
  //   },
  // ];
  // import {
  //   IdCard,
  //   User,
  //   BadgeCheck,
  //   Mail,
  //   Phone,
  //   Settings,
  //   ArrowUpDown,
  //   MoreHorizontal,
  //   Pencil,
  //   Trash2,
  //   CheckCircle2,
  // } from "lucide-react";

  // const columns = [
  //   {
  //     id: "select",
  //     header: ({ table }) => (
  //       <div className="flex items-center justify-center">
  //         <Checkbox
  //           className="h-4 w-4"
  //           checked={
  //             table.getIsAllPageRowsSelected() ||
  //             (table.getIsSomePageRowsSelected() && "indeterminate")
  //           }
  //           onCheckedChange={(value) =>
  //             table.toggleAllPageRowsSelected(!!value)
  //           }
  //           aria-label="Select all"
  //         />
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center justify-center">
  //         <Checkbox
  //           className="h-4 w-4"
  //           checked={row.getIsSelected()}
  //           onCheckedChange={(value) => row.toggleSelected(!!value)}
  //           aria-label="Select row"
  //         />
  //       </div>
  //     ),
  //     enableSorting: false,
  //     enableHiding: false,
  //   },

  //   {
  //     accessorKey: "EMP_NO",
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
  //         <IdCard className="h-3.5 w-3.5 text-blue-500" />
  //         Employee No
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs font-medium">
  //         <IdCard className="h-3.5 w-3.5 text-blue-500" />
  //         {row.getValue("EMP_NO") || "-"}
  //       </div>
  //     ),
  //   },

  //   {
  //     accessorKey: "USER_NAME",
  //     header: ({ column }) => (
  //       <Button
  //         variant="ghost"
  //         size="sm"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //         className="p-0 h-auto text-xs font-semibold text-muted-foreground hover:bg-transparent"
  //       >
  //         <User className="h-3.5 w-3.5 mr-1 text-green-500" />
  //         User Name
  //         <ArrowUpDown className="ml-1 h-3 w-3" />
  //       </Button>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs font-medium">
  //         <User className="h-3.5 w-3.5 text-green-500" />
  //         {row.getValue("USER_NAME") || "-"}
  //       </div>
  //     ),
  //   },

  //   {
  //     accessorKey: "FULL_NAME",
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
  //         <BadgeCheck className="h-3.5 w-3.5 text-indigo-500" />
  //         Full Name
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs">
  //         <BadgeCheck className="h-3.5 w-3.5 text-indigo-500" />
  //         {row.getValue("FULL_NAME") || "-"}
  //       </div>
  //     ),
  //   },

  //   {
  //     accessorKey: "USER_TYPE",
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
  //         <Settings className="h-3.5 w-3.5 text-orange-500" />
  //         User Type
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs">
  //         <Settings className="h-3.5 w-3.5 text-orange-500" />
  //         <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-[10px] font-medium">
  //           {row.getValue("USER_TYPE") || "-"}
  //         </span>
  //       </div>
  //     ),
  //   },

  //   {
  //     accessorKey: "EMAIL_ADDRESS",
  //     header: ({ column }) => (
  //       <Button
  //         variant="ghost"
  //         size="sm"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //         className="p-0 h-auto text-xs font-semibold text-muted-foreground hover:bg-transparent"
  //       >
  //         <Mail className="h-3.5 w-3.5 mr-1 text-pink-500" />
  //         Email
  //         <ArrowUpDown className="ml-1 h-3 w-3" />
  //       </Button>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs truncate max-w-[180px]">
  //         <Mail className="h-3.5 w-3.5 text-pink-500" />
  //         {row.getValue("EMAIL_ADDRESS") || "-"}
  //       </div>
  //     ),
  //   },

  //   {
  //     accessorKey: "MOBILE_NO",
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
  //         <Phone className="h-3.5 w-3.5 text-cyan-500" />
  //         Mobile No
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-1 text-xs">
  //         <Phone className="h-3.5 w-3.5 text-cyan-500" />
  //         {row.getValue("MOBILE_NO") || "-"}
  //       </div>
  //     ),
  //   },

  //   {
  //     accessorKey: "action",
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
  //         <CheckCircle2 className="h-3.5 w-3.5 text-gray-500" />
  //         Action
  //       </div>
  //     ),
  //     id: "actions",
  //     cell: ({ row }) => {
  //       const user = row.original;
  //       return (
  //         <DropdownMenu>
  //           <DropdownMenuTrigger asChild>
  //             <Button
  //               variant="ghost"
  //               size="icon"
  //               className="h-7 w-7 p-0 hover:bg-muted rounded-md"
  //             >
  //               <MoreHorizontal className="h-4 w-4 text-gray-600" />
  //             </Button>
  //           </DropdownMenuTrigger>

  //           <DropdownMenuContent align="end" className="text-xs w-32 p-1">
  //             <DropdownMenuLabel className="text-[11px] text-muted-foreground px-2 py-1">
  //               Actions
  //             </DropdownMenuLabel>
  //             <DropdownMenuSeparator />

  //             <DropdownMenuItem
  //               onClick={() => handleEditUser(user)}
  //               className="flex items-center gap-2 text-xs cursor-pointer"
  //             >
  //               <Pencil className="h-3.5 w-3.5 text-blue-500" />
  //               Edit
  //             </DropdownMenuItem>

  //             <DropdownMenuItem
  //               className="flex items-center gap-2 text-xs text-red-600 cursor-pointer"
  //               onClick={() => handleDeleteUser(user)}
  //             >
  //               <Trash2 className="h-3.5 w-3.5" />
  //               Delete
  //             </DropdownMenuItem>
  //           </DropdownMenuContent>
  //         </DropdownMenu>
  //       );
  //     },
  //   },
  // ];
  const columns = [
    {
      id: "select",
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            className="h-4 w-4"
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            className="h-4 w-4"
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
          />
        </div>
      ),
    },

    {
      accessorKey: "EMP_NO",
      header: () => (
        <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <IdCard className="h-3.5 w-3.5 text-slate-500" />
          Employee No
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-xs">
          <IdCard className="h-3.5 w-3.5 text-slate-500" />
          {row.getValue("EMP_NO") || "-"}
        </div>
      ),
    },

    {
      accessorKey: "USER_NAME",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 h-auto text-xs font-semibold text-muted-foreground hover:bg-transparent"
        >
          <User className="h-3.5 w-3.5 mr-1 text-primary" />
          User Name
          <ArrowUpDown className="ml-1 h-3 w-3 text-muted-foreground" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex ml-3 items-center gap-1 text-xs">
          <User className="h-3.5 w-3.5 text-primary" />
          {row.getValue("USER_NAME") || "-"}
        </div>
      ),
    },

    {
      accessorKey: "FULL_NAME",
      header: () => (
        <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <BadgeCheck className="h-3.5 w-3.5 text-slate-600" />
          Full Name
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-xs">
          {row.getValue("FULL_NAME") ? (
            <div className="flex items-center gap-1 text-xs">
              <BadgeCheck className="h-3.5 w-3.5 text-slate-600" />
              {row.getValue("FULL_NAME") || "-"}
            </div>
          ) : (
            <div className="flex ml-6 items-center gap-1 text-xs">{"-"}</div>
          )}
        </div>
      ),
    },

    {
      accessorKey: "USER_TYPE",
      header: () => (
        <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Shield className="h-3.5 w-3.5 text-amber-500" />
          User Type
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-xs">
          <Shield className="h-3.5 w-3.5 text-amber-500" />
          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-[10px] font-medium">
            {row.getValue("USER_TYPE") || "-"}
          </span>
        </div>
      ),
    },

    {
      accessorKey: "EMAIL_ADDRESS",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 h-auto text-xs font-semibold text-muted-foreground hover:bg-transparent"
        >
          <Mail className="h-3.5 w-3.5 mr-1 text-indigo-500" />
          Email
          <ArrowUpDown className="ml-1 h-3 w-3 text-muted-foreground" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-xs truncate max-w-[180px]">
          {row.getValue("EMAIL_ADDRESS") ? (
            <div className="flex items-center gap-1 text-xs">
              <Mail className="h-3.5 w-3.5 text-indigo-500" />
              {row.getValue("EMAIL_ADDRESS") || "-"}
            </div>
          ) : (
            <div className="flex ml-10 items-center gap-1 text-xs">{"-"}</div>
          )}
        </div>
      ),
    },

    {
      accessorKey: "MOBILE_NO",
      header: () => (
        <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Phone className="h-3.5 w-3.5 text-emerald-500" />
          Mobile No
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-xs">
          {row.getValue("MOBILE_NO") ? (
            <div className="flex items-center gap-1 text-xs">
              <Phone className="h-3.5 w-3.5 text-emerald-500" />
              {row.getValue("MOBILE_NO") || "-"}
            </div>
          ) : (
            <div className="flex ml-10 items-center gap-1 text-xs">{"-"}</div>
          )}
        </div>
      ),
    },

    {
      accessorKey: "action",
      header: () => (
        <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Settings className="h-3.5 w-3.5 text-slate-500" />
          Action
        </div>
      ),
      id: "actions",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 p-0 hover:bg-muted rounded-md"
              >
                <MoreHorizontal className="h-4 w-4 text-slate-500" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="text-xs w-32 p-1">
              <DropdownMenuItem
                onClick={() => handleEditUser(user)}
                className="flex items-center gap-2 text-xs"
              >
                <Pencil className="h-3.5 w-3.5 text-primary" />
                Edit
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => handleDeleteUser(user)}
                className="flex items-center gap-2 text-xs text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
  const fuzzyFilter = (row, columnId, filterValue) => {
    return row
      .getValue(columnId)
      ?.toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const table = useReactTable({
    data: userTableData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    globalFilterFn: fuzzyFilter,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  if (!userData?.isAdmin) {
    return <AccessDenied />;
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-2 items-center">
          <Input
            placeholder="Global Search..."
            value={table.getState().globalFilter ?? ""}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className="max-w-sm"
          />
          <div className="flex items-center gap-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                  <Settings2 /> View
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>

            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                if (!open) handleDialogClose();
                setIsDialogOpen(open);
              }}
            >
              <DialogTrigger asChild>
                <Button onClick={() => setIsDialogOpen(true)}>
                  Create <Plus />
                </Button>
              </DialogTrigger>

              <UserCreateModal
                open={isDialogOpen}
                onClose={handleDialogClose}
                user={selectedUser}
              />
            </Dialog>
          </div>
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    <PacmanLoader color="#36d399" />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-red-500"
                  >
                    {error}
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-center space-x-2 py-4">
          <div className="flex text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

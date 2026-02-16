import GlobalSearchInput from "@/components/GlobalSearchInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { callSoapService } from "@/api/callSoapService";
import {
  ArrowDownLeft,
  ArrowUpRight,
  IterationCwIcon,
  CheckCircle,
  XCircle,
  Clock,
  Hash,
  CalendarDays,
  CheckCircle2,
  User2,
  Calendar,
  User,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BarLoader } from "react-spinners";
import ConfirmationTaskModal from "../components/dialog/ConfirmationTaskModal";
import TransferTaskModal from "../components/dialog/TransferTaskModal";
import UpdateTaskModal from "../components/dialog/UpdateTaskModal";
import { useAuth } from "../contexts/AuthContext";
import {
  convertServiceDate,
  formatDateParts,
  formatDateTime,
  removeTimeFromDate,
} from "../utils/dateUtils";
import { capitalizeFirstLetter } from "../utils/stringUtils";
import AccessDenied from "@/components/AccessDenied";
import { Avatar, AvatarFallback, AvatarImage, Badge } from "@/components/ui";

export const TaskViewPage = () => {
  const { userData } = useAuth();

  const [userRights, setUserRights] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  // New assignment filter: "all", "assignedByMe", "assignedToMe"
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("name-asc"); // name-asc, name-desc, date-asc, date-desc
  const [globalFilter, setGlobalFilter] = useState("");
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [taskData, setTaskData] = useState([]);

  // Modal state for the confirmation modal
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const DEFAULT_IMAGE =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbBa24AAg4zVSuUsL4hJnMC9s3DguLgeQmZA&s";

  const fetchUserRights = async () => {
    const userType = userData.isAdmin ? "ADMINISTRATOR" : "USER";
    const payload = {
      UserName: userData.userName,
      FormName: "DMS-TASKVIEW",
      FormDescription: "Task View",
      UserType: userType,
    };

    const response = await callSoapService(
      userData.clientURL,
      "DMS_CheckRights_ForTheUser",
      payload,
    );

    setUserRights(response);
  };

  const fetchUserTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const payload = {
        UserName: userData.userName,
      };

      const response = await callSoapService(
        userData.clientURL,
        "IM_Get_User_Tasks",
        payload,
      );

      const taskDataArray = Array.isArray(response)
        ? response
        : response
          ? [response]
          : [];

      const tasksWithImages = await Promise.all(
        taskDataArray.map(async (task) => {
          try {
            const payload = {
              EmpNo: task.ASSIGNED_EMP_NO,
            };

            const imageData = await callSoapService(
              userData.clientURL,
              "getpic_bytearray",
              payload,
            );

            return {
              ...task,
              // If imageData is available, return the image data URL, else default image
              assignedEmpImage: imageData
                ? `data:image/jpeg;base64,${imageData}`
                : DEFAULT_IMAGE,
            };
          } catch (error) {
            console.error(
              `Error fetching image for assigned user ${task.ASSIGNED_EMP_NO}:`,
              error,
            );
            return {
              ...task,
              assignedEmpImage: DEFAULT_IMAGE,
            };
          }
        }),
      );

      setTaskData(tasksWithImages);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setTaskData([]);
    } finally {
      setLoadingTasks(false);
    }
  }, [userData.userEmail, userData.userName, userData.clientURL]);

  useEffect(() => {
    fetchUserRights();
    fetchUserTasks();
  }, [fetchUserTasks]);

  // Filter tasks based on search text, status filter, and assignment filter.
  const filteredTasks = useMemo(() => {
    return taskData.filter((task) => {
      // Filter by status if filter is not "all"
      let statusMatch = true;
      if (statusFilter !== "all") {
        const statusMapping = {
          pending: "NEW",
          rejected: "REJECTED",
          accepted: "ACCEPTED",
        };
        statusMatch =
          task.STATUS === (statusMapping[statusFilter] || statusFilter);
      }

      // Filter by assignment filter
      let assignmentMatch = true;
      if (assignmentFilter === "assignedByMe") {
        assignmentMatch = task.CREATED_USER === userData.userName;
      } else if (assignmentFilter === "assignedToMe") {
        assignmentMatch = task.ASSIGNED_USER === userData.userName;
      }

      // Filter by search text: search in TASK_NAME and TASK_INFO (case-insensitive)
      const searchMatch =
        task.TASK_NAME?.toLowerCase().includes(globalFilter.toLowerCase()) ||
        task.TASK_INFO?.toLowerCase().includes(globalFilter.toLowerCase());

      return statusMatch && assignmentMatch && searchMatch;
    });
  }, [
    taskData,
    statusFilter,
    assignmentFilter,
    globalFilter,
    userData.userName,
  ]);

  // Sort tasks based on sortOrder.
  const sortedTasks = useMemo(() => {
    const tasksCopy = [...filteredTasks];
    tasksCopy.sort((a, b) => {
      if (sortOrder.startsWith("name")) {
        const nameA = a.TASK_NAME.toLowerCase();
        const nameB = b.TASK_NAME.toLowerCase();
        if (nameA < nameB) return sortOrder === "name-asc" ? -1 : 1;
        if (nameA > nameB) return sortOrder === "name-asc" ? 1 : -1;
        return 0;
      } else if (sortOrder.startsWith("date")) {
        const dateA = new Date(a.CREATED_ON);
        const dateB = new Date(b.CREATED_ON);
        if (dateA < dateB) return sortOrder === "date-asc" ? -1 : 1;
        if (dateA > dateB) return sortOrder === "date-asc" ? 1 : -1;
        return 0;
      }
      return 0;
    });
    return tasksCopy;
  }, [filteredTasks, sortOrder]);

  const handleAcceptAndDeclineTask = (task) => {
    setSelectedTask(task);
    setIsConfirmationModalOpen(true);
  };

  const handleUpdateTask = (task) => {
    setSelectedTask(task);
    setIsUpdateModalOpen(true);
  };

  const handleTransferTask = (task) => {
    setSelectedTask(task);
    setIsTransferModalOpen(true);
  };

  // Handle modal actions
  const handleAction = async ({ status, date = "", remarks = "" }) => {
    try {
      const payload = {
        TaskID: selectedTask.TASK_ID,
        TaskStatus: status,
        StatusDateTime: date || new Date(),
        Reason: remarks,
        UserName: userData.userName,
      };

      const response = await callSoapService(
        userData.clientURL,
        "IM_Task_Update",
        payload,
      );
    } catch (error) {
      console.error("Task update failed:", error);
    }

    setIsConfirmationModalOpen(false);
  };

  const handleTransfer = async (transferTaskData) => {
    debugger;
    try {
      const payload = {
        TaskID: selectedTask.TASK_ID,
        UserName: userData.userName,
        NotCompletionReason: transferTaskData.NotCompletionReason,
        Subject: selectedTask.TASK_NAME,
        Details: selectedTask.TASK_INFO,
        RelatedTo: selectedTask.RELATED_ON,
        CreatorReminderOn: transferTaskData.CreatorReminderOn,
        StartDate: transferTaskData.StartDate,
        CompDate: transferTaskData.CompDate,
        RemindTheUserOn: transferTaskData.RemindTheUserOn,
        NewUser: transferTaskData.NewUser,
      };

      const response = await callSoapService(
        userData.clientURL,
        "IM_Task_Transfer",
        payload,
      );
    } catch (error) {
      console.error("Task transfer failed:", error);
    } finally {
      setIsConfirmationModalOpen(false);
      setIsTransferModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsUpdateModalOpen(false);
    setIsConfirmationModalOpen(false);
    setIsTransferModalOpen(false);
  };

  const getButtons = (task) => {
    if (task.STATUS === "NEW")
      if (task.ASSIGNED_USER === userData.userName) {
        return (
          <Button
            size="sm"
            onClick={() => handleAcceptAndDeclineTask(task)}
            className="h-8 px-3 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
            Accept / Decline
          </Button>
        );
      } else if (task.CREATED_USER === userData.userName) {
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleUpdateTask(task)}
            className="h-8 px-3 text-[11px] border-blue-400 text-blue-600 hover:bg-blue-50"
          >
            Update
          </Button>
        );
      }

    if (task.STATUS === "ACCEPTED") {
      if (task.ASSIGNED_USER === userData.userName) {
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleUpdateTask(task)}
            className="h-8 px-3 text-[11px] border-blue-400 text-blue-600 hover:bg-blue-50"
          >
            Update
          </Button>
        );
      }
      if (task.CREATED_USER === userData.userName) {
        return (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleUpdateTask(task)}
              className="h-8 px-3 text-[11px] border-blue-400 text-blue-600 hover:bg-blue-50"
            >
              Update
            </Button>
            <Button
              size="sm"
              onClick={() => handleTransferTask(task)}
              className="h-8 px-3 text-[11px] bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
            >
              Transfer
            </Button>
          </>
        );
      }
    }

    return null; // No buttons if conditions don't match
  };

  if (userRights !== "Allowed") {
    return <AccessDenied />;
  }

  return (
    <div className=" mx-auto space-y-6">
      {/* Controls */}
      <div className="flex flex-col lg:flex-row md:justify-between gap-4">
        {/* Search and Sorting Inputs */}
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="w-full lg:w-1/2">
            <GlobalSearchInput
              value={globalFilter}
              onChange={setGlobalFilter}
            />
          </div>

          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="md:w-[180px] w-full">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">Name: A-Z</SelectItem>
              <SelectItem value="name-desc">Name: Z-A</SelectItem>
              <SelectItem value="date-asc">Created: Oldest</SelectItem>
              <SelectItem value="date-desc">Created: Newest</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col md:flex-row gap-4 w-full  items-center">
          {/* Assignment Filter Buttons */}
          <div className="flex flex-col md:flex-row gap-2 w-full">
            <Button
              variant={assignmentFilter === "all" ? "" : "outline"}
              onClick={() => setAssignmentFilter("all")}
            >
              All tasks
            </Button>
            <Button
              variant={assignmentFilter === "assignedByMe" ? "" : "outline"}
              onClick={() => setAssignmentFilter("assignedByMe")}
            >
              Assigned by me
            </Button>
            <Button
              variant={assignmentFilter === "assignedToMe" ? "" : "outline"}
              onClick={() => setAssignmentFilter("assignedToMe")}
            >
              Assigned to me
            </Button>
          </div>

          {/* Status Filter Select */}

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="md:w-[120px] w-full">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loadingTasks ? (
        <div className="flex justify-center items-start">
          <BarLoader color="#36d399" height={2} width="100%" />
        </div>
      ) : sortedTasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3   2xl:grid-cols-5 gap-4 p-2">
          {sortedTasks.map((task, index) => {
            const { day, month, year, daysRemaining } = formatDateParts(
              task.COMPLETION_DATE,
            );
            const {
              createdday,
              createdmonth,
              createdyear,
              createddaysRemaining,
            } = formatDateParts(task.CREATED_ON);
            return (
              <Card
                key={index}
                className="relative overflow-hidden p-3 border bg-white/70 dark:bg-gray-900 border-gray-200 dark:border-gray-700"
              >
                <CardContent className="p-1">
                  <div className="relative space-y-4 ">
                    {/* Top Badges Row */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      {/* Task ID */}
                      <Badge className="text-[10px] px-2 py-0.5 font-mono rounded-full bg-transparent text-purple-700 border border-purple-200 dark:border-purple-800 dark:text-purple-500">
                        TASK ID: {task.TASK_ID}
                      </Badge>

                      {/* Start Date */}
                      <Badge className="text-[10px] px-2 py-0.5 font-mono rounded-full bg-transparent text-amber-700 border border-amber-200 dark:border-amber-800 dark:text-amber-500">
                        {removeTimeFromDate(task.START_DATE)}
                      </Badge>

                      {/* Status Badge (floating corner) */}
                      <Badge
                        className={`absolute -top-2 -right-2 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm border flex items-center gap-1
        ${
          task.STATUS === "ACCEPTED"
            ? "bg-green-100 text-green-700 border-green-200"
            : task.STATUS === "REJECTED"
              ? "bg-red-100 text-red-700 border-red-200"
              : "bg-blue-100 text-blue-700 border-blue-200"
        }`}
                      >
                        {task.STATUS === "ACCEPTED" && (
                          <CheckCircle size={12} />
                        )}
                        {task.STATUS === "REJECTED" && <XCircle size={12} />}
                        {task.STATUS === "NEW" && <Clock size={12} />}

                        {task.STATUS === "NEW" ? "Awaiting" : task.STATUS}
                      </Badge>
                    </div>

                    {/* Task Info */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold leading-tight line-clamp-1 h-6">
                          {task.TASK_NAME}
                        </p>
                        <p className="text-xs font-normal text-gray-500 line-clamp-3 h-12 leading-snug">
                          {task.TASK_INFO}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-row flex-wrap gap-2">
                      <Badge className="text-[10px] px-2 py-0.5 rounded-full bg-transparent text-green-700 border border-green-200 dark:border-green-800 dark:text-green-500">
                        Created On : {removeTimeFromDate(task.CREATED_ON)}
                      </Badge>
                      <Badge className="text-[10px] px-2 py-0.5 rounded-full bg-transparent text-blue-700 border border-blue-200 dark:border-blue-800 dark:text-blue-500">
                        Created By : {task.CREATED_USER}
                      </Badge>

                      <Badge className="text-[10px] px-2 py-0.5 rounded-full bg-transparent text-red-700 border border-red-200 dark:border-red-800 dark:text-red-500">
                        Due in {daysRemaining} days
                      </Badge>

                      {/* <Badge className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                        {daysRemaining} {" " }days
                      </Badge> */}
                    </div>

                    <Separator className="my-2" />
                  </div>

                  <div className="flex flex-col md:flex-row justify-between items-center gap-2">
                    <div className="flex items-center justify-center gap-2">
                      <div className="flex -space-x-4">
                        <Avatar className="h-10 w-10 border-2 border-white">
                          <AvatarImage src={task.CREATED_USER} />
                          <AvatarFallback className="bg-blue-100 text-blue-700">
                            {task.CREATED_USER.toUpperCase().slice(0, 1)}
                          </AvatarFallback>
                        </Avatar>

                        <Avatar className="h-10 w-10 border-2 border-white">
                          <AvatarImage src={task.assignedEmpImage} />
                          <AvatarFallback className="bg-blue-100 text-blue-700">
                            {task.ASSIGNED_USER.toUpperCase().slice(0, 1)}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      <div>
                        {userData.userName.toUpperCase() ===
                        task.ASSIGNED_USER.toUpperCase() ? (
                          <>
                            {/* When current user is the ASSIGNED_USER, display the CREATED_USER */}
                            <span className="text-xs font-medium text-gray-500 leading-none flex items-center gap-1">
                              {task.CREATED_USER.toUpperCase() ===
                              userData.userName.toUpperCase()
                                ? "Self Assigned" // Both created and assigned by current user
                                : "Task From"}{" "}
                              {/* Current user is the assignee but not the creator */}
                              {task.CREATED_USER.toUpperCase() ===
                              userData.userName.toUpperCase() ? (
                                <IterationCwIcon className="h-4 w-4 text-indigo-500" />
                              ) : (
                                <ArrowDownLeft className="h-4 w-4 text-teal-500" />
                              )}
                            </span>
                            <h2 className="text-md font-semibold leading-tight truncate">
                              {capitalizeFirstLetter(task.CREATED_USER)}
                            </h2>
                          </>
                        ) : userData.userName.toUpperCase() ===
                          task.CREATED_USER.toUpperCase() ? (
                          <>
                            {/* When current user is the creator but not the assignee, show the assigned user */}
                            <span className="text-xs font-medium text-gray-500 leading-none flex items-center gap-1">
                              Assigned to
                              <ArrowUpRight className="h-4 w-4 text-orange-500" />
                            </span>
                            <h2 className="text-md font-mono uppercase leading-tight truncate">
                              {capitalizeFirstLetter(task.ASSIGNED_USER)}
                            </h2>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {getButtons(task)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          {/* Animated Spinner */}
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-blue-100"></div>
            <div className="absolute top-0 left-0 w-14 h-14 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
          </div>

          {/* Loading Text */}
          <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading tasks...
          </p>

          {/* Sub Text */}
          <p className="text-xs text-slate-400 mt-1">
            Please wait while we fetch your data
          </p>
        </div>
      )}

      <ConfirmationTaskModal
        isOpen={isConfirmationModalOpen}
        onAction={handleAction}
        onClose={handleCloseModal}
      />

      <UpdateTaskModal
        isOpen={isUpdateModalOpen}
        onAction={handleAction}
        onClose={handleCloseModal}
      />

      <TransferTaskModal
        isOpen={isTransferModalOpen}
        onTransfer={handleTransfer}
        onClose={handleCloseModal}
      />
    </div>
  );
};

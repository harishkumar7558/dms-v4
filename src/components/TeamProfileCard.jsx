// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Progress } from "@/components/ui/progress";
// import {
//   User,
//   CheckCircle2,
//   Clock,
//   Briefcase,
//   TrendingUp,
//   Zap,
//   Star,
//   CircleArrowUp,
// } from "lucide-react";
// import { Link } from "react-router-dom";
// import { toTitleCase } from "../utils/stringUtils";
// import { cn } from "@/lib/utils";
// import { Card, CardContent } from "@/components/ui/card";
// import { motion } from "framer-motion";

// function TeamProfileCard({ user, index = 0 }) {
//   console.log("user", user);

//   const displayName = user.user_name ? toTitleCase(user.user_name) : "Unknown";
//   const displayDesignation = user.designation
//     ? toTitleCase(user.designation)
//     : "";
//   const pendingTasks =
//     user?.overall_total_tasks - user?.overall_completed_tasks;

//   const overallProgress = user?.overall_total_tasks
//     ? Math.round(
//         (user?.overall_completed_tasks / user?.overall_total_tasks) * 100,
//       )
//     : 0;

//   const monthProgress = user.month_total_tasks
//     ? Math.round((user.month_completed_tasks / user.month_total_tasks) * 100)
//     : 0;

//   const performance_rating = monthProgress;

//   console.log("monthProgress", monthProgress);

//   const getPerformanceBadge = () => {
//     if (monthProgress >= 90)
//       return {
//         text: "Top",
//         color: "bg-gradient-to-r from-amber-500 to-orange-500",
//       };
//     if (monthProgress >= 75)
//       return {
//         text: "High",
//         color: "bg-gradient-to-r from-emerald-500 to-teal-500",
//       };
//     if (monthProgress >= 50)
//       return {
//         text: "Good",
//         color: "bg-gradient-to-r from-blue-500 to-cyan-500",
//       };
//     return {
//       text: "Avg",
//       color: "bg-gradient-to-r from-slate-500 to-slate-600",
//     };
//   };

//   const performanceBadge = getPerformanceBadge();

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.2, delay: index * 0.03 }}
//       whileHover={{ y: -3 }}
//       className="h-full"
//     >
//       <Link
//         to="/document-list"
//         state={{ userName: displayName }}
//         className="block h-full transition-all duration-300 hover:scale-[1.02] focus:outline-none focus:ring-1 focus:ring-primary/30 focus:ring-offset-1 rounded-xl"
//       >
//         <Card className="overflow-hidden border border-border/40 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 shadow-sm hover:shadow-md transition-all duration-300 group relative h-full px-1 py-4">
//           {/* Premium corner accent - smaller */}
//           {/* <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-primary/3 to-transparent rounded-bl-full" /> */}

//           {/* Performance badge - compact */}
//           {monthProgress >= 0 && (
//             <div className="absolute top-2 -right-1 z-10">
//               <div className="relative">
//                 <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full blur opacity-20 group-hover:opacity-30 transition-opacity" />
//                 <div className="relative bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow">
//                   <Star className="h-2 w-2" />
//                   {performanceBadge.text}
//                 </div>
//               </div>
//             </div>
//           )}

//           <CardContent className="px-3 py-0 flex flex-col h-full relative z-1">
//             {/* Header - compact */}
//             <div className="flex items-start justify-start gap-2 mb-3">
//               <div className="flex items-center  gap-2 min-w-0">
//                 <div className="relative flex items-center justify-center">
//                   <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-500 rounded-full blur opacity-10 group-hover:opacity-15 transition-opacity" />
//                   <Avatar className="h-15 w-15  border-2 border-white dark:border-gray-900 shadow-sm ring-1 ring-primary/15 group-hover:ring-primary/25 transition-all">
//                     <AvatarImage
//                       src={user.image}
//                       alt={displayName}
//                       className="object-cover"
//                     />
//                     <AvatarFallback className="bg-gradient-to-br from-primary/15 to-primary/5 text-primary text-xs font-semibold">
//                       {displayName
//                         .split(" ")
//                         .map((n) => n[0])
//                         .join("")
//                         .slice(0, 2)
//                         .toUpperCase() || <User className="h-4 w-4" />}
//                     </AvatarFallback>
//                   </Avatar>

//                   {/* Online status indicator - tiny */}
//                   <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white dark:border-gray-900 bg-emerald-500" />
//                 </div>

//                 <div className="min-w-0 space-y-0.5">
//                   <div className="flex items-center gap-1">
//                     <h3
//                       className="font-semibold text-lg text-gray-900 dark:text-white truncate max-w-[100px] group-hover:text-primary transition-colors"
//                       title={displayName}
//                     >
//                       {displayName}
//                     </h3>
//                     {performance_rating >= 75 && (
//                       <div className="flex items-center gap-0.5 bg-gradient-to-r from-amber-500/5 to-amber-500/0 px-1.5 py-0.5 rounded-full flex-shrink-0">
//                         <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
//                         <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
//                           {performance_rating.toFixed(1)}
//                         </span>
//                       </div>
//                     )}
//                   </div>

//                   {displayDesignation && (
//                     <div className="flex items-center gap-1.5">
//                       <Briefcase className="h-3 w-3 text-gray-500 dark:text-gray-400 flex-shrink-0" />
//                       <span
//                         className="truncate max-w-[90px] text-sm text-gray-600 dark:text-gray-300 font-medium"
//                         title={displayDesignation}
//                       >
//                         {displayDesignation}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Monthly progress - compact */}
//               {/* <div className="relative flex-shrink-0">
//                 <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
//                   <circle
//                     cx="18"
//                     cy="18"
//                     r="15"
//                     fill="none"
//                     className="stroke-gray-200 dark:stroke-gray-800 stroke-[2]"
//                   />
//                   <circle
//                     cx="18"
//                     cy="18"
//                     r="15"
//                     fill="none"
//                     strokeWidth="3"
//                     strokeLinecap="round"
//                     className={cn(
//                       "transition-all duration-500 ease-out",
//                       monthProgress >= 85
//                         ? "stroke-emerald-500"
//                         : monthProgress >= 70
//                           ? "stroke-blue-500"
//                           : monthProgress >= 50
//                             ? "stroke-amber-500"
//                             : "stroke-rose-500",
//                     )}
//                     strokeDasharray={`${monthProgress}, 100`}
//                   />
//                 </svg>
//                 <div className="absolute inset-0 flex flex-col items-center justify-center">
//                   <span className="text-[10px] font-bold bg-gradient-to-r from-gray-700 to-gray-900 dark:from-gray-300 dark:to-white bg-clip-text text-transparent">
//                     {monthProgress}%
//                   </span>
//                   <span className="text-[7px] text-gray-500 dark:text-gray-400">
//                     Month
//                   </span>
//                 </div>
//               </div> */}
//             </div>

//             {/* Stats - compact grid */}
//             <div className="grid grid-cols-3 gap-1.5 mb-3">
//               <div className="relative group/card">
//                 <div className="space-y-0.5 rounded-lg bg-gray-50/30 dark:bg-gray-900/30 p-1.5 border border-gray-100 dark:border-gray-800">
//                   {/* <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400  tracking-wide flex  gap-1">
//                     <CircleArrowUp className="h-3 w-3 text-primary  opacity-70" />
//                     Total
//                   </div> */}
//                   <div className="flex items-center gap-1 text-[10px] font-medium text-gray-500 dark:text-gray-400  tracking-wide">
//                     <CircleArrowUp className="h-2.5 w-2.5" />
//                     <span>Total</span>
//                   </div>
//                   <div className="flex items-baseline gap-0.5">
//                     <p className="text-sm font-bold text-gray-900 dark:text-white">
//                       {overall_total_tasks}
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className="relative group/card">
//                 <div className="space-y-0.5 rounded-lg bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 p-1.5 border border-emerald-200/30 dark:border-emerald-800/20">
//                   <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
//                     <CheckCircle2 className="h-2.5 w-2.5" />
//                     <span>Done</span>
//                   </div>
//                   <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
//                     {overall_completed_tasks}
//                   </p>
//                 </div>
//               </div>

//               <div className="relative group/card">
//                 <div className="space-y-0.5 rounded-lg bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20 p-1.5 border border-amber-200/30 dark:border-amber-800/20">
//                   <div className="flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400">
//                     <Clock className="h-2.5 w-2.5" />
//                     <span>Pending</span>
//                   </div>
//                   <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
//                     {pendingTasks}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Overall Progress - compact */}
//             <div className="space-y-1.5 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-1.5">
//                   <Zap className="h-3 w-3 text-primary opacity-80" />
//                   <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
//                     Overall Progress
//                   </span>
//                 </div>
//                 <div className="flex items-center gap-1">
//                   <span
//                     className={cn(
//                       "text-xs font-bold",
//                       overallProgress >= 85
//                         ? "text-emerald-600 dark:text-emerald-400"
//                         : overallProgress >= 70
//                           ? "text-blue-600 dark:text-blue-400"
//                           : overallProgress >= 50
//                             ? "text-amber-600 dark:text-amber-400"
//                             : "text-rose-600 dark:text-rose-400",
//                     )}
//                   >
//                     {overallProgress}%
//                   </span>
//                   {/* <div className="h-5 w-5 rounded-full bg-gradient-to-r from-primary/5 to-primary/0 flex items-center justify-center border border-primary/10">
//                     <span className="text-[10px] font-bold text-primary">
//                       {overallProgress}
//                     </span>
//                   </div> */}
//                 </div>
//               </div>

//               <div className="relative">
//                 <Progress
//                   value={overallProgress}
//                   className="h-1.5 "
//                   indicatorClassName={cn(
//                     "transition-all duration-500 ease-out",
//                     overallProgress >= 85
//                       ? "bg-gradient-to-r from-emerald-500 to-teal-400"
//                       : overallProgress >= 70
//                         ? "bg-gradient-to-r from-blue-500 to-cyan-400"
//                         : overallProgress >= 50
//                           ? "bg-gradient-to-r from-amber-500 to-orange-400"
//                           : "bg-gradient-to-r from-rose-500 to-pink-400",
//                   )}
//                 />
//               </div>

//               {/* Compact progress labels */}
//               {/* <div className="flex justify-between text-[9px] font-medium text-gray-400 dark:text-gray-500">
//                 <span>0</span>
//                 <span>25</span>
//                 <span>50</span>
//                 <span>75</span>
//                 <span>100</span>
//               </div> */}
//             </div>

//             {/* Efficiency indicator - tiny */}
//             {/* {overallProgress >= 0 && (
//               <div className="mt-2 pt-1.5 border-t border-gray-100 dark:border-gray-800">
//                 <div className="flex items-center justify-between">
//                   <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
//                     Efficiency
//                   </span>
//                   <span
//                     className={cn(
//                       "text-[10px] font-bold px-1.5 py-0.5 rounded",
//                       overallProgress >= 85
//                         ? "bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border border-emerald-200/30 dark:border-emerald-800/30"
//                         : overallProgress >= 70
//                           ? "bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-200/30 dark:border-blue-800/30"
//                           : overallProgress >= 50
//                             ? "bg-amber-500/5 text-amber-600 dark:text-amber-400 border border-amber-200/30 dark:border-amber-800/30"
//                             : overallProgress === 0
//                               ? "bg-gray-500/5 text-gray-600 dark:text-gray-400 border border-gray-200/30 dark:border-gray-800/30"
//                               : "bg-rose-500/5 text-rose-600 dark:text-rose-400 border border-rose-200/30 dark:border-rose-800/30",
//                     )}
//                   >
//                     {overallProgress >= 85
//                       ? "Exc"
//                       : overallProgress >= 70
//                         ? "Good"
//                         : overallProgress >= 50
//                           ? "Avg"
//                           : "Low"}
//                   </span>
//                 </div>
//               </div>
//             )} */}
//           </CardContent>
//         </Card>
//       </Link>
//     </motion.div>
//   );
// }

// export default TeamProfileCard;

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import {
  User,
  CheckCircle2,
  Clock,
  Briefcase,
  Zap,
  Star,
  CircleArrowUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toTitleCase } from "../utils/stringUtils";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

function TeamProfileCard({ user, index = 0 }) {
  console.log("user", user);

  const displayName = user.user_name ? toTitleCase(user.user_name) : "Unknown";
  const displayDesignation = user.designation
    ? toTitleCase(user.designation)
    : "";
  const pendingTasks =
    user?.overall_total_tasks - user?.overall_completed_tasks;

  const overallProgress = user?.overall_total_tasks
    ? Math.round(
        (user?.overall_completed_tasks / user?.overall_total_tasks) * 100,
      )
    : 0;

  const monthProgress = user.overall_total_tasks
    ? Math.round(
        (user.overall_completed_tasks / user.overall_total_tasks) * 100,
      )
    : 0;

  const performance_rating = monthProgress;

  console.log("monthProgress", monthProgress);

  // const getPerformanceBadge = () => {
  //   if (monthProgress >= 90)
  //     return {
  //       text: "Top",
  //       color: "bg-gradient-to-r from-amber-500 to-orange-500",
  //     };
  //   if (monthProgress >= 75)
  //     return {
  //       text: "High",
  //       color: "bg-gradient-to-r from-emerald-500 to-teal-500",
  //     };
  //   if (monthProgress >= 50)
  //     return {
  //       text: "Good",
  //       color: "bg-gradient-to-r from-blue-500 to-cyan-500",
  //     };

  //   if (monthProgress >= 0)
  //     return {
  //       text: "Avg",
  //       color: "bg-gradient-to-r from-blue-500 to-cyan-500",
  //     };

  //   return {
  //     text: "Not Started",
  //     color: "bg-gradient-to-r from-slate-500 to-slate-600",
  //   };
  // };
  // const getPerformanceBadge = () => {
  //   if (monthProgress >= 90)
  //     return {
  //       text: "Top",
  //       color: "bg-gradient-to-r from-yellow-400 to-orange-500",
  //     };
  //   if (monthProgress >= 75)
  //     return {
  //       text: "High",
  //       color: "bg-gradient-to-r from-green-500 to-emerald-600",
  //     };
  //   if (monthProgress >= 50)
  //     return {
  //       text: "Good",
  //       color: "bg-gradient-to-r from-blue-500 to-indigo-600",
  //     };
  //   if (monthProgress >= 0)
  //     return {
  //       text: "Avg",
  //       color: "bg-gradient-to-r from-gray-400 to-gray-500",
  //     };
  //   return {
  //     text: "Not Started",
  //     color: "bg-gradient-to-r from-slate-400 to-slate-500",
  //   };
  // };

  // const getPerformanceBadge = () => {
  //   if (monthProgress >= 90)
  //     return {
  //       text: "Top",
  //       color: "bg-gradient-to-r from-amber-200 to-orange-400",
  //     };
  //   if (monthProgress >= 75)
  //     return {
  //       text: "High",
  //       color: "bg-gradient-to-r from-emerald-200 to-teal-400",
  //     };
  //   if (monthProgress >= 50)
  //     return {
  //       text: "Good",
  //       color: "bg-gradient-to-r from-blue-200 to-cyan-400",
  //     };
  //   if (monthProgress >= 0)
  //     return {
  //       text: "Avg",
  //       color: "bg-gradient-to-r from-slate-200 to-slate-300",
  //     };
  //   return {
  //     text: "Not Started",
  //     color: "bg-gradient-to-r from-slate-100 to-slate-200",
  //   };
  // };
  const getPerformanceBadge = () => {
    if (monthProgress >= 90)
      return {
        text: "Top",
        color: "bg-gradient-to-r from-yellow-400 to-orange-500",
      };
    if (monthProgress >= 75)
      return {
        text: "High",
        color: "bg-gradient-to-r from-green-500 to-emerald-600",
      };
    if (monthProgress >= 50)
      return {
        text: "Good",
        color: "bg-gradient-to-r from-blue-500 to-indigo-600",
      };
    if (monthProgress >= 0)
      return {
        text: "Avg",
        color: "bg-gradient-to-r from-gray-400 to-gray-500",
      };
    return {
      text: "Not Started",
      color: "bg-gradient-to-r from-slate-400 to-slate-500",
    };
  };

  const performanceBadge = getPerformanceBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      whileHover={{ y: -3 }}
      className="h-full"
    >
      <Link
        to="/document-list"
        state={{ userName: displayName }}
        className="block h-full transition-all duration-300 hover:scale-[1.02] focus:outline-none focus:ring-1 focus:ring-primary/30 focus:ring-offset-1 rounded-xl"
      >
        <Card className="overflow-hidden border border-border/40 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 shadow-sm hover:shadow-md transition-all duration-300 group relative h-full px-1 py-4">
          {/* Premium corner accent - smaller */}
          <div className="absolute -top-3 -right-3 w-16 h-16 bg-gradient-to-br from-primary/3 to-transparent rounded-bl-full" />

          {/* Performance badge - compact */}
          {/* {monthProgress >= 0 && (
            <div className="absolute top-2 -right-1 z-10">
              <div className="relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full blur opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow">
                  <Star className="h-2 w-2" />
                  {performanceBadge.text}
                </div>
              </div>
            </div>
          )} */}
          {monthProgress >= 0 && (
            <div className="absolute -top-0 -right-1 z-10">
              <div className="relative">
                <div
                  className={`absolute -inset-0.5 ${performanceBadge.color} rounded-full blur opacity-10 animate-pulse`}
                />
                <div
                  className={`relative ${performanceBadge.color} text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-lg backdrop-blur-sm`}
                >
                  <Star className="h-2 w-2" />
                  {performanceBadge.text}
                </div>
              </div>
            </div>
          )}

          <CardContent className="px-3 py-0 flex flex-col h-full relative z-1">
            {/* Header - compact */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-500 rounded-full blur opacity-10 group-hover:opacity-15 transition-opacity" />

                    <Avatar className="h-15 w-15 border-2 border-white dark:border-gray-900 shadow-sm ring-1 ring-primary/15 group-hover:ring-primary/25 transition-all">
                      <AvatarImage
                        src={user.image}
                        alt={displayName}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-gradient-to-br from-primary/15 to-primary/5 text-primary text-xs font-semibold">
                        {displayName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase() || <User className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>

                    {/* Online status indicator - tiny */}
                    <div className="absolute bottom-0 right-2 h-2.5 w-2.5 rounded-full border border-white dark:border-gray-900 bg-emerald-500" />
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1">
                      <h3
                        className="font-semibold text-sm text-gray-900 dark:text-white truncate max-w-[100px] group-hover:text-primary transition-colors"
                        title={displayName}
                      >
                        {displayName}
                      </h3>
                      {/* {performance_rating >= 75 && (
                        <div className="flex items-center gap-0.5 bg-gradient-to-r from-amber-500/5 to-amber-500/0 px-1.5 py-0.5 rounded-full flex-shrink-0">
                          <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                            {performance_rating.toFixed(1)}
                          </span>
                        </div>
                      )} */}
                    </div>

                    {displayDesignation && (
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="h-3 w-3 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                        <span
                          className="truncate max-w-[90px] text-xs text-gray-600 dark:text-gray-300 font-medium"
                          title={displayDesignation}
                        >
                          {displayDesignation}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Monthly progress - compact */}
              <div className="relative flex items-end justify-end">
                <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    className="stroke-gray-200 dark:stroke-gray-800 stroke-[2]"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className={cn(
                      "transition-all duration-500 ease-out",
                      monthProgress >= 85
                        ? "stroke-emerald-500"
                        : monthProgress >= 70
                          ? "stroke-blue-500"
                          : monthProgress >= 50
                            ? "stroke-amber-500"
                            : "stroke-rose-500",
                    )}
                    strokeDasharray={`${monthProgress}, 100`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] font-bold bg-gradient-to-r from-gray-700 to-gray-900 dark:from-gray-300 dark:to-white bg-clip-text text-transparent">
                    {monthProgress}%
                  </span>
                  <span className="text-[7px] text-gray-500 dark:text-gray-400">
                    Month
                  </span>
                </div>
              </div>
            </div>
            {/* <p>{user.overall_completed_tasks}</p> */}
            {/* Stats - compact grid */}
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              <div className="relative group/card">
                <div className="space-y-0.5 rounded-lg bg-gray-50/30 dark:bg-gray-900/30 p-1.5 border border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-1 text-[10px] font-medium text-gray-500 dark:text-gray-400 tracking-wide">
                    <CircleArrowUp className="h-2.5 w-2.5" />
                    <span>Total</span>
                  </div>
                  <div className="flex items-baseline gap-0.5">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {user.overall_total_tasks}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative group/card">
                <div className="space-y-0.5 rounded-lg bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 p-1.5 border border-emerald-200/30 dark:border-emerald-800/20">
                  <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    <span>Done</span>
                  </div>
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {user.overall_completed_tasks}
                  </p>
                </div>
              </div>

              <div className="relative group/card">
                <div className="space-y-0.5 rounded-lg bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20 p-1.5 border border-amber-200/30 dark:border-amber-800/20">
                  <div className="flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                    <Clock className="h-2.5 w-2.5" />
                    <span>Pending</span>
                  </div>
                  <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                    {pendingTasks}
                  </p>
                </div>
              </div>
            </div>

            {/* Overall Progress - compact */}
            <div className="space-y-1.5 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Zap className="h-3 w-3 text-primary opacity-80" />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    Overall Progress
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={cn(
                      "text-xs font-bold",
                      overallProgress >= 85
                        ? "text-emerald-600 dark:text-emerald-400"
                        : overallProgress >= 70
                          ? "text-blue-600 dark:text-blue-400"
                          : overallProgress >= 50
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-rose-600 dark:text-rose-400",
                    )}
                  >
                    {overallProgress}%
                  </span>
                </div>
              </div>

              <div className="relative">
                <Progress
                  value={overallProgress}
                  className="h-1.5"
                  indicatorClassName={cn(
                    "transition-all duration-500 ease-out",
                    overallProgress >= 85
                      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                      : overallProgress >= 70
                        ? "bg-gradient-to-r from-blue-500 to-cyan-400"
                        : overallProgress >= 50
                          ? "bg-gradient-to-r from-amber-500 to-orange-400"
                          : "bg-gradient-to-r from-rose-500 to-pink-400",
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

export default TeamProfileCard;

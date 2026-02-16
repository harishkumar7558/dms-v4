// // import { cn } from "@/lib/utils";
// // import { useMediaQuery } from "@uidotdev/usehooks";
// // import { useEffect, useRef, useState } from "react";
// // import { Link, Outlet } from "react-router-dom";
// // import { useClickOutside } from "../hooks/useClickOutside";
// // import { Bot, CloudUpload } from "lucide-react";
// // import { DefaultHeader, Sidebar } from "@/components";

// // export const DefaultLayout = () => {
// //   const isDesktopDevice = useMediaQuery("(min-width: 768px)");
// //   const [collapsed, setCollapsed] = useState(!isDesktopDevice);

// //   const sidebarRef = useRef(null);

// //   useEffect(() => {
// //     setCollapsed(!isDesktopDevice);
// //   }, [isDesktopDevice]);

// //   useClickOutside([sidebarRef], () => {
// //     if (!isDesktopDevice && !collapsed) setCollapsed(true);
// //   });

// //   return (
// //     <div className="min-h-screen bg-slate-100 text-2xl transition-colors dark:bg-slate-950">
// //       <div
// //         className={cn(
// //           "pointer-events-none fixed inset-0 bg-black opacity-0 transition-opacity",
// //           !collapsed && "max-md:pointer-events-auto max-md:opacity-30"
// //         )}
// //       />
// //       <Sidebar ref={sidebarRef} collapsed={collapsed} />
// //       <div
// //         className={cn(
// //           "transition-[margin] duration-300",
// //           collapsed ? "md:ml-[50px]" : "md:ml-[180px]"
// //         )}
// //       >
// //         <DefaultHeader collapsed={collapsed} setCollapsed={setCollapsed} />
// //         <main className="h-[calc(100vh-52px)] overflow-y-auto overflow-x-hidden p-2">
// //           <Outlet />

// //           <div className="fixed bottom-8 right-8">
// //             <Link
// //               to="/upload-document"
// //               className="group flex items-center rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 p-4 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-indigo-600 hover:to-blue-700 hover:shadow-xl"
// //               aria-label="Upload Document"
// //             >
// //               <CloudUpload
// //                 size={24}
// //                 className="shrink-0 transform transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110"
// //               />

// //               {/* Expanding label */}
// //               <span className="ml-0 font-semibold max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[200px] group-hover:opacity-100 text-sm">
// //                 Upload document
// //               </span>
// //             </Link>
// //           </div>
// //         </main>
// //         {/* <Footer /> */}
// //       </div>
// //     </div>
// //   );
// // };

// import { cn } from "@/lib/utils";
// import { useMediaQuery } from "@uidotdev/usehooks";
// import { useEffect, useRef, useState } from "react";
// import { Link, Outlet, useNavigate } from "react-router-dom";
// import { useClickOutside } from "../hooks/useClickOutside";
// import { Bot, CloudUpload, MessageSquare } from "lucide-react";
// import { DefaultHeader, Sidebar } from "@/components";

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// export const DefaultLayout = () => {
//   const isDesktopDevice = useMediaQuery("(min-width: 768px)");
//   const [collapsed, setCollapsed] = useState(!isDesktopDevice);
//   const sidebarRef = useRef(null);
//   const navigate = useNavigate();

//   useEffect(() => {
//     setCollapsed(!isDesktopDevice);
//   }, [isDesktopDevice]);

//   useClickOutside([sidebarRef], () => {
//     if (!isDesktopDevice && !collapsed) setCollapsed(true);
//   });

//   return (
//     <div className="min-h-screen bg-slate-100 text-2xl transition-colors dark:bg-slate-950">
//       <div
//         className={cn(
//           "pointer-events-none fixed inset-0 bg-black opacity-0 transition-opacity",
//           !collapsed && "max-md:pointer-events-auto max-md:opacity-30",
//         )}
//       />

//       <Sidebar ref={sidebarRef} collapsed={collapsed} />

//       <div
//         className={cn(
//           "transition-[margin] duration-300",
//           collapsed ? "md:ml-[50px]" : "md:ml-[180px]",
//         )}
//       >
//         <DefaultHeader collapsed={collapsed} setCollapsed={setCollapsed} />

//         <main className="h-[calc(100vh-52px)] overflow-y-auto overflow-x-hidden p-2">
//           <Outlet />

//           {/* Floating Action Dropdown */}
//           <div className="fixed bottom-8 right-8 z-50">
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <button
//                   className="group flex items-center rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 p-4 text-white shadow-lg transition-all duration-300 hover:from-indigo-600 hover:to-blue-700 hover:shadow-xl"
//                   aria-label="Quick Actions"
//                 >
//                   <CloudUpload
//                     size={24}
//                     className="shrink-0 transform transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110"
//                   />

//                   <span className="ml-0 max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[200px] group-hover:opacity-100">
//                     Upload document
//                   </span>
//                 </button>
//               </DropdownMenuTrigger>

//               <DropdownMenuContent
//                 align="end"
//                 side="top"
//                 className="w-48 rounded-xl p-2 shadow-xl"
//               >
//                 <DropdownMenuItem
//                   onClick={() => navigate("/chat")}
//                   className="flex items-center gap-2 rounded-md px-3 py-2 cursor-pointer"
//                 >
//                   <MessageSquare size={16} />
//                   Start Chat
//                 </DropdownMenuItem>

//                 <DropdownMenuItem
//                   onClick={() => navigate("/upload-document")}
//                   className="flex items-center gap-2 rounded-md px-3 py-2 cursor-pointer"
//                 >
//                   <CloudUpload size={16} />
//                   Upload Document
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// };

import { cn } from "@/lib/utils";
import { useMediaQuery } from "@uidotdev/usehooks";
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useClickOutside } from "../hooks/useClickOutside";
import { CloudUpload, MessageSquare, Sparkles } from "lucide-react";
import { DefaultHeader, Sidebar } from "@/components";
import OverAllChatBotUI from "@/components/OverAllChatBotUI";
import { Button } from "@/components/ui";
import { useTour } from "@reactour/tour";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const DefaultLayout = () => {
  const isDesktopDevice = useMediaQuery("(min-width: 768px)");
  const [collapsed, setCollapsed] = useState(!isDesktopDevice);
  const sidebarRef = useRef(null);

  const [openChat, setOpenChat] = useState(false);

  useEffect(() => {
    setCollapsed(!isDesktopDevice);
  }, [isDesktopDevice]);

  useClickOutside([sidebarRef], () => {
    if (!isDesktopDevice && !collapsed) setCollapsed(true);
  });

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
      <Sidebar ref={sidebarRef} collapsed={collapsed} />

      <div
        className={cn(
          "transition-[margin] duration-300",
          collapsed ? "md:ml-[50px]" : "md:ml-[180px]",
        )}
      >
        <DefaultHeader collapsed={collapsed} setCollapsed={setCollapsed} />

        <main className="h-[calc(100vh-52px)] overflow-y-auto p-2">
          <Outlet />

          {/* Upload Dropdown */}
          <div className="fixed bottom-20 right-5 z-[9999]">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                {/* Main Floating Button */}
                <button
                  className="group relative flex h-12 w-12 items-center justify-center rounded-full 
        bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-600 
        text-white shadow-2xl transition-all duration-300 
        hover:scale-110 hover:shadow-purple-500/40"
                >
                  {/* Glow Layers */}
                  <span className="absolute inset-0 rounded-full bg-purple-500/40 blur-xl animate-pulse"></span>
                  <span className="absolute inset-0 rounded-full bg-indigo-400/30 blur-2xl animate-ping"></span>

                  <Sparkles className="relative z-10 h-5 w-5 animate-pulse" />

                  {/* Notification Dot */}
                  <span
                    className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center 
          rounded-full bg-red-500 text-xs font-bold text-white shadow-md animate-pulse"
                  >
                    2
                  </span>
                </button>
              </DropdownMenuTrigger>

              {/* Dropdown */}
              <DropdownMenuContent
                side="left"
                align="end"
                className="mt-2  flex rounded-2xl bg-transparent border border-transparent p-0 shadow-none animate-in fade-in zoom-in-95"
              >
                {/* AI Chat */}
                <DropdownMenuItem
                  onClick={() => setOpenChat(true)}
                  className="focus:bg-transparent"
                >
                  <button
                    className="group flex w-full items-center gap-3 rounded-full 
          bg-gradient-to-r from-purple-500 to-indigo-600 
          px-4 py-3 text-white shadow-lg 
          transition-all duration-300 hover:scale-105 animate-pulse"
                  >
                    <Sparkles className="h-5 w-5 transition-transform group-hover:rotate-12 group-hover:scale-110 text-white dark:text-black" />
                    <span className="text-sm font-semibold text-white dark:text-black">
                      Chatbot
                    </span>
                  </button>
                </DropdownMenuItem>

                {/* Upload Document */}
                <DropdownMenuItem asChild className="focus:bg-transparent">
                  <Link to="/upload-document">
                    <button
                      className="group flex w-full items-center gap-3 rounded-full 
            bg-gradient-to-r from-indigo-500 to-blue-600 
            px-4 py-3 text-white shadow-lg 
            transition-all duration-300 hover:scale-105 animate-pulse"
                    >
                      <CloudUpload className="h-5 w-5 transition-transform group-hover:rotate-12 group-hover:scale-110 text-white dark:text-black" />
                      <span className="text-sm font-semibold text-white dark:text-black">
                        Upload Document
                      </span>
                    </button>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Chat UI */}
          <OverAllChatBotUI
            isOpen={openChat}
            onClose={() => setOpenChat(false)}
          />
        </main>
      </div>
    </div>
  );
};

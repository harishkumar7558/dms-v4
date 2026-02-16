// // // import { defineConfig } from "vite";
// // // import react from "@vitejs/plugin-react";
// // // import path from "path";
// // // import tailwindcss from "@tailwindcss/vite";

// // // // https://vite.dev/config/
// // // export default defineConfig({
// // //   plugins: [react(), tailwindcss()],
// // //   server: {
// // //     proxy: {
// // //       "/public": {
// // //         target: "https://apps.istreams-erp.com:4439/iStreamsSmartPublic.asmx",
// // //         changeOrigin: true,
// // //         secure: false,
// // //         rewrite: (path) => path.replace(/^\/public/, ""),
// // //       },
// // //     },
// // //   },
// // //   resolve: {
// // //     alias: {
// // //       "@": path.resolve(__dirname, "./src"),
// // //     },
// // //   },
// // // });
// // import { defineConfig } from "vite";
// // import react from "@vitejs/plugin-react";
// // import path from "path";
// // import tailwindcss from "@tailwindcss/vite";

// // // https://vite.dev/config/
// // export default defineConfig({
// //   plugins: [react(), tailwindcss()],
// //   server: {
// //     proxy: {
// //       // Your existing proxy
// //       "/public": {
// //         target: "https://apps.istreams-erp.com:4439/iStreamsSmartPublic.asmx",
// //         changeOrigin: true,
// //         secure: false,
// //         rewrite: (path) => path.replace(/^\/public/, ""),
// //       },
// //       // Add new proxy for ngrok API
// //       "/api/s3": {
// //         target: "https://oversweetly-pneumographic-yang.ngrok-free.dev",
// //         changeOrigin: true,
// //         secure: false,
// //         rewrite: (path) => path.replace(/^\/api\/s3/, "/api/s3"),
// //         configure: (proxy, _options) => {
// //           proxy.on('proxyReq', (proxyReq, req, _res) => {
// //             // Forward custom headers from frontend to backend
// //             if (req.headers['x_user_id']) {
// //               proxyReq.setHeader('X_User_ID', req.headers['x_user_id']);
// //             }
// //           });
// //         }
// //       },
// //       // Alternative: Proxy all /api requests
// //       "/api": {
// //         target: "https://oversweetly-pneumographic-yang.ngrok-free.dev",
// //         changeOrigin: true,
// //         secure: false,
// //         // rewrite: (path) => path.replace(/^\/api/, '/api'), // Keep as-is
// //         configure: (proxy, _options) => {
// //           proxy.on('proxyReq', (proxyReq, req, _res) => {
// //             // Log proxy requests
// //             console.log('Proxying:', req.method, req.url);
            
// //             // Forward headers
// //             const headersToForward = ['x_user_id', 'x-user-id', 'x_userid'];
// //             headersToForward.forEach(header => {
// //               if (req.headers[header]) {
// //                 proxyReq.setHeader('X_User_ID', req.headers[header]);
// //               }
// //             });
// //           });
// //         }
// //       }
// //     },
// //   },
// //   resolve: {
// //     alias: {
// //       "@": path.resolve(__dirname, "./src"),
// //     },
// //   },
// // });

// // vite.config.js (or .ts)
// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import path from "path";
// import tailwindcss from "@tailwindcss/vite";

// export default defineConfig({
//   plugins: [react(), tailwindcss()],

//   server: {
//     proxy: {
//       // Keep your old public proxy if needed
//       "/public": {
//         target: "https://apps.istreams-erp.com:4439/iStreamsSmartPublic.asmx",
//         changeOrigin: true,
//         secure: false,
//         rewrite: (p) => p.replace(/^\/public/, ""),
//       },

//       // Single clean proxy for all /api calls → ngrok
//       "/api": {
//         target: "https://oversweetly-pneumographic-yang.ngrok-free.dev",
//         changeOrigin: true,
//         secure: false,

//         // No rewrite needed → keeps /api/s3/upload as /api/s3/upload
//         // rewrite: (path) => path,   // ← this is the default behavior

//         configure: (proxy, _options) => {
//           proxy.on("proxyReq", (proxyReq, req, _res) => {
//             console.log(`Proxying ${req.method} ${req.url}`);

//             // Find the user ID header — try multiple common casings
//             const userId =
//               req.headers["x_user_id"] ||
//               req.headers["x-user-id"] ||
//               req.headers["x_userid"] ||
//               req.headers["X_User_ID"] ||
//               req.headers["X-User-Id"];

//             if (userId) {
//               // Set exactly the header name your backend expects
//               proxyReq.setHeader("X_User_ID", userId);
//               console.log(`Forwarded X_User_ID: ${userId}`);
//             } else {
//               console.log("Warning: No user ID header found in request");
//             }
//           });

//           // Optional: log proxy errors
//           proxy.on("error", (err, req, res) => {
//             console.error("Proxy error:", err);
//           });
//         },
//       },
//     },
//   },

//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//   },
// });

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    proxy: {
      // OLD SOAP / PUBLIC API (already working one)
      "/public": {
        target: "https://apps.istreams-erp.com:4439/iStreamsSmartPublic.asmx",
        changeOrigin: true,
        secure: false,
        rewrite: (p) => p.replace(/^\/public/, ""),
      },

      // 🔥 MAIN API PROXY (ngrok / backend)
      "/api": {
        target: "https://oversweetly-pneumographic-yang.ngrok-free.dev",
        changeOrigin: true,
        secure: false,
      },
    },
  },

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

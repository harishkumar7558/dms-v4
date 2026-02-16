// import { DataTable } from '@/components/common/DataTable';
// import { Button } from '@/components/ui/button';
// import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { Checkbox } from '@/components/ui/checkbox';  
// import type { ColumnDef } from '@tanstack/react-table';
// import type { Category } from '@/types';

// interface CategoryTableProps {
//   categories: Category[];
//   loading: boolean;
//   error: string | null;
//   onEdit: (category: Category) => void;
//   onDelete: (category: Category) => void;
// }

// export function CategoryTable({ categories, loading, error, onEdit, onDelete }: CategoryTableProps) {
//   const columns: ColumnDef<Category>[] = [
//     {
//       id: 'select',
//       header: ({ table }) => (
//         <Checkbox
//           checked={table.getIsAllPageRowsSelected()}
//           onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
//           aria-label="Select all"
//         />
//       ),
//       cell: ({ row }) => (
//         <Checkbox
//           checked={row.getIsSelected()}
//           onCheckedChange={(value) => row.toggleSelected(!!value)}
//           aria-label="Select row"
//         />
//       ),
//       enableSorting: false,
//       enableHiding: false,
//     },
//     {
//       accessorKey: 'CATEGORY_NAME',
//       header: ({ column }) => (
//         <Button
//           variant="ghost"
//           onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
//           className="p-0 font-semibold hover:bg-muted"
//         >
//           Category Name
//           <ArrowUpDown className="ml-2 h-4 w-4" />
//         </Button>
//       ),
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('CATEGORY_NAME') || '-'}
//         >
//           {row.getValue('CATEGORY_NAME') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'DISPLAY_NAME',
//       header: () => <div className="font-semibold">Display Name</div>,
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('DISPLAY_NAME') || '-'}
//         >
//           {row.getValue('DISPLAY_NAME') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'MODULE_NAME',
//       header: () => <div className="font-semibold">Module Name</div>,
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('MODULE_NAME') || '-'}
//         >
//           {row.getValue('MODULE_NAME') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'SEARCH_TAGS',
//       header: ({ column }) => (
//         <Button
//           variant="ghost"
//           onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
//           className="p-0 font-semibold hover:bg-muted"
//         >
//           Search Tags
//           <ArrowUpDown className="ml-2 h-4 w-4" />
//         </Button>
//       ),
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('SEARCH_TAGS') || '-'}
//         >
//           {row.getValue('SEARCH_TAGS') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       id: 'action',
//       header: () => <div className="font-semibold">Action</div>,
//       cell: ({ row }) => {
//         const item = row.original;
//         return (
//           <DropdownMenu>
//             <DropdownMenuTrigger asChild>
//               <Button variant="ghost" className="h-8 w-8 p-0">
//                 <span className="sr-only">Open menu</span>
//                 <MoreHorizontal className="h-4 w-4" />
//               </Button>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent align="end">
//               <DropdownMenuLabel>Actions</DropdownMenuLabel>
//               <DropdownMenuSeparator />
//               <DropdownMenuItem
//                 onClick={() => onEdit(item)}
//                 className="flex items-center gap-2"
//               >
//                 <Pencil className="h-4 w-4" /> Edit
//               </DropdownMenuItem>
//               <DropdownMenuItem
//                 className="flex items-center gap-2 text-destructive"
//                 onClick={() => onDelete(item)}
//               >
//                 <Trash2 className="h-4 w-4" /> Delete
//               </DropdownMenuItem>
//             </DropdownMenuContent>
//           </DropdownMenu>
//         );
//       },
//       enableSorting: false,
//       enableHiding: false,
//     },
//   ];

//   return <DataTable columns={columns} data={categories} loading={loading} error={error} />;
// }

import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { 
  ArrowUpDown, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Eye,
  ChevronRight,
  Tag,
  Folder,
  Hash
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { ColumnDef } from '@tanstack/react-table';
import type { Category } from '@/types';
import { motion } from 'framer-motion';

interface CategoryTableProps {
  categories: Category[];
  loading: boolean;
  error: string | null;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoryTable({ categories, loading, error, onEdit, onDelete }: CategoryTableProps) {
  // const columns: ColumnDef<Category>[] = [
  //   {
  //     id: 'select',
  //     header: ({ table }) => (
  //       <Checkbox
  //         checked={table.getIsAllPageRowsSelected()}
  //         onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //         aria-label="Select all"
  //         className="border-gray-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
  //       />
  //     ),
  //     cell: ({ row }) => (
  //       <Checkbox
  //         checked={row.getIsSelected()}
  //         onCheckedChange={(value) => row.toggleSelected(!!value)}
  //         aria-label="Select row"
  //         className="border-gray-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
  //       />
  //     ),
  //     enableSorting: false,
  //     enableHiding: false,
  //     size: 40,
  //   },
  //   {
  //     accessorKey: 'CATEGORY_NAME',
  //     header: ({ column }) => (
  //       <Button
  //         variant="ghost"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
  //         className="p-0 font-medium text-xs hover:bg-transparent hover:text-primary group"
  //       >
  //         <span className="flex items-center gap-1">
  //           <Tag className="h-3.5 w-3.5 text-gray-500 group-hover:text-primary transition-colors" />
  //           Category Name
  //         </span>
  //         <ArrowUpDown className="ml-1 h-3.5 w-3.5 text-gray-500 group-hover:text-primary transition-colors" />
  //       </Button>
  //     ),
  //     cell: ({ row }) => (
  //       <div className="flex items-center gap-2">
  //         <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
  //         <span className="text-xs font-medium text-gray-900 truncate max-w-[150px]" title={row.getValue('CATEGORY_NAME') || '-'}>
  //           {row.getValue('CATEGORY_NAME') || '-'}
  //         </span>
  //       </div>
  //     ),
  //     enableSorting: true,
  //     enableHiding: true,
  //     size: 180,
  //   },
  //   {
  //     accessorKey: 'DISPLAY_NAME',
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-medium text-gray-700">
  //         <Eye className="h-3.5 w-3.5 text-gray-500" />
  //         Display Name
  //       </div>
  //     ),
  //     cell: ({ row }) => (
  //       <span className="text-xs text-gray-600 truncate max-w-[150px]" title={row.getValue('DISPLAY_NAME') || '-'}>
  //         {row.getValue('DISPLAY_NAME') || '-'}
  //       </span>
  //     ),
  //     enableSorting: true,
  //     enableHiding: true,
  //     size: 160,
  //   },
  //   {
  //     accessorKey: 'MODULE_NAME',
  //     header: () => (
  //       <div className="flex items-center gap-1 text-xs font-medium text-gray-700">
  //         <Folder className="h-3.5 w-3.5 text-gray-500" />
  //         Module
  //       </div>
  //     ),
  //     cell: ({ row }) => {
  //       const moduleName = row.getValue('MODULE_NAME') as string || '-';
  //       return (
  //         <Badge variant="secondary" className="text-[10px] px-2 py-0.5 font-normal bg-gray-100 text-gray-700 hover:bg-gray-200">
  //           {moduleName}
  //         </Badge>
  //       );
  //     },
  //     enableSorting: true,
  //     enableHiding: true,
  //     size: 130,
  //   },
  //   {
  //     accessorKey: 'SEARCH_TAGS',
  //     header: ({ column }) => (
  //       <Button
  //         variant="ghost"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
  //         className="p-0 font-medium text-xs hover:bg-transparent hover:text-primary group"
  //       >
  //         <span className="flex items-center gap-1">
  //           <Hash className="h-3.5 w-3.5 text-gray-500 group-hover:text-primary transition-colors" />
  //           Search Tags
  //         </span>
  //         <ArrowUpDown className="ml-1 h-3.5 w-3.5 text-gray-500 group-hover:text-primary transition-colors" />
  //       </Button>
  //     ),
  //     cell: ({ row }) => {
  //       const tags = row.getValue('SEARCH_TAGS') as string;
  //       if (!tags) return <span className="text-xs text-gray-400">-</span>;
        
  //       const tagList = tags.split(',').map(tag => tag.trim()).filter(Boolean);
  //       return (
  //         <div className="flex flex-wrap gap-1 max-w-[200px]">
  //           {tagList.slice(0, 2).map((tag, index) => (
  //             <Badge 
  //               key={index} 
  //               variant="outline" 
  //               className="text-[10px] px-1.5 py-0 font-normal bg-blue-50 text-blue-700 border-blue-200"
  //             >
  //               {tag}
  //             </Badge>
  //           ))}
  //           {tagList.length > 2 && (
  //             <TooltipProvider>
  //               <Tooltip>
  //                 <TooltipTrigger asChild>
  //                   <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal bg-gray-50">
  //                     +{tagList.length - 2}
  //                   </Badge>
  //                 </TooltipTrigger>
  //                 <TooltipContent>
  //                   <p className="text-xs">{tagList.slice(2).join(', ')}</p>
  //                 </TooltipContent>
  //               </Tooltip>
  //             </TooltipProvider>
  //           )}
  //         </div>
  //       );
  //     },
  //     enableSorting: true,
  //     enableHiding: true,
  //     size: 200,
  //   },
  //   {
  //     id: 'action',
  //     header: () => <div className="text-xs font-medium text-gray-700">Actions</div>,
  //     cell: ({ row }) => {
  //       const item = row.original;
  //       return (
  //         <DropdownMenu>
  //           <DropdownMenuTrigger asChild>
  //             <Button 
  //               variant="ghost" 
  //               className="h-7 w-7 p-0 hover:bg-gray-100 hover:text-primary transition-all duration-200"
  //             >
  //               <span className="sr-only">Open menu</span>
  //               <MoreHorizontal className="h-3.5 w-3.5" />
  //             </Button>
  //           </DropdownMenuTrigger>
  //           <DropdownMenuContent align="end" className="w-40 p-1">
  //             <DropdownMenuLabel className="text-[10px] font-semibold text-gray-500 px-2 py-1.5">
  //               Actions
  //             </DropdownMenuLabel>
  //             <DropdownMenuSeparator className="my-1" />
  //             <DropdownMenuItem
  //               onClick={() => onEdit(item)}
  //               className="flex items-center gap-2 text-xs py-1.5 px-2 cursor-pointer hover:bg-gray-100 focus:bg-gray-100"
  //             >
  //               <Pencil className="h-3.5 w-3.5 text-gray-600" />
  //               <span>Edit</span>
  //               <ChevronRight className="h-3 w-3 ml-auto text-gray-400" />
  //             </DropdownMenuItem>
  //             <DropdownMenuItem
  //               className="flex items-center gap-2 text-xs py-1.5 px-2 cursor-pointer text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-600"
  //               onClick={() => onDelete(item)}
  //             >
  //               <Trash2 className="h-3.5 w-3.5" />
  //               <span>Delete</span>
  //             </DropdownMenuItem>
  //           </DropdownMenuContent>
  //         </DropdownMenu>
  //       );
  //     },
  //     enableSorting: false,
  //     enableHiding: false,
  //     size: 80,
  //   },
  // ];
const columns: ColumnDef<Category>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="border-gray-300 dark:border-gray-600 data-[state=checked]:bg-primary data-[state=checked]:border-primary dark:data-[state=checked]:bg-primary dark:data-[state=checked]:border-primary"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="border-gray-300 dark:border-gray-600 data-[state=checked]:bg-primary data-[state=checked]:border-primary dark:data-[state=checked]:bg-primary dark:data-[state=checked]:border-primary"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    accessorKey: 'CATEGORY_NAME',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="p-0 font-medium text-xs hover:bg-transparent hover:text-primary dark:hover:text-primary-400 group"
      >
        <span className="flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 group-hover:text-primary dark:group-hover:text-primary-400 transition-colors" />
          Category Name
        </span>
        <ArrowUpDown className="ml-1 h-3.5 w-3.5 text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-400 transition-colors" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 dark:bg-indigo-500" />
        <span 
          className="text-xs font-medium text-indigo-700 dark:text-indigo-300 truncate max-w-[150px]" 
          title={row.getValue('CATEGORY_NAME') || '-'}
        >
          {row.getValue('CATEGORY_NAME') || '-'}
        </span>
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    size: 180,
  },
  {
    accessorKey: 'DISPLAY_NAME',
    header: () => (
      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">
        <Eye className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
        Display Name
      </div>
    ),
    cell: ({ row }) => (
      <span 
        className="text-xs text-emerald-700 dark:text-emerald-300 font-medium truncate max-w-[150px]" 
        title={row.getValue('DISPLAY_NAME') || '-'}
      >
        {row.getValue('DISPLAY_NAME') || '-'}
      </span>
    ),
    enableSorting: true,
    enableHiding: true,
    size: 160,
  },
  {
    accessorKey: 'MODULE_NAME',
    header: () => (
      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">
        <Folder className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
        Module
      </div>
    ),
    cell: ({ row }) => {
      const moduleName = row.getValue('MODULE_NAME') as string || '-';
      const moduleColors: Record<string, { bg: string, text: string, darkBg: string, darkText: string }> = {
        'Products': { bg: 'bg-blue-100', text: 'text-blue-700', darkBg: 'dark:bg-blue-900/30', darkText: 'dark:text-blue-300' },
        'Inventory': { bg: 'bg-emerald-100', text: 'text-emerald-700', darkBg: 'dark:bg-emerald-900/30', darkText: 'dark:text-emerald-300' },
        'Sales': { bg: 'bg-purple-100', text: 'text-purple-700', darkBg: 'dark:bg-purple-900/30', darkText: 'dark:text-purple-300' },
        'Marketing': { bg: 'bg-pink-100', text: 'text-pink-700', darkBg: 'dark:bg-pink-900/30', darkText: 'dark:text-pink-300' },
        'Finance': { bg: 'bg-amber-100', text: 'text-amber-700', darkBg: 'dark:bg-amber-900/30', darkText: 'dark:text-amber-300' },
      };
      
      const colors = moduleColors[moduleName] || { 
        bg: 'bg-gray-100', 
        text: 'text-gray-700', 
        darkBg: 'dark:bg-gray-800', 
        darkText: 'dark:text-gray-300' 
      };
      
      return (
        <Badge 
          variant="secondary" 
          className={`text-[10px] px-2 py-0.5 font-medium ${colors.bg} ${colors.text} ${colors.darkBg} ${colors.darkText} border-0`}
        >
          {moduleName}
        </Badge>
      );
    },
    enableSorting: true,
    enableHiding: true,
    size: 130,
  },
  {
    accessorKey: 'SEARCH_TAGS',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="p-0 font-medium text-xs hover:bg-transparent hover:text-primary dark:hover:text-primary-400 group"
      >
        <span className="flex items-center gap-1.5">
          <Hash className="h-3.5 w-3.5 text-purple-500 dark:text-purple-400 group-hover:text-primary dark:group-hover:text-primary-400 transition-colors" />
          Search Tags
        </span>
        <ArrowUpDown className="ml-1 h-3.5 w-3.5 text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-400 transition-colors" />
      </Button>
    ),
    cell: ({ row }) => {
      const tags = row.getValue('SEARCH_TAGS') as string;
      if (!tags) return <span className="text-xs text-gray-400 dark:text-gray-600">—</span>;
      
      const tagList = tags.split(',').map(tag => tag.trim()).filter(Boolean);
      
      // Color palette for tags
      const tagColors = [
        { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', darkBg: 'dark:bg-rose-950/30', darkText: 'dark:text-rose-300', darkBorder: 'dark:border-rose-800' },
        { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', darkBg: 'dark:bg-amber-950/30', darkText: 'dark:text-amber-300', darkBorder: 'dark:border-amber-800' },
        { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', darkBg: 'dark:bg-emerald-950/30', darkText: 'dark:text-emerald-300', darkBorder: 'dark:border-emerald-800' },
        { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', darkBg: 'dark:bg-sky-950/30', darkText: 'dark:text-sky-300', darkBorder: 'dark:border-sky-800' },
        { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', darkBg: 'dark:bg-violet-950/30', darkText: 'dark:text-violet-300', darkBorder: 'dark:border-violet-800' },
      ];
      
      return (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {tagList.slice(0, 2).map((tag, index) => {
            const colorIndex = index % tagColors.length;
            const colors = tagColors[colorIndex];
            return (
              <Badge 
                key={index} 
                variant="outline" 
                className={`text-[10px] px-1.5 py-0 font-medium ${colors.bg} ${colors.text} ${colors.border} ${colors.darkBg} ${colors.darkText} ${colors.darkBorder}`}
              >
                {tag}
              </Badge>
            );
          })}
          {tagList.length > 2 && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge 
                    variant="outline" 
                    className="text-[10px] px-1.5 py-0 font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 cursor-help"
                  >
                    +{tagList.length - 2}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="flex flex-col gap-1">
                    {tagList.slice(2).map((tag, index) => (
                      <span key={index} className="text-xs text-gray-700 dark:text-gray-200">• {tag}</span>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      );
    },
    enableSorting: true,
    enableHiding: true,
    size: 200,
  },
  {
    id: 'action',
    header: () => <div className="text-xs font-medium text-gray-700 dark:text-gray-300">Actions</div>,
    cell: ({ row }) => {
      const item = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="h-7 w-7 p-0 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-primary-400 transition-all duration-200 group"
            >
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="w-40 p-1 dark:bg-gray-900 dark:border-gray-800"
          >
            <DropdownMenuLabel className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 px-2 py-1.5">
              Actions
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-1 dark:bg-gray-800" />
            <DropdownMenuItem
              onClick={() => onEdit(item)}
              className="flex items-center gap-2 text-xs py-1.5 px-2 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/30 focus:bg-indigo-50 dark:focus:bg-indigo-950/30 group"
            >
              <Pencil className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300" />
              <span className="text-indigo-700 dark:text-indigo-300 font-medium">Edit</span>
              <ChevronRight className="h-3 w-3 ml-auto text-indigo-400 dark:text-indigo-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2 text-xs py-1.5 px-2 cursor-pointer text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 focus:bg-rose-50 dark:focus:bg-rose-950/30"
              onClick={() => onDelete(item)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="font-medium">Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    enableSorting: false,
    enableHiding: false,
    size: 80,
  },
];
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <DataTable 
        columns={columns} 
        data={categories} 
        loading={loading} 
        error={error} 
      />
    </motion.div>
  );
}
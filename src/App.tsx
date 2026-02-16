// src/App.tsx
import router from "@/routes/AppRouter";
import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeProvider";
import { TourProvider, type StepType } from "@reactour/tour";

const tourSteps: StepType[] = [
  {
    selector: '[data-tour="time-range"]',
    content:
      "Here you can select different time ranges to filter dashboard data",
  },
  {
    selector: '[data-tour="sales-summary"]',
    content: "This shows key sales metrics for the selected period",
  },
  {
    selector: '[data-tour="document-distribution"]',
    content: "Visualizes document status across your organization",
  },
  {
    selector: '[data-tour="category-performance"]',
    content: "Shows performance breakdown by document categories",
  },
  {
    selector: '[data-tour="module-performance"]',
    content: "Displays performance metrics by business modules",
  },
  {
    selector: '[data-tour="ai-insights"]',
    content: "AI-powered analysis of your business data",
  },
  {
    selector: '[data-tour="channel-performance"]',
    content: "Compares performance across different channels",
  },
  {
    selector: '[data-tour="documents-by-channel"]',
    content: "Shows document distribution by channel source",
  },
  {
    selector: '[data-tour="restart-tour"]',
    content: "You can restart this tour anytime using this button",
    position: "top",
  },
];
const App: React.FC = () => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <TourProvider steps={tourSteps}
        styles={{
          popover: (base) => ({
            ...base,
            backgroundColor: "hsl(var(--background))",
            color: "hsl(var(--foreground))",
          }),
          maskArea: (base) => ({ ...base, rx: 8 }),
        }}
        onClickMask={({ currentStep, steps, setIsOpen }) => {
          if (steps && currentStep === steps.length - 1) {
            setIsOpen(false);
          }
        }}>
        <RouterProvider router={router} />
      </TourProvider>
    </ThemeProvider>
  );
};

export default App;

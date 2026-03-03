import { NuqsAdapter } from "nuqs/adapters/react";
import { Toaster } from "sonner";

import HighchartsProvider from "@/providers/highcharts";
import QueryClientProvider from "@/providers/query-client";
import RouterProvider from "@/providers/router";

function App() {
  return (
    <NuqsAdapter>
      <QueryClientProvider>
        <HighchartsProvider>
          <RouterProvider />
          <Toaster position="top-right" richColors />
        </HighchartsProvider>
      </QueryClientProvider>
    </NuqsAdapter>
  );
}

export default App;

/**
 * ROUTE CONFIGURATION
 * ===================
 *
 * This file contains all route paths for the application.
 * Only child routes are defined here (parent items in sidebar don't have routes).
 *
 * Route Structure:
 * - Parent items (e.g., "Simple Graph", "Demand Graph") are grouping headers only
 * - Child items are the actual navigatable routes
 * - All dashboard routes are prefixed with /dashboard/
 */

import { lazy } from "react";

import { generateRoutes } from "../helpers/routes-helper";

import type { RouteConfig } from "@/types";
import type { RouteObject } from "react-router";

import {
  AccountSettingIcon,
  ControlIcon,
  DemandGrapIcon,
  GraphicIcon,
  ListIcon,
  ManagementGrapIcon,
  ReportIcon,
  SimpleGrapIcon,
  SolarViewIcon,
  TrendGrapIcon,
  UtilitiesIcon,
  WarningIcon,
} from "@/components/atoms/a-icon";

// Lazy load pages
const LoginPage = lazy(() => import("@/app/auth/login/page"));
const SimpleGraphPage = lazy(() => import("@/app/dashboard/simple-graph/simple-demand/page"));
const DemandGraph30Page = lazy(() => import("@/app/dashboard/demand-graph/30-minutes/page"));
const DemandGraph60Page = lazy(() => import("@/app/dashboard/demand-graph/60-minutes/page"));
const TrendGraphPage = lazy(() => import("@/app/dashboard/trend-graph/view/page"));
const ManagementRealTimePage = lazy(
  () => import("@/app/dashboard/management-graph/real-time/page"),
);
const ManagementHistoryPage = lazy(() => import("@/app/dashboard/management-graph/history/page"));
const ListViewPage = lazy(() => import("@/app/dashboard/list/page"));
const AlarmHistoryPage = lazy(() => import("@/app/dashboard/alarm/history/page"));
const ReportsDailyPage = lazy(() => import("@/app/dashboard/reports/daily-monthly-yearly/page"));
const ReportsRawDataPage = lazy(() => import("@/app/dashboard/reports/demand-data/page"));
const ReportsDemandDataPage = lazy(() => import("@/app/dashboard/reports/demand-data/page"));
const GraphicViewPage = lazy(() => import("@/app/dashboard/graphic/view/page"));
const GraphicListPage = lazy(() => import("@/app/dashboard/graphic/list/page"));
const ControlSettingsPage = lazy(() => import("@/app/dashboard/control/settings/page"));
const PcsStatusPage = lazy(() => import("@/app/dashboard/solar-view-r/pcs-status/page"));
const AccountSettingsPage = lazy(() => import("@/app/dashboard/account/settings/page"));
const DeviceSettingsPage = lazy(() => import("@/app/dashboard/utility/device-settings/page"));
const PointSettingsPage = lazy(() => import("@/app/dashboard/utility/point-settings/page"));
const PointGroupSettingsPage = lazy(
  () => import("@/app/dashboard/utility/point-group-settings/page"),
);
const UserSettingsPage = lazy(() => import("@/app/dashboard/utility/user-settings/page"));
const MonitoringSettingsPage = lazy(
  () => import("@/app/dashboard/utility/monitoring-settings/page"),
);
const MonitoringControlSettingsPage = lazy(
  () => import("@/app/dashboard/utility/monitoring-control-settings/page"),
);
const DatabaseConstructionPage = lazy(
  () => import("@/app/dashboard/utility/database-construction/page"),
);
const CyclePatternSettingsPage = lazy(
  () => import("@/app/dashboard/utility/cycle-pattern-settings/page"),
);

export const ROUTES = {
  // Authentication
  AUTH: {
    ROOT: "/auth",
    LOGIN: "/auth/login",
  },
  // Dashboard
  DASHBOARD: {
    ROOT: "/",
    // Simple Graph
    SIMPLE_GRAPH: {
      ROOT: "/simpleGraph",
      SIMPLE_DEMAND: "/simpleGraph/officialDemand",
    },

    // Demand Graph
    DEMAND_GRAPH: {
      ROOT: "/demandGraph",
      THIRTY_MINUTES: "/demandGraph/demand30",
      SIXTY_MINUTES: "/demandGraph/demand60",
    },

    // Trend Graph
    TREND_GRAPH: {
      ROOT: "/trendGraph",
      VIEW: "/trendGraph/trend",
    },

    // Management Graph
    MANAGEMENT_GRAPH: {
      ROOT: "/managementGraph",
      REAL_TIME: "/managementGraph/performance",
      HISTORY: "/managementGraph/compare",
    },

    // List
    LIST: {
      ROOT: "/list",
      VIEW: "/list/pointList",
    },

    // Alarm
    ALARM: {
      ROOT: "/alarm",
      HISTORY: "/alarm/alert",
    },

    // Reports
    REPORTS: {
      ROOT: "/reports",
      DAILY_MONTHLY_YEARLY: "/reports/report",
      RAW_DATA: "/reports/rawDataReport",
      DEMAND_DATA: "/reports/demandDataReport",
    },

    // Graphic
    GRAPHIC: {
      ROOT: "/graphicView",
      VIEW: "/graphicView/graphic",
      LIST: "/graphicView/graphicList",
    },

    // Control
    CONTROL: {
      ROOT: "/control",
      SETTINGS: "/control/controlSetting",
    },

    // Solar View R
    SOLAR_VIEW_R: {
      ROOT: "/solar-view-r",
      PCS_STATUS: "/solar-view-r/powerConditionerStatus",
    },

    // Account
    ACCOUNT: {
      ROOT: "/accountSetting",
      SETTINGS: "/accountSetting/account",
    },

    // Utility
    UTILITY: {
      ROOT: "/utility",
      DEVICE_SETTINGS: "/utility/deviceList",
      POINT_SETTINGS: "/utility/pointInfoList",
      POINT_GROUP_SETTINGS: "/utility/pointGroupList",
      USER_SETTINGS: "/utility/userList",
      MONITORING_SETTINGS: "/utility/surveillanceInfoList",
      MONITORING_CONTROL_SETTINGS: "/utility/pointControlList",
      DATABASE_CONSTRUCTION: "/utility/gtEditorFileLoader",
      CYCLE_PATTERN_SETTINGS: "/utility/cyclePatternEdit",
    },
  },
} as const;

// Sidebar route configuration
// The Id field is synchronized with the Database. Please do not make arbitrary changes
export const dashboardRouteConfig: RouteConfig[] = [
  {
    id: 10,
    path: ROUTES.DASHBOARD.SIMPLE_GRAPH.ROOT,
    title: "sidebar.simpleGraph.root",
    icon: SimpleGrapIcon,
    showInSidebar: true,
    children: [
      {
        id: 1010,
        path: ROUTES.DASHBOARD.SIMPLE_GRAPH.SIMPLE_DEMAND,
        title: "sidebar.simpleGraph.simpleDemand",
        showInSidebar: true,
        component: SimpleGraphPage,
      },
    ],
  },
  {
    id: 20,
    path: ROUTES.DASHBOARD.DEMAND_GRAPH.ROOT,
    title: "sidebar.demandGraph.root",
    icon: DemandGrapIcon,
    showInSidebar: true,
    children: [
      {
        id: 2010,
        path: ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES,
        title: "sidebar.demandGraph.thirtyMinutes",
        showInSidebar: true,
        component: DemandGraph30Page,
      },
      {
        id: 2020,
        path: ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES,
        title: "sidebar.demandGraph.sixtyMinutes",
        showInSidebar: true,
        component: DemandGraph60Page,
      },
    ],
  },
  {
    id: 30,
    path: ROUTES.DASHBOARD.TREND_GRAPH.ROOT,
    title: "sidebar.trendGraph.root",
    icon: TrendGrapIcon,
    showInSidebar: true,
    children: [
      {
        id: 3010,
        path: ROUTES.DASHBOARD.TREND_GRAPH.VIEW,
        title: "sidebar.trendGraph.view",
        showInSidebar: true,
        component: TrendGraphPage,
      },
    ],
  },
  {
    id: 40,
    path: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.ROOT,
    title: "sidebar.managementGraph.root",
    icon: ManagementGrapIcon,
    showInSidebar: true,
    children: [
      {
        id: 4010,
        path: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.REAL_TIME,
        title: "sidebar.managementGraph.realTime",
        showInSidebar: true,
        component: ManagementRealTimePage,
      },
      {
        id: 4010,
        path: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.HISTORY,
        title: "sidebar.managementGraph.history",
        showInSidebar: true,
        component: ManagementHistoryPage,
      },
    ],
  },

  {
    id: 50,
    path: ROUTES.DASHBOARD.LIST.ROOT,
    title: "sidebar.list.root",
    icon: ListIcon,
    showInSidebar: true,
    children: [
      {
        id: 5010,
        path: ROUTES.DASHBOARD.LIST.VIEW,
        title: "sidebar.list.view",
        showInSidebar: true,
        component: ListViewPage,
      },
    ],
  },

  {
    id: 60,
    path: ROUTES.DASHBOARD.ALARM.ROOT,
    title: "sidebar.alarm.root",
    icon: WarningIcon,
    showInSidebar: true,
    children: [
      {
        id: 6010,
        path: ROUTES.DASHBOARD.ALARM.HISTORY,
        title: "sidebar.alarm.history",
        showInSidebar: true,
        component: AlarmHistoryPage,
      },
    ],
  },

  {
    id: 70,
    path: ROUTES.DASHBOARD.REPORTS.ROOT,
    title: "sidebar.reports.root",
    icon: ReportIcon,
    showInSidebar: true,
    children: [
      {
        id: 7010,
        path: ROUTES.DASHBOARD.REPORTS.DAILY_MONTHLY_YEARLY,
        title: "sidebar.reports.dailyMonthlyYearly",
        showInSidebar: true,
        component: ReportsDailyPage,
      },
      {
        id: 7020,
        path: ROUTES.DASHBOARD.REPORTS.RAW_DATA,
        title: "sidebar.reports.rawData",
        showInSidebar: true,
        component: ReportsRawDataPage,
      },
      {
        id: 7030,
        path: ROUTES.DASHBOARD.REPORTS.DEMAND_DATA,
        title: "sidebar.reports.demandData",
        showInSidebar: true,
        component: ReportsDemandDataPage,
      },
    ],
  },

  {
    id: 90,
    path: ROUTES.DASHBOARD.GRAPHIC.ROOT,
    title: "sidebar.graphic.root",
    icon: GraphicIcon,
    showInSidebar: true,
    children: [
      {
        id: 9010,
        path: ROUTES.DASHBOARD.GRAPHIC.VIEW,
        title: "sidebar.graphic.view",
        showInSidebar: true,
        component: GraphicViewPage,
      },
      {
        id: 9011,
        path: ROUTES.DASHBOARD.GRAPHIC.LIST,
        title: "sidebar.graphic.list",
        showInSidebar: true,
        component: GraphicListPage,
      },
    ],
  },

  {
    id: 100,
    path: ROUTES.DASHBOARD.CONTROL.ROOT,
    title: "sidebar.control.root",
    icon: ControlIcon,
    showInSidebar: true,
    children: [
      {
        id: 10010,
        path: ROUTES.DASHBOARD.CONTROL.SETTINGS,
        title: "sidebar.control.settings",
        showInSidebar: true,
        component: ControlSettingsPage,
      },
    ],
  },

  {
    id: 110,
    path: ROUTES.DASHBOARD.SOLAR_VIEW_R.ROOT,
    title: "sidebar.solarViewR.root",
    icon: SolarViewIcon,
    showInSidebar: true,
    children: [
      {
        id: 11010,
        path: ROUTES.DASHBOARD.SOLAR_VIEW_R.PCS_STATUS,
        title: "sidebar.solarViewR.pcsStatus",
        showInSidebar: true,
        component: PcsStatusPage,
      },
    ],
  },

  {
    id: 998,
    path: ROUTES.DASHBOARD.ACCOUNT.ROOT,
    title: "sidebar.account.root",
    icon: AccountSettingIcon,
    showInSidebar: true,
    children: [
      {
        id: 99810,
        path: ROUTES.DASHBOARD.ACCOUNT.SETTINGS,
        title: "sidebar.account.settings",
        showInSidebar: true,
        component: AccountSettingsPage,
      },
    ],
  },

  {
    id: 999,
    path: ROUTES.DASHBOARD.UTILITY.ROOT,
    title: "sidebar.utility.root",
    icon: UtilitiesIcon,
    showInSidebar: true,
    children: [
      {
        id: 99910,
        path: ROUTES.DASHBOARD.UTILITY.DEVICE_SETTINGS,
        title: "sidebar.utility.deviceSettings",
        showInSidebar: true,
        component: DeviceSettingsPage,
      },
      {
        id: 99920,
        path: ROUTES.DASHBOARD.UTILITY.POINT_SETTINGS,
        title: "sidebar.utility.pointSettings",
        showInSidebar: true,
        component: PointSettingsPage,
      },
      {
        id: 99930,
        path: ROUTES.DASHBOARD.UTILITY.POINT_GROUP_SETTINGS,
        title: "sidebar.utility.pointGroupSettings",
        showInSidebar: true,
        component: PointGroupSettingsPage,
      },
      {
        id: 99950,
        path: ROUTES.DASHBOARD.UTILITY.USER_SETTINGS,
        title: "sidebar.utility.userSettings",
        showInSidebar: true,
        component: UserSettingsPage,
      },
      {
        id: 99960,
        path: ROUTES.DASHBOARD.UTILITY.MONITORING_SETTINGS,
        title: "sidebar.utility.monitoringSettings",
        showInSidebar: true,
        component: MonitoringSettingsPage,
      },
      {
        id: 99970,
        path: ROUTES.DASHBOARD.UTILITY.MONITORING_CONTROL_SETTINGS,
        title: "sidebar.utility.monitoringControlSettings",
        showInSidebar: true,
        component: MonitoringControlSettingsPage,
      },
      {
        id: 99980,
        path: ROUTES.DASHBOARD.UTILITY.DATABASE_CONSTRUCTION,
        title: "sidebar.utility.databaseConstruction",
        showInSidebar: true,
        component: DatabaseConstructionPage,
      },
      {
        id: 99991,
        path: ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_SETTINGS,
        title: "sidebar.utility.cyclePatternSettings",
        showInSidebar: true,
        component: CyclePatternSettingsPage,
      },
    ],
  },
];

// Auth routes configuration
export const authRouteConfig: RouteConfig[] = [
  {
    id: -1,
    path: ROUTES.AUTH.LOGIN,
    title: "auth:title",
    showInSidebar: false,
    seo: {
      titleKey: "auth:title",
      robots: { index: false, follow: false },
    },
    component: LoginPage,
  },
];

// Default route
export const DEFAULT_ROUTE = ROUTES.DASHBOARD.ACCOUNT.SETTINGS;

// Auto-generated routes
export const dashboardRoutes: RouteObject[] = generateRoutes(dashboardRouteConfig);
export const authRoutes: RouteObject[] = generateRoutes(authRouteConfig);

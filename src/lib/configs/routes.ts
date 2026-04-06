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

import {
  AlignEndHorizontalIcon,
  ChartBarIcon,
  ChartColumnIcon,
  ChartPieIcon,
  ComponentIcon,
  FileTextIcon,
  LayoutGridIcon,
  LayoutListIcon,
  LucideSunMedium,
  Settings2Icon,
  TriangleAlertIcon,
  UserCogIcon,
} from "lucide-react";
import { lazy } from "react";

import { generateRoutes } from "../helpers/routes-helper";

import type { RouteConfig } from "@/types";
import type { RouteObject } from "react-router";

import { getSurveillanceControlPageTitle } from "@/components/organisms/o-surveillance-control";
import { getSurveillanceInfoSettingPageTitle } from "@/components/organisms/o-surveillance-info-setting/o-cycle-setting-utils";
import { getSurveillanceTermPageTitle } from "@/components/organisms/o-surveillance-term-info/o-surveillance-term.helper";
import { getSearchParamValue } from "@/lib/configs/search-params";

// Placeholder component for routes without implementation
// const PlaceholderPage = lazy(() => Promise.resolve({ default: () => null }));

/**
 * Lazy load pages
 */
const LoginPage = lazy(() => import("@/app/auth/login/page"));
const OfficialDemandPage = lazy(() => import("@/app/dashboard/simple-graph/official-demand/page"));
const OfficialDemandAnyPage = lazy(
  () => import("@/app/dashboard/simple-graph/official-demand-any/page"),
);
const DemandGraph30Page = lazy(() => import("@/app/dashboard/demand-graph/30-minutes/page"));
const DemandGraph60Page = lazy(() => import("@/app/dashboard/demand-graph/60-minutes/page"));
const TrendGraphPage = lazy(() => import("@/app/dashboard/trend-graph/view/page"));
const ManagementRealTimePage = lazy(
  () => import("@/app/dashboard/management-graph/real-time/page"),
);
const ManagementHistoryPage = lazy(() => import("@/app/dashboard/management-graph/history/page"));
const PointListPage = lazy(() => import("@/app/dashboard/list/point-list/page"));
const PointDetailPage = lazy(() => import("@/app/dashboard/list/point-list/detail"));
const AlarmHistoryPage = lazy(() => import("@/app/dashboard/alarm/history/page"));
const AlertPopupPage = lazy(() => import("@/app/dashboard/alarm/alert-popup/page"));
const ReportsDailyPage = lazy(() => import("@/app/dashboard/reports/daily-monthly-yearly/page"));
const ReportsRawDataPage = lazy(() => import("@/app/dashboard/reports/raw-data/page"));
const ReportsDemandDataPage = lazy(() => import("@/app/dashboard/reports/demand-data/page"));
const GraphicViewPage = lazy(() => import("@/app/dashboard/graphic/view/page"));
const GraphicListPage = lazy(() => import("@/app/dashboard/graphic/list/page"));
const GraphicTemplatePage = lazy(() => import("@/app/dashboard/graphic/template/view/page"));
const GraphicTemplateEditPage = lazy(() => import("@/app/dashboard/graphic/template/edit/page"));
const GraphicEditPage = lazy(() => import("@/app/dashboard/graphic/edit/page"));
const ControlSettingsPage = lazy(() => import("@/app/dashboard/control/settings/page"));
const ControlSettingsPopupPage = lazy(() => import("@/app/dashboard/list/point-list/popup"));
const PcsStatusPage = lazy(() => import("@/app/dashboard/solar-view-r/pcs-status/page"));
const AccountSettingsPage = lazy(() => import("@/app/dashboard/account/settings/page"));
const DeviceSettingsPage = lazy(() => import("@/app/dashboard/utility/device-settings/page"));
const DevicePointBatchEditPage = lazy(
  () => import("@/app/dashboard/utility/device-settings/device-point-batch-edit"),
);
const DeviceEdit = lazy(() => import("@/app/dashboard/utility/device-settings/edit"));
const DeviceResultPage = lazy(() => import("@/app/dashboard/utility/device-settings/result"));
const PointsInfoPage = lazy(() => import("@/app/dashboard/utility/point-info/page"));
const PointInfoEditPage = lazy(() => import("@/app/dashboard/utility/point-info/edit"));
const PointInfoEditCompletePage = lazy(
  () => import("@/app/dashboard/utility/point-info/edit-complete"),
);
const PointGroupSettingsPage = lazy(
  () => import("@/app/dashboard/utility/point-group-settings/page"),
);
const PointGroupSettingsEditPage = lazy(
  () => import("@/app/dashboard/utility/point-group-settings/edit"),
);
const UserListPage = lazy(() => import("@/app/dashboard/utility/user-list/page"));
const UserEditPage = lazy(() => import("@/app/dashboard/utility/user-list/edit"));

const SurveillanceInfoListPage = lazy(
  () => import("@/app/dashboard/utility/surveillance-info-list/page"),
);
const SurveillanceInfoDetailPage = lazy(
  () => import("@/app/dashboard/utility/surveillance-info-list/surveillance-info-detail"),
);
const SurveillanceTermInfoPage = lazy(
  () => import("@/app/dashboard/utility/surveillance-info-list/surveillance-term-info"),
);
const SurveillanceInfoSettingPage = lazy(
  () => import("@/app/dashboard/utility/surveillance-info-list/surveillance-info-setting"),
);
const PointControlListPage = lazy(() => import("@/app/dashboard/utility/point-control-list/page"));
const SurveillanceControlSettingPage = lazy(
  () => import("@/app/dashboard/utility/surveillance-info-list/surveillance-control-setting"),
);

const DatabaseConstructionPage = lazy(
  () => import("@/app/dashboard/utility/database-construction/page"),
);
const CyclePatternListPage = lazy(() => import("@/app/dashboard/utility/cycle-pattern-list/page"));
const CyclePatternEditPage = lazy(() => import("@/app/dashboard/utility/cycle-pattern-list/edit"));
const PointControlDetailPage = lazy(
  () => import("@/app/dashboard/utility/point-control-list/detail"),
);
const PointGroupConnectPage = lazy(
  () => import("@/app/dashboard/utility/point-group-settings/connect"),
);

export const ROUTES = {
  SYSTEM_ERROR: "/system-error",
  SESSION_TIMEOUT: "/session-timeout",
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
      SIMPLE_DEMAND_NO_LOGIN: "/simpleGraph/officialDemandAny",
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
      POINT_LIST: "/list/pointList",
      POINT_DETAIL: "/list/pointList/pointDetail",
    },

    // Alarm
    ALARM: {
      ROOT: "/alarm",
      HISTORY: "/alarm/alert",
      POPUP: "/alarm/alertPopup",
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
      EDIT: "/graphicView/graphicEdit",
      TEMPLATE_LIST: "/graphicView/graphicTemplateList",
      TEMPLATE_EDIT: "/graphicView/graphicTemplateEdit",
    },

    // Control
    CONTROL: {
      ROOT: "/control",
      SETTINGS: "/control/controlSetting",
      SETTINGS_POPUP: "/control/controlSettingPopup",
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
      DEVICE_LIST: "/utility/deviceList",
      DEVICE_EDIT: "/utility/deviceList/deviceEdit",
      DEVICE_POINT_BATCH_EDIT: "/utility/deviceList/deviceEdit/devicePointBatchEdit",
      DEVICE_RESULT: "/utility/deviceList/deviceResult",
      POINT_INFO: "/utility/pointInfoList",
      POINT_INFO_EDIT: "/utility/pointInfoList/pointInfoEdit",
      POINT_INFO_EDIT_COMPLETE: "/utility/pointInfoList/pointInfoEditComplete",
      POINT_GROUP_LIST: "/utility/pointGroupList",
      POINT_GROUP_EDIT: "/utility/pointGroupList/pointGroupEdit",
      POINT_GROUP_CONNECT: "/utility/pointGroupList/pointGroupConnect",
      USER_LIST: "/utility/userList",
      USER_EDIT: "/utility/userList/userEdit",
      SURVEILLANCE_INFO_LIST: "/utility/surveillanceInfoList",
      SURVEILLANCE_INFO_DETAIL: "/utility/surveillanceInfoList/surveillanceInfoDetail",
      SURVEILLANCE_TERM_INFO:
        "/utility/surveillanceInfoList/surveillanceInfoDetail/surveillanceTermInfo",
      SURVEILLANCE_INFO_SETTING:
        "/utility/surveillanceInfoList/surveillanceInfoDetail/surveillanceTermInfo/surveillanceInfoSetting",
      SURVEILLANCE_CONTROL:
        "/utility/surveillanceInfoList/surveillanceInfoDetail/surveillanceTermInfo/surveillanceControl",
      POINT_CONTROL_LIST: "/utility/pointControlList",
      POINT_CONTROL_DETAIL: "/utility/pointControlList/pointControlDetail",
      DATABASE_CONSTRUCTION: "/utility/gtEditorFileLoader",
      CYCLE_PATTERN_EDIT: "/utility/cyclePatternList/cyclePatternEdit",
      CYCLE_PATTERN_LIST: "/utility/cyclePatternList",
    },
  },
} as const;

export const autoRedirectPath: string[] = [
  ROUTES.SYSTEM_ERROR,
  ROUTES.SESSION_TIMEOUT,
  ROUTES.AUTH.ROOT,
  ROUTES.AUTH.LOGIN,
];
/**
 * Sidebar route configuration
 * The Id field is synchronized with the Database. Please do not make arbitrary changes
 */
export const dashboardRouteConfig: RouteConfig[] = [
  {
    id: 10,
    path: ROUTES.DASHBOARD.SIMPLE_GRAPH.ROOT,
    sidebarTitle: "sidebar.simpleGraph.root",
    breadcrumbTitle: "breadcrumb.simpleGraph.root",
    icon: ChartColumnIcon,
    showInSidebar: true,
    children: [
      {
        id: 1010,
        menuId: 10,
        path: ROUTES.DASHBOARD.SIMPLE_GRAPH.SIMPLE_DEMAND,
        title: "title.simpleGraph.simpleDemand",
        sidebarTitle: "sidebar.simpleGraph.simpleDemand",
        breadcrumbTitle: "breadcrumb.simpleGraph.simpleDemand",
        showInSidebar: true,
        component: OfficialDemandPage,
      },
      {
        id: 1050,
        menuId: 10,
        path: ROUTES.DASHBOARD.SIMPLE_GRAPH.SIMPLE_DEMAND_NO_LOGIN,
        title: "title.simpleGraph.simpleDemandNoLogin",
        sidebarTitle: "sidebar.simpleGraph.simpleDemandNoLogin",
        breadcrumbTitle: "breadcrumb.simpleGraph.simpleDemandNoLogin",
        showInSidebar: false,
        component: OfficialDemandAnyPage,
        noLogin: true,
      },
    ],
  },
  {
    id: 20,
    path: ROUTES.DASHBOARD.DEMAND_GRAPH.ROOT,
    sidebarTitle: "sidebar.demandGraph.root",
    breadcrumbTitle: "breadcrumb.demandGraph.root",
    icon: ChartBarIcon,
    showInSidebar: true,
    children: [
      {
        id: 2010,
        menuId: 20,
        path: ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES,
        title: "title.demandGraph.thirtyMinutes",
        breadcrumbTitle: "breadcrumb.demandGraph.thirtyMinutes",
        sidebarTitle: "sidebar.demandGraph.thirtyMinutes",
        showInSidebar: true,
        component: DemandGraph30Page,
      },
      {
        id: 2020,
        menuId: 20,
        path: ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES,
        title: "title.demandGraph.sixtyMinutes",
        breadcrumbTitle: "breadcrumb.demandGraph.sixtyMinutes",
        sidebarTitle: "sidebar.demandGraph.sixtyMinutes",
        showInSidebar: true,
        component: DemandGraph60Page,
      },
    ],
  },
  {
    id: 30,
    path: ROUTES.DASHBOARD.TREND_GRAPH.ROOT,
    sidebarTitle: "sidebar.trendGraph.root",
    breadcrumbTitle: "breadcrumb.trendGraph.root",
    icon: ChartPieIcon,
    showInSidebar: true,
    children: [
      {
        id: 3010,
        menuId: 30,
        path: ROUTES.DASHBOARD.TREND_GRAPH.VIEW,
        title: "title.trendGraph.view",
        sidebarTitle: "sidebar.trendGraph.view",
        breadcrumbTitle: "breadcrumb.trendGraph.view",
        showInSidebar: true,
        component: TrendGraphPage,
      },
    ],
  },
  {
    id: 40,
    path: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.ROOT,
    sidebarTitle: "sidebar.managementGraph.root",
    breadcrumbTitle: "breadcrumb.managementGraph.root",
    icon: AlignEndHorizontalIcon,
    showInSidebar: true,
    children: [
      {
        id: 4010,
        menuId: 40,
        path: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.REAL_TIME,
        title: "title.managementGraph.realTime",
        sidebarTitle: "sidebar.managementGraph.realTime",
        breadcrumbTitle: "breadcrumb.managementGraph.realTime",
        showInSidebar: true,
        component: ManagementRealTimePage,
      },
      {
        id: 4020,
        menuId: 40,
        path: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.HISTORY,
        title: "title.managementGraph.history",
        sidebarTitle: "sidebar.managementGraph.history",
        breadcrumbTitle: "breadcrumb.managementGraph.history",
        showInSidebar: true,
        component: ManagementHistoryPage,
      },
    ],
  },
  {
    id: 50,
    path: ROUTES.DASHBOARD.LIST.ROOT,
    sidebarTitle: "sidebar.list.root",
    breadcrumbTitle: "breadcrumb.list.root",
    icon: LayoutListIcon,
    showInSidebar: true,
    children: [
      {
        id: 5010,
        menuId: 50,
        path: ROUTES.DASHBOARD.LIST.POINT_LIST,
        title: "title.list.view",
        sidebarTitle: "sidebar.list.view",
        breadcrumbTitle: "breadcrumb.list.view",
        showInSidebar: true,
        component: PointListPage,
        children: [
          {
            id: 5011,
            menuId: 50,
            path: ROUTES.DASHBOARD.LIST.POINT_DETAIL,
            title: "title.list.detail",
            breadcrumbTitle: "breadcrumb.list.detail",
            showInSidebar: false,
            component: PointDetailPage,
          },
        ],
      },
    ],
  },
  {
    id: 60,
    path: ROUTES.DASHBOARD.ALARM.ROOT,
    sidebarTitle: "sidebar.alarm.root",
    breadcrumbTitle: "breadcrumb.alarm.root",
    icon: TriangleAlertIcon,
    showInSidebar: true,
    children: [
      {
        id: 6010,
        menuId: 60,
        path: ROUTES.DASHBOARD.ALARM.HISTORY,
        title: "title.alarm.history",
        sidebarTitle: "sidebar.alarm.history",
        breadcrumbTitle: "breadcrumb.alarm.history",
        showInSidebar: true,
        component: AlarmHistoryPage,
      },
    ],
  },
  {
    id: 70,
    path: ROUTES.DASHBOARD.REPORTS.ROOT,
    sidebarTitle: "sidebar.reports.root",
    breadcrumbTitle: "breadcrumb.reports.root",
    icon: FileTextIcon,
    showInSidebar: true,
    children: [
      {
        id: 7010,
        menuId: 70,
        path: ROUTES.DASHBOARD.REPORTS.DAILY_MONTHLY_YEARLY,
        title: "title.reports.dailyMonthlyYearly",
        sidebarTitle: "sidebar.reports.dailyMonthlyYearly",
        breadcrumbTitle: "breadcrumb.reports.dailyMonthlyYearly",
        showInSidebar: true,
        component: ReportsDailyPage,
      },
      {
        id: 7020,
        menuId: 70,
        path: ROUTES.DASHBOARD.REPORTS.RAW_DATA,
        title: "title.reports.rawData",
        sidebarTitle: "sidebar.reports.rawData",
        breadcrumbTitle: "breadcrumb.reports.rawData",
        showInSidebar: true,
        component: ReportsRawDataPage,
      },
      {
        id: 7030,
        menuId: 70,
        path: ROUTES.DASHBOARD.REPORTS.DEMAND_DATA,
        title: "title.reports.demandData",
        sidebarTitle: "sidebar.reports.demandData",
        breadcrumbTitle: "breadcrumb.reports.demandData",
        showInSidebar: true,
        component: ReportsDemandDataPage,
      },
    ],
  },
  {
    id: 90,
    path: ROUTES.DASHBOARD.GRAPHIC.ROOT,
    sidebarTitle: "sidebar.graphic.root",
    breadcrumbTitle: "breadcrumb.graphic.root",
    icon: ComponentIcon,
    showInSidebar: true,
    children: [
      {
        id: 9010,
        menuId: 90,
        path: ROUTES.DASHBOARD.GRAPHIC.VIEW,
        title: "title.graphic.view",
        sidebarTitle: "sidebar.graphic.view",
        breadcrumbTitle: "breadcrumb.graphic.view",
        showInSidebar: true,
        component: GraphicViewPage,
      },
      {
        id: 9011,
        menuId: 90,
        path: ROUTES.DASHBOARD.GRAPHIC.LIST,
        title: "title.graphic.list",
        sidebarTitle: "sidebar.graphic.list",
        breadcrumbTitle: "breadcrumb.graphic.list",
        showInSidebar: true,
        component: GraphicListPage,
        children: [
          {
            id: 9012,
            menuId: 90,
            path: ROUTES.DASHBOARD.GRAPHIC.EDIT,
            title: "title.graphic.edit",
            getBreadcrumbTitle: ({ search }) => {
              const grid = getSearchParamValue(search, "grid");
              return grid !== null && grid !== ""
                ? "breadcrumb.graphic.edit"
                : "breadcrumb.graphic.create";
            },
            showInSidebar: false,
            component: GraphicEditPage,
          },
          {
            id: 9013,
            menuId: 90,
            path: ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_LIST,
            title: "title.graphic.templateList",
            breadcrumbTitle: "breadcrumb.graphic.templateList",
            showInSidebar: false,
            component: GraphicTemplatePage,
            children: [
              {
                id: 9014,
                menuId: 90,
                path: ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_EDIT,
                title: "title.graphic.templateEdit",
                // breadcrumbTitle: "breadcrumb.graphic.templateEdit",
                getBreadcrumbTitle: ({ search }) => {
                  const grid = getSearchParamValue(search, "grid");
                  return grid !== null && grid !== ""
                    ? "breadcrumb.graphic.templateEdit"
                    : "breadcrumb.graphic.templateCreate";
                },
                showInSidebar: false,
                component: GraphicTemplateEditPage,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 100,
    path: ROUTES.DASHBOARD.CONTROL.ROOT,
    sidebarTitle: "sidebar.control.root",
    breadcrumbTitle: "breadcrumb.control.root",
    icon: Settings2Icon,
    showInSidebar: true,
    children: [
      {
        id: 10010,
        menuId: 100,
        path: ROUTES.DASHBOARD.CONTROL.SETTINGS,
        title: "title.control.settings",
        sidebarTitle: "sidebar.control.settings",
        breadcrumbTitle: "breadcrumb.control.settings",
        showInSidebar: true,
        component: ControlSettingsPage,
      },
    ],
  },
  {
    id: 110,
    path: ROUTES.DASHBOARD.SOLAR_VIEW_R.ROOT,
    sidebarTitle: "sidebar.solarViewR.root",
    breadcrumbTitle: "breadcrumb.solarViewR.root",
    icon: LucideSunMedium,
    showInSidebar: true,
    children: [
      {
        id: 11010,
        menuId: 110,
        path: ROUTES.DASHBOARD.SOLAR_VIEW_R.PCS_STATUS,
        title: "title.solarViewR.pcsStatus",
        sidebarTitle: "sidebar.solarViewR.pcsStatus",
        breadcrumbTitle: "breadcrumb.solarViewR.pcsStatus",
        showInSidebar: true,
        component: PcsStatusPage,
      },
    ],
  },
  {
    id: 998,
    path: ROUTES.DASHBOARD.ACCOUNT.ROOT,
    sidebarTitle: "sidebar.account.root",
    breadcrumbTitle: "breadcrumb.account.root",
    icon: UserCogIcon,
    showInSidebar: true,
    children: [
      {
        id: 99810,
        menuId: 998,
        path: ROUTES.DASHBOARD.ACCOUNT.SETTINGS,
        title: "title.account.settings",
        sidebarTitle: "sidebar.account.settings",
        breadcrumbTitle: "breadcrumb.account.settings",
        showInSidebar: true,
        component: AccountSettingsPage,
      },
    ],
  },
  {
    id: 999,
    path: ROUTES.DASHBOARD.UTILITY.ROOT,
    sidebarTitle: "sidebar.utility.root",
    breadcrumbTitle: "breadcrumb.utility.root",
    icon: LayoutGridIcon,
    showInSidebar: true,
    children: [
      {
        id: 99910,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.DEVICE_LIST,
        title: "title.utility.deviceSettings",
        sidebarTitle: "sidebar.utility.deviceSettings",
        breadcrumbTitle: "breadcrumb.utility.deviceSettings",
        showInSidebar: true,
        component: DeviceSettingsPage,
        children: [
          {
            id: 99911,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.DEVICE_EDIT,
            title: "title.utility.deviceEdit",
            getBreadcrumbTitle: ({ search }) => {
              const did = getSearchParamValue(search, "did");
              return did !== null && did !== ""
                ? "breadcrumb.utility.deviceEdit"
                : "breadcrumb.utility.deviceRegistration";
            },
            showInSidebar: false,
            component: DeviceEdit,
            children: [
              {
                id: 99913,
                menuId: 999,
                path: ROUTES.DASHBOARD.UTILITY.DEVICE_POINT_BATCH_EDIT,
                title: "title.utility.devicePointBatchEdit",
                breadcrumbTitle: "breadcrumb.utility.devicePointBatchEdit",
                showInSidebar: false,
                component: DevicePointBatchEditPage,
              },
            ],
          },
          {
            id: 99912,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.DEVICE_RESULT,
            title: "title.utility.deviceEdit",
            getBreadcrumbTitle: ({ search }) => {
              const did = getSearchParamValue(search, "did");
              return did !== null && did !== ""
                ? "breadcrumb.utility.deviceEdit"
                : "breadcrumb.utility.deviceRegistration";
            },
            showInSidebar: false,
            component: DeviceResultPage,
          },
        ],
      },
      {
        id: 99920,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.POINT_INFO,
        title: "title.utility.pointInfoList",
        sidebarTitle: "sidebar.utility.pointSettings",
        breadcrumbTitle: "breadcrumb.utility.pointInfoList",
        showInSidebar: true,
        component: PointsInfoPage,
        children: [
          {
            id: 99921,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT,
            title: "title.utility.pointInfoEdit",
            showInSidebar: false,
            component: PointInfoEditPage,
            getBreadcrumbTitle: ({ search }) => {
              const pid = getSearchParamValue(search, "pid");
              return pid !== null && pid !== ""
                ? "breadcrumb.utility.pointInfoUpdate"
                : "breadcrumb.utility.pointInfoRegister";
            },
          },
          {
            id: 99922,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT_COMPLETE,
            title: "title.utility.pointInfoEditComplete",
            sidebarTitle: "sidebar.utility.pointInfoEditComplete",
            breadcrumbTitle: "breadcrumb.utility.pointInfoEditComplete",
            showInSidebar: true,
            component: PointInfoEditCompletePage,
          },
        ],
      },
      {
        id: 99930,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.POINT_GROUP_LIST,
        title: "title.utility.pointGroupSettings",
        sidebarTitle: "sidebar.utility.pointGroupSettings",
        breadcrumbTitle: "breadcrumb.utility.pointGroup",
        showInSidebar: true,
        component: PointGroupSettingsPage,
        children: [
          {
            id: 99931,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT,
            title: "title.utility.pointGroupEdit",
            getBreadcrumbTitle: ({ search }) => {
              const gid = getSearchParamValue(search, "gid");
              return gid !== null && gid !== ""
                ? "breadcrumb.utility.pointGroupEdit"
                : "breadcrumb.utility.pointGroupCreate";
            },
            showInSidebar: false,
            component: PointGroupSettingsEditPage,
          },
          {
            id: 99932,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.POINT_GROUP_CONNECT,
            title: "title.utility.pointGroupConnect",
            sidebarTitle: "sidebar.utility.pointGroupConnect",
            breadcrumbTitle: "breadcrumb.utility.pointGroupConnect",
            showInSidebar: true,
            component: PointGroupConnectPage,
          },
        ],
      },
      {
        id: 99950,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.USER_LIST,
        title: "title.utility.userSettings",
        sidebarTitle: "sidebar.utility.userSettings",
        breadcrumbTitle: "breadcrumb.utility.userList",
        showInSidebar: true,
        component: UserListPage,
        children: [
          {
            id: 99951,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.USER_EDIT,
            getBreadcrumbTitle: ({ search }) => {
              const uid = getSearchParamValue(search, "uid");
              return uid !== null && uid !== ""
                ? "breadcrumb.utility.userUpdate"
                : "breadcrumb.utility.userCreate";
            },
            title: "title.utility.userUpdate",
            showInSidebar: false,
            component: UserEditPage,
          },
        ],
      },
      {
        id: 99960,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_LIST,
        title: "title.utility.surveillanceInfoList",
        sidebarTitle: "sidebar.utility.surveillanceInfoList",
        breadcrumbTitle: "breadcrumb.utility.surveillanceInfoList",
        showInSidebar: true,
        component: SurveillanceInfoListPage,
        children: [
          {
            id: 99961,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL,
            title: "title.utility.surveillanceInfoDetail",
            breadcrumbTitle: "breadcrumb.utility.surveillanceInfoDetail",
            showInSidebar: false,
            component: SurveillanceInfoDetailPage,
            children: [
              {
                id: 99962,
                menuId: 999,
                path: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO,
                getTitle: getSurveillanceTermPageTitle,
                breadcrumbTitle: "breadcrumb.utility.surveillanceTermInfo",
                showInSidebar: false,
                component: SurveillanceTermInfoPage,
                children: [
                  {
                    id: 99964,
                    menuId: 999,
                    getTitle: getSurveillanceControlPageTitle,
                    breadcrumbTitle: "breadcrumb.utility.surveillanceTermControlSetting",
                    path: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_CONTROL,
                    showInSidebar: false,
                    component: SurveillanceControlSettingPage,
                  },
                ],
              },
              {
                id: 99963,
                menuId: 999,
                getTitle: getSurveillanceInfoSettingPageTitle,
                breadcrumbTitle: "breadcrumb.utility.surveillanceInfoSetting",
                path: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_SETTING,
                showInSidebar: false,
                component: SurveillanceInfoSettingPage,
              },
            ],
          },
        ],
      },
      {
        id: 99970,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_LIST,
        title: "title.utility.monitoringControlSettings",
        sidebarTitle: "sidebar.utility.monitoringControlSettings",
        breadcrumbTitle: "breadcrumb.utility.monitoringControlSettings",
        showInSidebar: true,
        component: PointControlListPage,
        children: [
          {
            id: 99971,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL,
            title: "title.utility.controlListDetail",
            breadcrumbTitle: "breadcrumb.utility.controlListDetail",
            showInSidebar: false,
            component: PointControlDetailPage,
          },
        ],
      },
      {
        id: 99980,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.DATABASE_CONSTRUCTION,
        title: "title.utility.databaseConstruction",
        sidebarTitle: "sidebar.utility.databaseConstruction",
        breadcrumbTitle: "breadcrumb.utility.databaseConstruction",
        showInSidebar: true,
        component: DatabaseConstructionPage,
      },

      {
        id: 99990,
        menuId: 999,
        path: ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_LIST,
        title: "title.utility.cyclePatternList",
        sidebarTitle: "sidebar.utility.cyclePatternSettings",
        breadcrumbTitle: "breadcrumb.utility.cyclePatternList",
        showInSidebar: true,
        component: CyclePatternListPage,
        children: [
          {
            id: 99991,
            menuId: 999,
            path: ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_EDIT,
            getBreadcrumbTitle: ({ search }) => {
              const cid = getSearchParamValue(search, "cid");
              return cid !== null && cid !== ""
                ? "breadcrumb.utility.cyclePatternEdit"
                : "breadcrumb.utility.cyclePatternCreate";
            },
            showInSidebar: false,
            component: CyclePatternEditPage,
          },
        ],
      },
    ],
  },
];

/**
 * Auth routes configuration
 */
export const authRouteConfig: RouteConfig[] = [
  {
    id: -1,
    path: ROUTES.AUTH.LOGIN,
    showInSidebar: false,
    component: LoginPage,
  },
];

/**
 * Popup routes configuration
 * The Id field is synchronized with the Database. Please do not make arbitrary changes
 */
export const popupRouteConfig: RouteConfig[] = [
  {
    id: 10020,
    menuId: 100,
    path: ROUTES.DASHBOARD.CONTROL.SETTINGS_POPUP,
    title: "title.control.settingsPopup",
    showInSidebar: false,
    component: ControlSettingsPopupPage,
  },
  {
    id: 6011,
    menuId: 60,
    path: ROUTES.DASHBOARD.ALARM.POPUP,
    title: "title.alarm.popup",
    showInSidebar: false,
    component: AlertPopupPage,
  },
];

const buildRouteTitleKeyById = (routes: RouteConfig[], acc: Record<number, string> = {}) => {
  routes.forEach((route) => {
    acc[route.id] = route.title ?? "";
    if (route.children && route.children.length > 0) {
      buildRouteTitleKeyById(route.children, acc);
    }
  });
  return acc;
};

/**
 * Lookup table for converting backend `menuId/menuItemId` -> i18n title key.
 *
 * Notes:
 * - RouteConfig.id is the contract with backend (see RouteConfig docs)
 * - Keys are the i18n keys (e.g. "title.simpleGraph.simpleDemand")
 */
export const ROUTE_TITLE_KEY_BY_MENU_ITEM_ID: Record<number, string> =
  buildRouteTitleKeyById(dashboardRouteConfig);

/**
 * Default route
 * The route to redirect to when the user is not logged in
 */
export const DEFAULT_ROUTE = ROUTES.DASHBOARD.ACCOUNT.SETTINGS;

/**
 * Auto-generated routes
 * - Dashboard routes
 * - Auth routes
 * - Popup routes
 */
export const dashboardRoutes: RouteObject[] = generateRoutes(dashboardRouteConfig);
export const authRoutes: RouteObject[] = generateRoutes(authRouteConfig);
export const popupRoutes: RouteObject[] = generateRoutes(popupRouteConfig);

"use client";

import type { ReactNode } from "react";
import { App as AntApp, ConfigProvider, theme, type ThemeConfig } from "antd";

const antTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  cssVar: {
    key: "cercle1000"
  },
  token: {
    borderRadius: 16,
    colorBgBase: "#0a0f1a",
    colorBgContainer: "rgba(19, 26, 40, 0.92)",
    colorBgElevated: "rgba(17, 24, 39, 0.98)",
    colorBorder: "rgba(255, 255, 255, 0.12)",
    colorError: "#f87171",
    colorInfo: "#69b5ff",
    colorPrimary: "#ffc857",
    colorSuccess: "#10b981",
    colorText: "rgba(255, 255, 255, 0.94)",
    colorTextSecondary: "rgba(255, 255, 255, 0.72)",
    colorWarning: "#ffb54a",
    controlHeight: 44,
    fontFamily: 'var(--font-inter), "Inter", sans-serif'
  },
  components: {
    Button: {
      borderRadius: 999,
      contentFontSize: 16,
      contentFontSizeLG: 16,
      contentFontSizeSM: 14,
      controlHeight: 44,
      controlHeightLG: 52,
      controlHeightSM: 38,
      fontWeight: 600,
      primaryShadow: "0 0 28px rgba(255, 200, 87, 0.18)"
    },
    Card: {
      borderRadiusLG: 24
    },
    Checkbox: {
      borderRadiusSM: 6,
      colorPrimary: "#ffc857"
    },
    Avatar: {
      containerSize: 44,
      containerSizeLG: 56,
      containerSizeSM: 36
    },
    Input: {
      activeBorderColor: "rgba(255, 200, 87, 0.62)",
      colorBgContainer: "rgba(5, 5, 9, 0.66)",
      colorBorder: "rgba(245, 240, 232, 0.12)",
      colorTextPlaceholder: "rgba(255, 255, 255, 0.45)",
      hoverBorderColor: "rgba(255, 255, 255, 0.18)"
    },
    Progress: {
      circleTextColor: "rgba(255, 255, 255, 0.94)",
      defaultColor: "#ffc857",
      lineBorderRadius: 999,
      remainingColor: "rgba(255, 255, 255, 0.08)"
    },
    Select: {
      activeBorderColor: "rgba(255, 200, 87, 0.62)",
      borderRadius: 16,
      colorBgContainer: "rgba(5, 5, 9, 0.66)",
      colorBorder: "rgba(245, 240, 232, 0.12)",
      colorTextPlaceholder: "rgba(255, 255, 255, 0.45)",
      controlHeight: 52,
      hoverBorderColor: "rgba(255, 255, 255, 0.18)",
      optionSelectedBg: "rgba(255, 200, 87, 0.12)"
    },
    Tag: {
      borderRadiusSM: 999,
      colorBorder: "rgba(255, 255, 255, 0.08)",
      defaultBg: "rgba(255, 255, 255, 0.04)",
      defaultColor: "rgba(255, 255, 255, 0.72)",
      fontSizeSM: 12
    }
  }
};

export function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider theme={antTheme}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}

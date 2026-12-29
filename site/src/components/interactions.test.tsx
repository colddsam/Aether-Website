// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CliCommandBuilder } from "./CliCommandBuilder";
import { CodeBlock } from "./CodeBlock";
import { DocsInlineSearch } from "./DocsInlineSearch";
import { DocsSearchModal } from "./DocsSearchModal";
import { HostReadinessAdvisor } from "./HostReadinessAdvisor";
import { InteractiveEditorSchematic } from "./InteractiveEditorSchematic";
import { McpToolExplorer } from "./McpToolExplorer";
import { PlatformDownloadSelector } from "./PlatformDownloadSelector";
import { RendererTierTabs } from "./RendererTierTabs";
import { RhaiScriptPlayground } from "./RhaiScriptPlayground";
import { SiteHeader } from "./SiteHeader";
import { StudioKeymapExplorer } from "./StudioKeymapExplorer";
import { WorkflowStudio } from "./WorkflowStudio";
import { parseGitHubRelease } from "@/lib/releases";

const pushMock = vi.fn();
const replaceMock = vi.fn();
let mockPresetParam: string | null = null;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
  usePathname: () => "/",
  useSearchParams: () => ({
    get: (key: string) => (key === "preset" ? mockPresetParam : null),
  }),
}));

afterEach(() => {
  cleanup();
  pushMock.mockReset();
  replaceMock.mockReset();
  mockPresetParam = null;
});

describe("UI interaction, workflow studio, and interactive docs verification", () => {
  it("renders active verified download link when asset matches and unavailable fallback when missing", () => {
    const releaseWithWindowsOnly = parseGitHubRelease({
      tag_name: "v0.1.0",
      name: "Aether Engine v0.1.0",
      published_at: "2026-12-29T04:17:20Z",
      html_url: "https://github.com/colddsam/Aether/releases/tag/v0.1.0",
      body: "",
      assets: [
        {
          name: "aether-windows-x86_64.zip",
          size: 38_797_312,
          browser_download_url:
            "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-windows-x86_64.zip",
        },
      ],
    });

    render(
      <PlatformDownloadSelector
        release={releaseWithWindowsOnly}
        releasesPageUrl="https://github.com/colddsam/Aether/releases"
      />
    );

    const winDownload = screen.getByRole("link", {
      name: /Download for Windows/i,
    });
    expect(winDownload.getAttribute("href")).toBe(
      "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-windows-x86_64.zip"
    );
    expect(screen.getByText("37.0 MB")).toBeDefined();

    const windowsTab = screen.getByRole("tab", { name: /Windows/i });
    fireEvent.keyDown(windowsTab, { key: "ArrowRight" });

    const linuxTab = screen.getByRole("tab", { name: /Linux/i });
    expect(linuxTab.getAttribute("aria-selected")).toBe("true");
    expect(
      screen.getByText(/No prebuilt Linux binary package attached/i)
    ).toBeDefined();
    expect(
      screen.getByRole("link", { name: /Source code \(\.zip\) — v0\.1\.0/i })
    ).toBeDefined();
  });

  it("handles completely empty release assets[] honestly without fake download buttons", () => {
    const emptyAssetsRelease = parseGitHubRelease({
      tag_name: "v0.1.0",
      name: "Aether Engine v0.1.0",
      published_at: "2026-12-29T04:17:20Z",
      html_url: "https://github.com/colddsam/Aether/releases/tag/v0.1.0",
      body: "",
      assets: [],
    });

    render(
      <PlatformDownloadSelector
        release={emptyAssetsRelease}
        releasesPageUrl="https://github.com/colddsam/Aether/releases"
      />
    );

    expect(screen.getByText(/Prebuilt binary unavailable/i)).toBeDefined();
    expect(
      screen.getByRole("link", { name: /Build from Source \(Windows\)/i })
    ).toBeDefined();
    expect(
      screen.queryByRole("link", { name: /Download for Windows/i })
    ).toBeNull();
  });

  it("copies exact code snippet and announces Copied state accessibly", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: { writeText },
    });

    const snippet = "cargo run --release -p aether_editor";
    render(<CodeBlock title="Run editor" language="sh" code={snippet} />);

    const copyBtn = screen.getByRole("button", { name: /Copy code snippet/i });
    fireEvent.click(copyBtn);

    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(snippet);
      expect(screen.getByText("Copied")).toBeDefined();
      expect(screen.getByRole("status").textContent).toContain(
        "Copied code snippet to clipboard"
      );
    });
  });

  it("searches published docs inline and via keyboard modal navigation", () => {
    render(<DocsInlineSearch />);
    const inlineInput = screen.getByRole("searchbox", {
      name: /Filter documentation topics/i,
    });
    fireEvent.change(inlineInput, { target: { value: "Rg32Uint" } });

    const matchLink = screen
      .getAllByRole("link")
      .find((el) =>
        el
          .getAttribute("href")
          ?.startsWith("/docs/rendering/tiers-and-capabilities")
      );
    expect(matchLink).toBeDefined();

    const onClose = vi.fn();
    render(<DocsSearchModal open={true} onClose={onClose} />);
    const modalInput = screen.getByRole("searchbox", {
      name: /Search published documentation/i,
    });
    fireEvent.change(modalInput, { target: { value: "--mcp-http" } });
    fireEvent.keyDown(modalInput, { key: "Enter" });

    expect(pushMock).toHaveBeenCalledTimes(1);
    expect(pushMock.mock.calls[0][0]).toContain("/docs/");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("steps nodes, switches blueprints, and inspects documentation links in WorkflowStudio", () => {
    mockPresetParam = "render-graph";
    render(<WorkflowStudio />);

    expect(
      screen.getByText(
        /Tiered GPU-Driven RenderGraph, Visibility Buffer & 3DGS/i
      )
    ).toBeDefined();
    expect(screen.getByText("Node 1/6")).toBeDefined();

    const nextNodeBtn = screen.getByRole("button", {
      name: /Select next workflow node/i,
    });
    fireEvent.click(nextNodeBtn);
    expect(screen.getByText("Node 2/6")).toBeDefined();

    // Switch blueprint tab
    const mcpTab = screen.getByRole("tab", { name: /Local MCP Loop/i });
    fireEvent.click(mcpTab);
    expect(replaceMock).toHaveBeenCalledWith(
      "/workflows?preset=mcp-automation",
      { scroll: false }
    );
  });

  it("operates interactive docs widgets: CLI composer, MCP inspector, Studio keymap, Rhai playground, and Host advisor", () => {
    render(<CliCommandBuilder defaultMode="build" />);
    const targetSelect = screen.getByLabelText(/Export Platform/i);
    fireEvent.change(targetSelect, { target: { value: "android-apk" } });
    expect(screen.getByText(/Debug-signed APK only/i)).toBeDefined();

    const testTab = screen.getByRole("tab", { name: /aether test/i });
    fireEvent.click(testTab);
    expect(
      screen.getByText(/Pass Thresholds for Selected Devices/i)
    ).toBeDefined();

    cleanup();
    render(<McpToolExplorer />);
    const filterBox = screen.getByRole("searchbox", {
      name: /Filter 17 MCP tools/i,
    });
    fireEvent.change(filterBox, { target: { value: "viewport_capture" } });
    expect(screen.getByText(/fov_y_degrees/i)).toBeDefined();

    cleanup();
    render(<StudioKeymapExplorer />);
    fireEvent.click(screen.getByRole("button", { name: /Ctrl\+B \/ Ctrl\+R/i }));
    expect(
      screen.getByText(/Mouse scroll wheel adjusts bevel segments/i)
    ).toBeDefined();

    cleanup();
    render(<RhaiScriptPlayground />);
    fireEvent.click(screen.getByRole("tab", { name: /Camera\.rhai/i }));
    expect(screen.getByText(/Third-person camera follow/i)).toBeDefined();

    cleanup();
    render(<HostReadinessAdvisor />);
    fireEvent.click(screen.getByRole("tab", { name: /Linux/i }));
    expect(screen.getByText(/libasound2-dev/i)).toBeDefined();
  });

  it("switches InteractiveEditorSchematic modes, RendererTierTabs, and mobile header menu", () => {
    render(<InteractiveEditorSchematic />);
    const studioTab = screen.getByRole("tab", { name: /3D Studio Mode/i });
    fireEvent.click(studioTab);
    expect(studioTab.getAttribute("aria-selected")).toBe("true");

    const uvButton = screen.getByRole("button", { name: /UV editor/i });
    fireEvent.click(uvButton);
    expect(
      screen.getByText("crates/aether_ui/src/studio/uv_editor.rs")
    ).toBeDefined();

    render(<RendererTierTabs />);
    const tier2Tab = screen.getByRole("tab", { name: /RenderTier 2/i });
    fireEvent.keyDown(tier2Tab, { key: "ArrowRight" });
    const tier0Tab = screen.getByRole("tab", { name: /RenderTier 0/i });
    expect(tier0Tab.getAttribute("aria-selected")).toBe("true");

    render(<SiteHeader />);
    const openBtn = screen.getByRole("button", { name: /Open menu/i });
    fireEvent.click(openBtn);
    expect(
      screen.getByRole("button", { name: /Close menu/i }).getAttribute(
        "aria-expanded"
      )
    ).toBe("true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.getByRole("button", { name: /Open menu/i }).getAttribute(
        "aria-expanded"
      )
    ).toBe("false");
  });
});

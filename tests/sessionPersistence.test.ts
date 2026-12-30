import { describe, expect, it } from "vitest";
import {
  initialWorkspaceState,
  parseSessionState,
  serializeSessionState,
  workspaceReducer,
} from "@/components/ScopeProvider";
import { instantiateSampleAnalysis, SAMPLE_PRESETS } from "@/lib/sampleData";

describe("ScopeProvider session persistence and reset", () => {
  it("starts with an empty inputText and clears old analysis when START_ANALYZE begins", () => {
    expect(initialWorkspaceState.inputText).toBe("");
    const sample = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    const withSample = workspaceReducer(initialWorkspaceState, {
      type: "ANALYZE_SUCCESS",
      analysis: sample,
    });
    expect(withSample.analysis).not.toBeNull();

    const startedNew = workspaceReducer(withSample, { type: "START_ANALYZE" });
    expect(startedNew.isAnalyzing).toBe(true);
    expect(startedNew.analysis).toBeNull();
  });

  it("serializes and restores workspace state including analysis, brief edits, reply, tone, and channel", () => {
    const sample = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    let state = workspaceReducer(initialWorkspaceState, {
      type: "ANALYZE_SUCCESS",
      analysis: sample,
    });
    state = workspaceReducer(state, {
      type: "EDIT_BRIEF_FIELD",
      field: "budget",
      value: "Custom budget edit",
    });
    state = workspaceReducer(state, {
      type: "SET_REPLY_TEXT",
      text: "We need it in 3 weeks",
    });
    state = workspaceReducer(state, { type: "SET_TONE", tone: "formal" });
    state = workspaceReducer(state, { type: "SET_CHANNEL", channel: "chat" });

    const serialized = serializeSessionState(state);
    const parsed = parseSessionState(serialized);

    expect(parsed).not.toBeNull();
    expect(parsed?.tone).toBe("formal");
    expect(parsed?.channel).toBe("chat");
    expect(parsed?.replyText).toBe("We need it in 3 weeks");
    expect(parsed?.analysis?.brief.budget).toBe("Custom budget edit");
    expect(parsed?.analysis?.userEditedFields.budget).toBe(true);
  });

  it("handles corrupt or empty sessionStorage payloads safely", () => {
    expect(parseSessionState(null)).toBeNull();
    expect(parseSessionState("{bad json")).toBeNull();
    expect(parseSessionState("123")).toBeNull();
  });

  it("clears work cleanly on RESET_SESSION (Start over)", () => {
    const sample = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    let state = workspaceReducer(initialWorkspaceState, {
      type: "ANALYZE_SUCCESS",
      analysis: sample,
    });
    state = workspaceReducer(state, { type: "SET_TONE", tone: "formal" });
    state = workspaceReducer(state, { type: "RESET_SESSION" });

    expect(state.analysis).toBeNull();
    expect(state.tone).toBe("friendly");
    expect(state.channel).toBe("email");
    expect(state.replyText).toBe("");
  });
});

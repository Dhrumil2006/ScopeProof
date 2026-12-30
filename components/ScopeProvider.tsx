"use client";

import { Check } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import { buildBriefFromPoints } from "@/lib/briefFields";
import type {
  AnalysisData,
  BriefFieldKey,
  ContradictionFlag,
  PointLabel,
  ProjectTemplate,
  QuestionChannel,
  QuestionTone,
  ScopeCategory,
  ScopePoint,
  VagueWordItem,
} from "@/types";

export const SESSION_STORAGE_KEY = "scopeproof-session-v1";

export interface WorkspaceState {
  inputText: string;
  template: ProjectTemplate;
  isAnalyzing: boolean;
  error: string | null;
  replyText: string;
  isUpdatingReply: boolean;
  replyError: string | null;
  analysis: AnalysisData | null;
  categoryFilter: ScopeCategory | "all";
  labelFilter: PointLabel | "all";
  labelWarningPointId: string | null;
  tone: QuestionTone;
  channel: QuestionChannel;
}

export type WorkspaceAction =
  | { type: "HYDRATE_SESSION"; payload: Partial<WorkspaceState> }
  | { type: "RESET_SESSION" }
  | { type: "SET_INPUT_TEXT"; text: string }
  | { type: "SET_TEMPLATE"; template: ProjectTemplate }
  | { type: "START_ANALYZE" }
  | { type: "ANALYZE_SUCCESS"; analysis: AnalysisData }
  | { type: "ANALYZE_ERROR"; error: string }
  | { type: "LOAD_SAMPLE_DATA"; analysis: AnalysisData }
  | { type: "SELECT_POINT"; point: ScopePoint }
  | {
      type: "HIGHLIGHT_SPAN";
      id: string;
      sourceKind: "initial" | "reply";
      start: number;
      end: number;
      quote: string;
    }
  | { type: "CHANGE_POINT_LABEL"; pointId: string; nextLabel: PointLabel }
  | { type: "SET_VAGUE_OPTION"; vagueId: string; optionIndex: 0 | 1 | null }
  | { type: "SET_VAGUE_CUSTOM"; vagueId: string; customMeaning: string }
  | { type: "SET_REPLY_TEXT"; text: string }
  | { type: "START_REPLY_UPDATE" }
  | { type: "REPLY_UPDATE_SUCCESS"; analysis: AnalysisData }
  | { type: "REPLY_UPDATE_ERROR"; error: string }
  | {
      type: "RESOLVE_CONFLICT";
      conflictId: string;
      decision: "keep_user" | "accept_reply";
    }
  | { type: "EDIT_BRIEF_FIELD"; field: BriefFieldKey; value: string }
  | { type: "RESET_BRIEF_FIELD"; field: BriefFieldKey }
  | { type: "SET_CATEGORY_FILTER"; category: ScopeCategory | "all" }
  | { type: "SET_LABEL_FILTER"; label: PointLabel | "all" }
  | { type: "SET_TONE"; tone: QuestionTone }
  | { type: "SET_CHANNEL"; channel: QuestionChannel };

export const initialWorkspaceState: WorkspaceState = {
  inputText: "",
  template: "website",
  isAnalyzing: false,
  error: null,
  replyText: "",
  isUpdatingReply: false,
  replyError: null,
  analysis: null,
  categoryFilter: "all",
  labelFilter: "all",
  labelWarningPointId: null,
  tone: "friendly",
  channel: "email",
};

export interface PersistedSessionShape {
  inputText: string;
  template: ProjectTemplate;
  replyText: string;
  analysis: AnalysisData | null;
  tone: QuestionTone;
  channel: QuestionChannel;
}

export function serializeSessionState(state: WorkspaceState): string {
  const payload: PersistedSessionShape = {
    inputText: state.inputText,
    template: state.template,
    replyText: state.replyText,
    analysis: state.analysis,
    tone: state.tone,
    channel: state.channel,
  };
  return JSON.stringify(payload);
}

export function parseSessionState(
  raw: string | null
): Partial<WorkspaceState> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedSessionShape>;
    if (!parsed || typeof parsed !== "object") return null;

    const validTemplates: ProjectTemplate[] = [
      "general",
      "website",
      "mobile-app",
      "design-job",
    ];
    const validTones: QuestionTone[] = ["friendly", "formal"];
    const validChannels: QuestionChannel[] = ["email", "chat"];

    return {
      inputText:
        typeof parsed.inputText === "string"
          ? parsed.inputText
          : initialWorkspaceState.inputText,
      template:
        parsed.template && validTemplates.includes(parsed.template)
          ? parsed.template
          : initialWorkspaceState.template,
      replyText: typeof parsed.replyText === "string" ? parsed.replyText : "",
      analysis:
        parsed.analysis &&
        typeof parsed.analysis === "object" &&
        Array.isArray(parsed.analysis.points) &&
        parsed.analysis.brief &&
        typeof parsed.analysis.brief === "object" &&
        "content" in parsed.analysis.brief &&
        "budget" in parsed.analysis.brief
          ? parsed.analysis
          : null,
      tone:
        parsed.tone && validTones.includes(parsed.tone)
          ? parsed.tone
          : "friendly",
      channel:
        parsed.channel && validChannels.includes(parsed.channel)
          ? parsed.channel
          : "email",
    };
  } catch {
    return null;
  }
}

export function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction
): WorkspaceState {
  switch (action.type) {
    case "HYDRATE_SESSION":
      return {
        ...state,
        ...action.payload,
        isAnalyzing: false,
        isUpdatingReply: false,
        error: null,
        replyError: null,
      };

    case "RESET_SESSION":
      return {
        ...initialWorkspaceState,
      };

    case "SET_INPUT_TEXT":
      return { ...state, inputText: action.text, error: null };

    case "SET_TEMPLATE":
      return { ...state, template: action.template };

    case "START_ANALYZE":
      return {
        ...state,
        isAnalyzing: true,
        error: null,
        analysis: null,
        replyText: "",
        replyError: null,
        categoryFilter: "all",
        labelFilter: "all",
        labelWarningPointId: null,
      };

    case "ANALYZE_SUCCESS":
      return {
        ...state,
        isAnalyzing: false,
        error: null,
        replyText: "",
        replyError: null,
        analysis: action.analysis,
        categoryFilter: "all",
        labelFilter: "all",
        labelWarningPointId: null,
      };

    case "ANALYZE_ERROR":
      return {
        ...state,
        isAnalyzing: false,
        error: action.error,
      };

    case "LOAD_SAMPLE_DATA": {
      return {
        ...state,
        inputText: action.analysis.sourceText,
        template: action.analysis.template,
        isAnalyzing: false,
        error: null,
        replyText: "",
        replyError: null,
        analysis: action.analysis,
        categoryFilter: "all",
        labelFilter: "all",
        labelWarningPointId: null,
      };
    }

    case "SELECT_POINT": {
      if (!state.analysis) return state;
      const p = action.point;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          selectedPointId: p.id,
          activeQuoteHighlight:
            p.quoteVerified &&
            p.matchStart !== null &&
            p.matchEnd !== null &&
            p.quote
              ? {
                  pointId: p.id,
                  sourceKind: p.sourceKind,
                  start: p.matchStart,
                  end: p.matchEnd,
                  quote: p.quote,
                }
              : null,
        },
      };
    }

    case "HIGHLIGHT_SPAN": {
      if (!state.analysis) return state;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          selectedPointId: action.id,
          activeQuoteHighlight: {
            pointId: action.id,
            sourceKind: action.sourceKind,
            start: action.start,
            end: action.end,
            quote: action.quote,
          },
        },
      };
    }

    case "CHANGE_POINT_LABEL": {
      if (!state.analysis) return state;
      const target = state.analysis.points.find((p) => p.id === action.pointId);
      if (!target) return state;

      if (action.nextLabel === "Confirmed" && !target.quoteVerified) {
        return {
          ...state,
          labelWarningPointId: action.pointId,
        };
      }

      const nextPoints = state.analysis.points.map((p) =>
        p.id === action.pointId ? { ...p, label: action.nextLabel } : p
      );

      const rebuiltBrief = buildBriefFromPoints(nextPoints);
      const nextBrief = { ...state.analysis.brief };
      (Object.keys(rebuiltBrief) as BriefFieldKey[]).forEach((field) => {
        if (!state.analysis?.userEditedFields[field]) {
          nextBrief[field] = rebuiltBrief[field];
        }
      });

      return {
        ...state,
        labelWarningPointId: null,
        analysis: {
          ...state.analysis,
          points: nextPoints,
          brief: nextBrief,
        },
      };
    }

    case "SET_VAGUE_OPTION": {
      if (!state.analysis) return state;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          vagueWords: state.analysis.vagueWords.map((v) =>
            v.id === action.vagueId
              ? {
                  ...v,
                  selectedOptionIndex: action.optionIndex,
                  resolvedByClient: false,
                }
              : v
          ),
        },
      };
    }

    case "SET_VAGUE_CUSTOM": {
      if (!state.analysis) return state;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          vagueWords: state.analysis.vagueWords.map((v) =>
            v.id === action.vagueId
              ? {
                  ...v,
                  customMeaning: action.customMeaning,
                  resolvedByClient: false,
                }
              : v
          ),
        },
      };
    }

    case "SET_REPLY_TEXT":
      return { ...state, replyText: action.text, replyError: null };

    case "START_REPLY_UPDATE":
      return { ...state, isUpdatingReply: true, replyError: null };

    case "REPLY_UPDATE_SUCCESS":
      return {
        ...state,
        isUpdatingReply: false,
        replyError: null,
        replyText: "",
        analysis: action.analysis,
      };

    case "REPLY_UPDATE_ERROR":
      return {
        ...state,
        isUpdatingReply: false,
        replyError: action.error,
      };

    case "RESOLVE_CONFLICT": {
      if (!state.analysis) return state;
      const conflict = state.analysis.pendingConflicts.find(
        (c) => c.id === action.conflictId
      );
      if (!conflict) return state;

      const nextBrief = { ...state.analysis.brief };
      const nextEdited = { ...state.analysis.userEditedFields };

      if (action.decision === "accept_reply") {
        nextBrief[conflict.field] = conflict.proposedValue;
        delete nextEdited[conflict.field];
      }

      return {
        ...state,
        analysis: {
          ...state.analysis,
          brief: nextBrief,
          userEditedFields: nextEdited,
          pendingConflicts: state.analysis.pendingConflicts.map((c) =>
            c.id === action.conflictId ? { ...c, resolved: true } : c
          ),
        },
      };
    }

    case "EDIT_BRIEF_FIELD": {
      if (!state.analysis) return state;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          brief: {
            ...state.analysis.brief,
            [action.field]: action.value,
          },
          userEditedFields: {
            ...state.analysis.userEditedFields,
            [action.field]: true,
          },
        },
      };
    }

    case "RESET_BRIEF_FIELD": {
      if (!state.analysis) return state;
      const rebuilt = buildBriefFromPoints(state.analysis.points);
      const nextUserEdited = { ...state.analysis.userEditedFields };
      delete nextUserEdited[action.field];
      return {
        ...state,
        analysis: {
          ...state.analysis,
          brief: {
            ...state.analysis.brief,
            [action.field]: rebuilt[action.field],
          },
          userEditedFields: nextUserEdited,
        },
      };
    }

    case "SET_CATEGORY_FILTER":
      return { ...state, categoryFilter: action.category };

    case "SET_LABEL_FILTER":
      return { ...state, labelFilter: action.label };

    case "SET_TONE":
      return { ...state, tone: action.tone };

    case "SET_CHANNEL":
      return { ...state, channel: action.channel };

    default:
      return state;
  }
}

interface ScopeContextValue {
  state: WorkspaceState;
  isHydrated: boolean;
  dispatch: React.Dispatch<WorkspaceAction>;
  analyzeRequest: () => Promise<boolean>;
  applyReply: () => Promise<boolean>;
  loadSample: (presetId?: string) => Promise<void>;
  startOver: () => void;
  highlightVagueWord: (item: VagueWordItem) => void;
  highlightContradiction: (c: ContradictionFlag) => Promise<void>;
  showToast: (msg: string) => void;
}

const ScopeContext = createContext<ScopeContextValue | null>(null);

export function ScopeProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = parseSessionState(
        window.sessionStorage.getItem(SESSION_STORAGE_KEY)
      );
      if (saved) {
        dispatch({ type: "HYDRATE_SESSION", payload: saved });
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        serializeSessionState(state)
      );
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, [
    isHydrated,
    state.inputText,
    state.template,
    state.replyText,
    state.analysis,
    state.tone,
    state.channel,
    state,
  ]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const analyzeRequest = useCallback(async (): Promise<boolean> => {
    dispatch({ type: "START_ANALYZE" });
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: state.inputText,
          template: state.template,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.analysis) {
        dispatch({
          type: "ANALYZE_ERROR",
          error:
            json.error ||
            "Could not analyze this request. Your text is safe—please try again.",
        });
        return false;
      }
      dispatch({ type: "ANALYZE_SUCCESS", analysis: json.analysis });
      showToast("Scope verified — review points ready");
      return true;
    } catch {
      dispatch({
        type: "ANALYZE_ERROR",
        error:
          "Network error while checking scope. Your text was kept—please retry.",
      });
      return false;
    }
  }, [state.inputText, state.template, showToast]);

  const applyReply = useCallback(async (): Promise<boolean> => {
    if (!state.analysis) return false;
    const replyText = state.replyText.trim();
    if (replyText.length < 3) return false;

    dispatch({ type: "START_REPLY_UPDATE" });

    if (state.analysis.isDemo) {
      const [{ buildDemoReplyPayload }, { applyReplyUpdate }] = await Promise.all(
        [import("@/lib/sampleData"), import("@/lib/mergeReply")]
      );
      const aiUpdate = buildDemoReplyPayload(state.analysis, replyText);
      const merged = applyReplyUpdate({
        current: state.analysis,
        replyText,
        aiUpdate,
      });
      dispatch({
        type: "REPLY_UPDATE_SUCCESS",
        analysis: merged.updatedAnalysis,
      });
      showToast("Brief updated from sample reply");
      return true;
    }

    try {
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          replyText,
          currentAnalysis: state.analysis,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.updatedAnalysis) {
        dispatch({
          type: "REPLY_UPDATE_ERROR",
          error:
            json.error ||
            "Could not process the client reply. Your reply text is kept—please retry.",
        });
        return false;
      }
      dispatch({
        type: "REPLY_UPDATE_SUCCESS",
        analysis: json.updatedAnalysis,
      });
      showToast("Brief updated from client reply");
      return true;
    } catch {
      dispatch({
        type: "REPLY_UPDATE_ERROR",
        error:
          "Network error while updating from reply. Your reply text was kept—please retry.",
      });
      return false;
    }
  }, [state.analysis, state.replyText, showToast]);

  const loadSample = useCallback(async (presetId = "bakery-en") => {
    const { instantiateSampleAnalysis, SAMPLE_PRESETS } = await import(
      "@/lib/sampleData"
    );
    const preset =
      SAMPLE_PRESETS.find((p) => p.id === presetId) ?? SAMPLE_PRESETS[0];
    const analysis = instantiateSampleAnalysis(preset);
    dispatch({ type: "LOAD_SAMPLE_DATA", analysis });
  }, []);

  const startOver = useCallback(() => {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    dispatch({ type: "RESET_SESSION" });
    showToast("Started over — temporary session cleared");
  }, [showToast]);

  const highlightVagueWord = useCallback((item: VagueWordItem) => {
    if (item.matchStart !== null && item.matchEnd !== null) {
      dispatch({
        type: "HIGHLIGHT_SPAN",
        id: item.pointId ?? item.id,
        sourceKind: "initial",
        start: item.matchStart,
        end: item.matchEnd,
        quote: item.quote,
      });
    }
  }, []);

  const highlightContradiction = useCallback(
    async (c: ContradictionFlag) => {
      if (!state.analysis) return;
      const { verifyQuoteInText } = await import("@/lib/verifyQuotes");
      const latestReply =
        state.analysis.replyHistory[state.analysis.replyHistory.length - 1];
      if (latestReply && c.newQuote) {
        const match = verifyQuoteInText(latestReply.replyText, c.newQuote);
        if (
          match.verified &&
          match.matchStart !== null &&
          match.matchEnd !== null
        ) {
          dispatch({
            type: "HIGHLIGHT_SPAN",
            id: c.id,
            sourceKind: "reply",
            start: match.matchStart,
            end: match.matchEnd,
            quote: match.matchedText ?? c.newQuote,
          });
          return;
        }
      }
      if (c.previousQuote) {
        const match = verifyQuoteInText(
          state.analysis.sourceText,
          c.previousQuote
        );
        if (
          match.verified &&
          match.matchStart !== null &&
          match.matchEnd !== null
        ) {
          dispatch({
            type: "HIGHLIGHT_SPAN",
            id: c.id,
            sourceKind: "initial",
            start: match.matchStart,
            end: match.matchEnd,
            quote: match.matchedText ?? c.previousQuote,
          });
        }
      }
    },
    [state.analysis]
  );

  return (
    <ScopeContext.Provider
      value={{
        state,
        isHydrated,
        dispatch,
        analyzeRequest,
        applyReply,
        loadSample,
        startOver,
        highlightVagueWord,
        highlightContradiction,
        showToast,
      }}
    >
      {children}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-enter card-elevated fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-2xl bg-[#16324F] px-4 py-2.5 text-xs font-semibold text-white dark:bg-[#0F766E]"
        >
          <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}
    </ScopeContext.Provider>
  );
}

export function useScope() {
  const ctx = useContext(ScopeContext);
  if (!ctx) {
    throw new Error("useScope must be used inside ScopeProvider");
  }
  return ctx;
}

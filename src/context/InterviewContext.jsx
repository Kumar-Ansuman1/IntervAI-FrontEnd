import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "intervai-interview-v1";

const initialState = {
  resumeProcessed: false,
  resumeData: null,
  candidateName: "",
  selectedSkills: [],
  maximumQuestions: 8,
  maximumQuestionsPerSkill: 3,
  interviewStarted: false,
  interviewFinished: false,
  interviewId: null,
  currentQuestion: null,
  currentQuestionNumber: 0,
  history: [],
  latestAnalysis: null,
  latestDecision: null,
  answerDrafts: {},
};

function getStoredState() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? { ...initialState, ...JSON.parse(stored) } : initialState;
  } catch {
    return initialState;
  }
}

const InterviewContext = createContext(null);

export function InterviewProvider({ children }) {
  const [state, setState] = useState(getStoredState);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateState = (updates) => {
    setState((current) => ({
      ...current,
      ...(typeof updates === "function" ? updates(current) : updates),
    }));
  };

  const setResumeProfile = (resumeData) => {
    updateState({
      resumeProcessed: true,
      resumeData,
      candidateName: resumeData.name || "Candidate",
      selectedSkills: [...(resumeData.skills || [])],
      interviewStarted: false,
      interviewFinished: false,
      interviewId: null,
      currentQuestion: null,
      currentQuestionNumber: 0,
      history: [],
      latestAnalysis: null,
      latestDecision: null,
      answerDrafts: {},
    });
  };

  const beginInterview = (result) => {
    updateState({
      interviewStarted: true,
      interviewFinished: Boolean(result.interview_finished),
      interviewId: result.interview_id,
      currentQuestion: result.question,
      currentQuestionNumber: result.question_number,
      history: [],
      latestAnalysis: null,
      latestDecision: null,
      answerDrafts: {},
    });
  };

  const setAnswerDraft = (questionNumber, answer) => {
    updateState((current) => ({
      answerDrafts: { ...current.answerDrafts, [questionNumber]: answer },
    }));
  };

  const acceptAnswerResult = ({ response, question, answer, historyEntry }) => {
    updateState((current) => ({
      history: [...current.history, historyEntry],
      latestAnalysis: response.analysis,
      latestDecision: response.decision,
      interviewFinished: response.interview_finished,
      currentQuestion: response.interview_finished ? null : response.next_question,
      currentQuestionNumber: response.interview_finished
        ? current.currentQuestionNumber
        : response.next_question_number,
      answerDrafts: {
        ...current.answerDrafts,
        [question.questionNumber]: answer,
      },
    }));
  };

  const markFinished = () => updateState({ interviewFinished: true, currentQuestion: null });

  const restartInterview = () => {
    updateState({
      interviewStarted: false,
      interviewFinished: false,
      interviewId: null,
      currentQuestion: null,
      currentQuestionNumber: 0,
      history: [],
      latestAnalysis: null,
      latestDecision: null,
      answerDrafts: {},
    });
  };

  const clearEverything = () => {
    setState(initialState);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const value = {
    ...state,
    updateState,
    setResumeProfile,
    beginInterview,
    setAnswerDraft,
    acceptAnswerResult,
    markFinished,
    restartInterview,
    clearEverything,
  };

  return <InterviewContext.Provider value={value}>{children}</InterviewContext.Provider>;
}

// The hook is colocated with its provider to keep the context API in one module.
// eslint-disable-next-line react-refresh/only-export-components
export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) throw new Error("useInterview must be used inside InterviewProvider.");
  return context;
}

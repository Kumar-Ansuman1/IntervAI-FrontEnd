import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import { useInterview } from "./context/InterviewContext";
import InterviewPage from "./pages/InterviewPage";
import ResultsPage from "./pages/ResultsPage";
import SetupPage from "./pages/SetupPage";

function InterviewRoute() {
  const { interviewStarted, interviewFinished } = useInterview();

  if (!interviewStarted) return <Navigate to="/" replace />;
  if (interviewFinished) return <Navigate to="/results" replace />;

  return <InterviewPage />;
}

function ResultsRoute() {
  const { interviewStarted, interviewFinished } = useInterview();

  if (!interviewStarted) return <Navigate to="/" replace />;
  if (!interviewFinished) return <Navigate to="/interview" replace />;

  return <ResultsPage />;
}

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<SetupPage />} />
        <Route path="/interview" element={<InterviewRoute />} />
        <Route path="/results" element={<ResultsRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

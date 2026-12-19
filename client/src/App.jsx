import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import DuoShell from './components/DuoShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import ConversationPage from './pages/ConversationPage';
import CourseDetailPage from './pages/CourseDetailPage';
import CoursesPage from './pages/CoursesPage';
import DashboardPage from './pages/DashboardPage';
import DeckDetailPage from './pages/DeckDetailPage';
import DecksPage from './pages/DecksPage';
import FlashcardStudyPage from './pages/FlashcardStudyPage';
import GrammarPage from './pages/GrammarPage';
import GrammarTopicPage from './pages/GrammarTopicPage';
import ItEnglishPage from './pages/ItEnglishPage';
import LibraryPage from './pages/LibraryPage';
import ListeningPage from './pages/ListeningPage';
import MatchGamePage from './pages/MatchGamePage';
import MethodsPage from './pages/MethodsPage';
import PracticeHubPage from './pages/PracticeHubPage';
import QuizModePage from './pages/QuizModePage';
import RoadmapPage from './pages/RoadmapPage';
import RoadmapUnitPage from './pages/RoadmapUnitPage';
import SessionStudioPage from './pages/SessionStudioPage';
import SpeakingModePage from './pages/SpeakingModePage';
import TestsPage from './pages/TestsPage';

function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Đang tải dữ liệu học tập...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <DuoShell>{children}</DuoShell>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={!loading && user ? <Navigate to="/" replace /> : <AuthPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedLayout>
            <RoadmapPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/roadmap/units/:unitSlug"
        element={
          <ProtectedLayout>
            <RoadmapUnitPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/practice"
        element={
          <ProtectedLayout>
            <PracticeHubPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/tests"
        element={
          <ProtectedLayout>
            <TestsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/placement-test"
        element={
          <ProtectedLayout>
            <TestsPage initialMode="placement" />
          </ProtectedLayout>
        }
      />
      <Route
        path="/tests/milestone/:stageId"
        element={
          <ProtectedLayout>
            <TestsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/overview"
        element={
          <ProtectedLayout>
            <DashboardPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/library"
        element={
          <ProtectedLayout>
            <LibraryPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks"
        element={
          <ProtectedLayout>
            <DecksPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks/:id"
        element={
          <ProtectedLayout>
            <DeckDetailPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks/:id/flashcards"
        element={
          <ProtectedLayout>
            <FlashcardStudyPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/study/due"
        element={
          <ProtectedLayout>
            <FlashcardStudyPage dueMode />
          </ProtectedLayout>
        }
      />
      <Route
        path="/study/review"
        element={
          <ProtectedLayout>
            <FlashcardStudyPage reviewMode />
          </ProtectedLayout>
        }
      />
      <Route
        path="/study/review/quiz"
        element={
          <ProtectedLayout>
            <QuizModePage mode="quiz" reviewMode />
          </ProtectedLayout>
        }
      />
      <Route
        path="/study/review/typing"
        element={
          <ProtectedLayout>
            <QuizModePage mode="typing" reviewMode />
          </ProtectedLayout>
        }
      />
      <Route
        path="/study/review/match"
        element={
          <ProtectedLayout>
            <MatchGamePage reviewMode />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks/:id/quiz"
        element={
          <ProtectedLayout>
            <QuizModePage mode="quiz" />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks/:id/typing"
        element={
          <ProtectedLayout>
            <QuizModePage mode="typing" />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks/:id/match"
        element={
          <ProtectedLayout>
            <MatchGamePage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/decks/:id/speaking"
        element={
          <ProtectedLayout>
            <SpeakingModePage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/speaking"
        element={
          <ProtectedLayout>
            <SpeakingModePage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/chat"
        element={
          <ProtectedLayout>
            <ConversationPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/listening"
        element={
          <ProtectedLayout>
            <ListeningPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/courses"
        element={
          <ProtectedLayout>
            <CoursesPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/courses/:slug"
        element={
          <ProtectedLayout>
            <CourseDetailPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/methods"
        element={
          <ProtectedLayout>
            <MethodsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/grammar"
        element={
          <ProtectedLayout>
            <GrammarPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/grammar/:slug"
        element={
          <ProtectedLayout>
            <GrammarTopicPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/it-english"
        element={
          <ProtectedLayout>
            <ItEnglishPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/session"
        element={
          <ProtectedLayout>
            <SessionStudioPage />
          </ProtectedLayout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

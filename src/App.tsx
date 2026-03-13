
// import './App.css'

import { AppProvider } from "./AppProviders";
// import SessionControls from "./components/shared/Controls.";
// import StageProgress from "./components/shared/StageProgress";
// import { useVoiceSession } from "./components/hooks/useVoiceSession";
// import { useState } from "react";
import VoiceAgentControlPanel from "./components/examples/VoiceAgentControlPanel";

// function AppContent() {
//   const { createSession } = useVoiceSession();
//   const [voiceSession, setVoiceSession] = useState<ReturnType<typeof createSession> | null>(null);

//   const handleStart = async () => {
//     const session = createSession();
//     setVoiceSession(session);
//     await session.start();
//   };

//   const handleStop = () => {
//     if (voiceSession) {
//       voiceSession.stop();
//       setVoiceSession(null);
//     }
//   };

//   return (
//     <>
//       <SessionControls onStart={handleStart} onStop={handleStop} />
//       <StageProgress />
//     </>
//   );
// }

function App() {
  return (
    <AppProvider>
      {/* <AppContent /> */}
      <VoiceAgentControlPanel />
    </AppProvider>
  );
}

export default App

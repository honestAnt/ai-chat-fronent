import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ChatLayout from './features/chat/components/ChatLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ChatLayout />} />
        <Route path="/chat/:sessionId" element={<ChatLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
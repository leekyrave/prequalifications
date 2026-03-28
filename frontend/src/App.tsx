import { BrowserRouter, Routes,  Route } from 'react-router-dom'
import UploadPage from './pages/UploadPage.tsx'
import ResultPage from './pages/ResultPage.tsx'

export default function App() {
  return (
      <div className="min-h-screen bg-gray-950 text-white">
        <Routes>
          <Route path="/" element={<UploadPage />} />
          <Route path="/result/:id" element={<ResultPage />} />
        </Routes>
      </div>
  )
}
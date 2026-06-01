import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Home } from './pages/Home'
import { CreateEvent } from './pages/CreateEvent'
import { JoinEvent } from './pages/JoinEvent'
import { EventLobby } from './pages/EventLobby'
import { Camera } from './pages/Camera'
import { Developing } from './pages/Developing'
import { Gallery } from './pages/Gallery'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreateEvent />} />
        <Route path="/join" element={<JoinEvent />} />
        <Route path="/join/:code" element={<JoinEvent />} />
        <Route path="/event/:id/lobby" element={<EventLobby />} />
        <Route path="/event/:id/camera" element={<Camera />} />
        <Route path="/event/:id/developing" element={<Developing />} />
        <Route path="/event/:id/gallery" element={<Gallery />} />
      </Routes>
    </BrowserRouter>
  )
}

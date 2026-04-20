import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'

import Navbar      from './components/Navbar'
import Footer      from './components/Footer'
import ChatWidget  from './components/ChatWidget'

import HomePage    from './pages/HomePage'
import MenuPage    from './pages/MenuPage'
import BarPage     from './pages/BarPage'
import TablesPage  from './pages/TablesPage'
import GalleryPage from './pages/GalleryPage'
import BookingPage from './pages/BookingPage'
import ContactPage         from './pages/ContactPage'
import OccasionPlannerPage from './pages/OccasionPlannerPage'

export interface SuggestedTable {
  tableId:   number
  label:     string
  zone:      string
  seats:     number
  serviceId: number
}

export interface ChatMapState {
  suggestedTables: SuggestedTable[]
  suggestedDate:   string
  suggestedTime:   string
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Layout({ mapState, setMapState }: {
  mapState: ChatMapState
  setMapState: (s: ChatMapState) => void
}) {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/"        element={<HomePage />} />
        <Route path="/menu"    element={<MenuPage />} />
        <Route path="/bar"     element={<BarPage />} />
        <Route path="/tables"  element={<TablesPage mapState={mapState} />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/planner" element={<OccasionPlannerPage />} />
      </Routes>
      <Footer />
      <ChatWidget mapState={mapState} setMapState={setMapState} />
    </>
  )
}

export default function App() {
  const [mapState, setMapState] = useState<ChatMapState>({
    suggestedTables: [],
    suggestedDate:   '',
    suggestedTime:   '',
  })

  return (
    <BrowserRouter>
      <Layout mapState={mapState} setMapState={setMapState} />
    </BrowserRouter>
  )
}

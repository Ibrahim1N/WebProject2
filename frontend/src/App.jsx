import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DiscoverPage from './pages/DiscoverPage.jsx'
import FavouritesPage from './pages/FavouritesPage.jsx'
import MyListingsPage from './pages/MyListingsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import TransactionsPage from './pages/TransactionsPage.jsx'

// Every page renders inside Layout, so the header stays on screen.
// The paths here have to match the ones in config/navigation.js.
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DiscoverPage />} />
        <Route path="my-listings" element={<MyListingsPage />} />
        <Route path="favourites" element={<FavouritesPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App

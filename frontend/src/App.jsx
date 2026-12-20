import Layout from './components/Layout.jsx'
import DiscoverPage from './pages/DiscoverPage.jsx'

// Only one page for now. React Router replaces this once there are more pages.
function App() {
  return (
    <Layout>
      <DiscoverPage />
    </Layout>
  )
}

export default App

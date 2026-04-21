import { Routes, Route } from 'react-router-dom';
import ReviewsPage from './pages/ReviewsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<ReviewsPage />} />
    </Routes>
  );
}

export default App;


import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import các trang
import Home from './pages/Home';

import Login from './pages/Login';
import Branch from './pages/Branch';
import Employee from './pages/Employee';


// import NotFound from './pages/NotFound'; // trang 404 (tạo nếu muốn)

function App() {
  return (
    <Router>
      
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/branch" element={<Branch />} />
            <Route path="/employee" element={<Employee />} />
            {/* <Route path="/ai" element={<AiPage />} />
            <Route path="/software" element={<SoftwarePage />} /> */}
            <Route path="/login" element={<Login />} />
            {/* <Route path="*" element={<NotFound />} /> */}
          </Routes>
        
      
    </Router>
  );
}

export default App;

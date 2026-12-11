import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./routes/ProtectedRoute";
import Dashboard from "./pages/Dashboard.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import MonitorForm from "./pages/MonitorForm.jsx";



function App(){
  return(
    <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path ="/register" element ={<Register/>}/>

      <Route element= {<ProtectedRoute/>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/monitors/new" element={<MonitorForm/>}/>
        <Route path="/monitors/:id/edit" element = {<MonitorForm />} />
      </Route>
      <Route path="/" element= {<Navigate to ="/login"replace />}/>
    </Routes>
    </BrowserRouter>
  );
}

export default App;
import { BrowserRouter, Route, Routes } from "react-router"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import Landing from "./pages/Landing"
import Register from "./pages/register/Register"
import Dashboard from "./pages/dashboard/Dashboard"
import NotFound from "./pages/NotFound"
import About from "./pages/about/About"
import Services from "./pages/services/Services"
import Contact from "./pages/contacts/Contacts"
import Login from "./pages/login/Login"
import Catalog from "./pages/catalog/Catalog"
import GameDetail from "./pages/juego/GameDetail"
import Profile from "./pages/profile/Profile"
import Header from "./components/header/Header"
import Footer from "./components/footer/Footer"
import AOSManager from "./components/aos/AOSManager"
import { AuthProvider } from "./context/AuthContext"
import { CartProvider } from "./context/CartContext"
import AdminRoute from "./components/routes/AdminRoute"
import PrivateRoute from "./components/routes/PrivateRoute"

// IMPORTAMOS EL CHATBOT AQUÍ
import Chatbot from "./components/chatbot/Chatbot"


function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <AOSManager />
                    <ToastContainer
                        position="top-right"
                        autoClose={4000}
                        hideProgressBar={false}
                        newestOnTop={true}
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss
                        draggable
                        pauseOnHover
                        theme="colored"
                    />
                    <Header/>
                    <Routes>
                        <Route index element={<Landing />} />
                        <Route path="about" element={<About />} />
                        <Route path="service" element={<Services />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="register" element={<Register />} />
                        <Route path="login" element={<Login />} />
                        <Route path="catalogo" element={<Catalog />} />
                        <Route path="catalogo/:id" element={<GameDetail />} />
                        <Route
                            path="perfil"
                            element={
                                <PrivateRoute>
                                    <Profile />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="dashboard"
                            element={
                                <AdminRoute>
                                    <Dashboard />
                                </AdminRoute>
                            }
                        />
                        <Route path='*' element={<NotFound />} />
                    </Routes>
                    <Footer/>
                    
                    {/* AGREGAMOS EL COMPONENTE DEL CHATBOT AQUÍ */}
                    <Chatbot />
                    
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
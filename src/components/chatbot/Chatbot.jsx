import { useState, useEffect, useRef } from 'react';
import { dbFirebase } from '../../firebase'; 
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, updateDoc } from 'firebase/firestore';
import { GoogleGenerativeAI } from '@google/generative-ai';
import './Chatbot.css';

// ⚠️ PEGA TU API KEY AQUÍ ENTRE LAS COMILLAS ⚠️
// En lugar de poner tu clave directamente, usa esto:
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY; 
const genAI = new GoogleGenerativeAI(API_KEY);

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const messagesRef = collection(dbFirebase, 'mensajes_chat');

  useEffect(() => {
    const q = query(messagesRef, orderBy('createTime', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (input.trim() === '') return;

    const textoUsuario = input;
    setInput(''); 
    setIsTyping(true);

    try {
      // 1. Guardar mensaje del usuario en Firestore
      const docRef = await addDoc(messagesRef, {
        prompt: textoUsuario,
        createTime: serverTimestamp(),
      });

      // 2. Usar gemini-3.6-flash (Modelo oficial vigente)
      const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
      const promptAI = `Eres PoliBot, un asistente virtual de una tienda de videojuegos llamada PoliGamer. Responde de forma amable, útil y MUY BREVE a esto: ${textoUsuario}`;
      
      const result = await model.generateContent(promptAI);
      const respuestaIA = result.response.text();

      // 3. Actualizar Firestore con la respuesta de la IA
      await updateDoc(docRef, {
        response: respuestaIA
      });

    } catch (error) {
      console.error("Error al conectar con Gemini:", error);
      alert("Hubo un error con la IA. Revisa la consola (F12).");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="chatbot-container">
      <button className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? '✕' : '💬 Asistente IA'}
      </button>

      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <h3>PoliBot 🤖</h3>
          </div>
          
          <div className="chatbot-messages">
            {messages.length === 0 && (
              <p className="chatbot-empty">¡Hola! ¿En qué puedo ayudarte con PoliGamer hoy?</p>
            )}
            
            {messages.map((msg) => (
              <div key={msg.id} className="message-wrapper">
                {msg.prompt && <div className="message user-message">{msg.prompt}</div>}
                {msg.response && <div className="message ai-message">{msg.response}</div>}
              </div>
            ))}
            
            {isTyping && <div className="message ai-message typing-indicator">Pensando...</div>}
            
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="chatbot-input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu mensaje..."
              disabled={isTyping}
            />
            <button type="submit" disabled={isTyping}>Enviar</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
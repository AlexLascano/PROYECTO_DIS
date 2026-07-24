

import { useState } from "react";
import { toast } from "react-toastify";
import { FaExclamationTriangle, FaCheckCircle } from "react-icons/fa";
import { collection, addDoc } from "firebase/firestore";
import { dbFirebase } from "../../firebase"; // Asegúrate de que la ruta sea correcta según tus carpetas
import "./Contacts.css";

const FORM_VACIO = { nombre: "", email: "", asunto: "", mensaje: "" };

export const Contacts = () => {
  const [datos, setDatos] = useState(FORM_VACIO);
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatos((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const faltantes = Object.entries(datos).filter(([, valor]) => !valor.trim());

    if (faltantes.length > 0) {
      toast.error(
        <div>
          <strong><FaExclamationTriangle /> Faltan datos</strong>
          <br />
          <span style={{ fontSize: "0.85rem" }}>
            Todos los campos son obligatorios para poder enviar tu mensaje
          </span>
        </div>,
        { autoClose: 4500 }
      );
      return;
    }

    setCargando(true);

    try {
      // Guardar en la base de datos de Firebase
      await addDoc(collection(dbFirebase, "mensajes_contacto"), {
        nombre: datos.nombre,
        email: datos.email,
        asunto: datos.asunto,
        mensaje: datos.mensaje,
        fecha: new Date()
      });

      toast.success(
        <div>
          <strong><FaCheckCircle /> ¡Mensaje enviado!</strong>
          <br />
          <span style={{ fontSize: "0.9rem" }}>Te responderemos a la brevedad</span>
        </div>,
        { autoClose: 4000 }
      );

      setDatos(FORM_VACIO);
    } catch (error) {
      console.error("Error al guardar el mensaje:", error);
      toast.error(
        <div>
          <strong><FaExclamationTriangle /> Error</strong>
          <br />
          <span style={{ fontSize: "0.85rem" }}>
            No se pudo enviar el mensaje. Inténtalo de nuevo.
          </span>
        </div>,
        { autoClose: 5000 }
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="contact" id="contact">
      <h1 className="contact__main-title">Contáctanos</h1>
      
      <div className="contact__container">
        {/* Columna Izquierda: Formulario */}
        <div className="contact__form-card">
          <h2 className="contact__subtitle">Envíanos un Mensaje</h2>
          <p className="contact__form-note">
            ⚠️ Todos los campos son obligatorios para poder enviar tu mensaje.
          </p>
          <form className="contact__form" onSubmit={handleSubmit} noValidate>
            <label>Nombre *</label>
            <input
              type="text"
              name="nombre"
              placeholder="Tu nombre..."
              value={datos.nombre}
              onChange={handleChange}
              required
            />

            <label>Email *</label>
            <input
              type="email"
              name="email"
              placeholder="ejemplo@correo.com"
              value={datos.email}
              onChange={handleChange}
              required
            />

            <label>Asunto *</label>
            <input
              type="text"
              name="asunto"
              placeholder="¿En qué te puedo ayudar?"
              value={datos.asunto}
              onChange={handleChange}
              required
            />

            <label>Mensaje *</label>
            <textarea
              rows="4"
              name="mensaje"
              placeholder="Escribe tu mensaje aquí..."
              value={datos.mensaje}
              onChange={handleChange}
              required
            ></textarea>

            <button type="submit" className="btn-send" disabled={cargando}>
              {cargando ? "Enviando..." : "Enviar Mensaje"}
            </button>
          </form>
        </div>

        {/* Columna Derecha: Mapa y Detalles */}
        <div className="contact__info-col">
          <div className="contact__map">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3989.791632108243!2d-78.49210832488436!3d-0.20956619978837543!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91d59a107e1cd44b%3A0x88a284f66939ed4!2sESCUELA%20POLIT%C3%89CNICA%20NACIONAL!5e0!3m2!1ses!2sec!4v1784323749409!5m2!1ses!2sec" 
              allowFullScreen="" 
              loading="lazy" 
              title="Ubicación EPN"
            ></iframe>
          </div>
          
          <div className="contact__details">
            <div className="contact__item">
              <span>📍</span> 
              <p><strong>Ubicación</strong><br/>Escuela Politécnica Nacional, Quito, Ecuador</p>
            </div>
            <div className="contact__item">
              <span>✉️</span> 
              <p><strong>Email</strong><br/>furyalred@gmail.com</p>
            </div>
            <div className="contact__item">
              <span>📞</span> 
              <p><strong>Teléfono</strong><br/>+593 99 982 6289</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contacts;
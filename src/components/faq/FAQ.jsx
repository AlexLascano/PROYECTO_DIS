import { useState, useRef, useLayoutEffect } from 'react';
import './FAQ.css';
import video3 from '../../assets/video3.mp4';

const faqs = [
  {
    question: "¿Los juegos en POLIGAMER son realmente gratuitos?",
    answer: "Sí, todos los juegos disponibles en nuestra plataforma son totalmente gratuitos para nuestra comunidad."
  },
  {
    question: "¿Necesito crear una cuenta para jugar?",
    answer: "Para acceder a todas las funciones, guardar tu progreso y participar en eventos, te recomendamos crear una cuenta gratuita."
  },
  {
    question: "¿Qué tipo de juegos encontraré?",
    answer: "Contamos con una amplia variedad de géneros, desde acción y aventura hasta juegos de estrategia y competivos."
  },
  {
    question: "¿Puedo jugar desde celular?",
    answer: "¡Claro que sí! Nuestra plataforma es responsiva y puedes disfrutar de gran parte de nuestro catálogo directamente desde tu dispositivo móvil."
  },
  {
    question: "¿Cada cuánto agregan nuevos juegos?",
    answer: "Actualizamos nuestra biblioteca constantemente, añadiendo nuevos títulos y contenido semanalmente para que siempre tengas algo nuevo que probar."
  },
  {
    question: "¿Cómo instalo el cliente de PoliGamer?",
    answer: "Ve a nuestra sección de descargas, selecciona tu sistema operativo y sigue los pasos del asistente de instalación. Es un proceso rápido y sencillo."
  },
  {
    question: "¿Es compatible con Windows y Mac?",
    answer: "Actualmente, nuestra plataforma está optimizada para Windows, Android y iOS. Estamos trabajando en soporte nativo para macOS en futuras actualizaciones."
  },
  {
    question: "¿Cómo puedo contactar con soporte técnico?",
    answer: "Puedes enviarnos un mensaje directamente a través del formulario en nuestra sección de contactos o escribirnos a nuestro correo oficial."
  }
];

export const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  // Referencias al contenedor colapsable (.faq-answer) y al contenido real
  // (.faq-answer-inner) de cada respuesta. En vez de "adivinar" una altura
  // fija tipo max-height: 300px (lo que causaba el efecto bugeado: saltos
  // al abrir y cierres bruscos), medimos el alto REAL del contenido con
  // scrollHeight y lo aplicamos directo al DOM, sin pasar por el estado de
  // React, para que la animación sea siempre exacta y fluida.
  const wrapperRefs = useRef([]);
  const innerRefs = useRef([]);

  const actualizarAlturas = () => {
    wrapperRefs.current.forEach((wrapper, i) => {
      const inner = innerRefs.current[i];
      if (!wrapper || !inner) return;
      wrapper.style.maxHeight = i === activeIndex ? `${inner.scrollHeight}px` : '0px';
    });
  };

  useLayoutEffect(() => {
    actualizarAlturas();
    // Si la ventana cambia de tamaño el texto puede reacomodarse en más o
    // menos líneas, así que recalculamos la altura real para que la
    // animación siga siendo exacta en cualquier resolución.
    window.addEventListener('resize', actualizarAlturas);
    return () => window.removeEventListener('resize', actualizarAlturas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const toggleFAQ = (index) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="faq-section" id="faq">
      <div className="faq-grid">

        {/* Columna Izquierda: Entrada suave lateral para el Frame del Video */}
        <div className="faq-media-wrapper" data-aos="fade-right">
          <div className="faq-video-frame-cyber">
            <div className="faq-video-glow"></div>
            <div className="faq-corner-tag">INFO CORE</div>
            <video
              src={video3}
              autoPlay
              muted
              loop
              playsInline
              className="faq-video"
            />
          </div>
        </div>

        {/* Columna Derecha: Acordeón de Preguntas Frecuentes */}
        <div className="faq-content">
          {/* Cabeceras animadas con enfoque zoom-out */}
          <span className="faq-tag" data-aos="zoom-out" data-aos-delay="100">
            Soporte y Comunidad
          </span>
          <h2 className="faq-title" data-aos="zoom-out" data-aos-delay="200">
            Preguntas Frecuentes
          </h2>

          <div className="faq-container">
            {faqs.map((item, index) => {
              const isOpen = activeIndex === index;

              return (
                <div
                  key={index}
                  className={`faq-item ${isOpen ? 'active' : ''}`}
                  // Animación de entrada en cascada por CSS puro (ver FAQ.css),
                  // ya NO usamos data-aos aquí: AOS observa mutaciones del DOM
                  // y, al abrir/cerrar el acordeón, recalculaba posiciones y
                  // volvía a ocultar los items hasta hacer scroll de nuevo.
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <button
                    className="faq-question"
                    onClick={() => toggleFAQ(index)}
                    aria-expanded={isOpen}
                  >
                    {item.question}
                    <span className="faq-icon">+</span>
                  </button>

                  <div
                    className="faq-answer"
                    ref={(el) => (wrapperRefs.current[index] = el)}
                  >
                    <div
                      className="faq-answer-inner"
                      ref={(el) => (innerRefs.current[index] = el)}
                    >
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export default FAQ;
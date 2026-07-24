import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { FaStar, FaQuoteLeft, FaUser } from 'react-icons/fa';
import './Testimonials.css';

// Comentarios de ejemplo (datos quemados, no vienen de la base de datos).
const TESTIMONIOS = [
    {
        nombre: 'Lucas Fernández',
        calificacion: 5,
        texto: 'Encontré todos mis juegos favoritos en un solo lugar y las ofertas son buenísimas. La comunidad de PoliGamer se siente activa de verdad.',
    },
    {
        nombre: 'Camila Torres',
        calificacion: 5,
        texto: 'La plataforma es súper rápida y el catálogo se actualiza seguido. Ya llevo varios juegos comprados y todo funcionó sin problemas.',
    },
    {
        nombre: 'Santiago Vega',
        calificacion: 4,
        texto: 'Me gustó mucho el diseño y lo fácil que es filtrar por plataforma y género. Ojalá agreguen más títulos de estrategia pronto.',
    },
    {
        nombre: 'Valentina Rojas',
        calificacion: 5,
        texto: 'Los descuentos destacados me ayudaron a encontrar joyitas que no conocía. El proceso de compra fue clarísimo de principio a fin.',
    },
    {
        nombre: 'Mateo Salazar',
        calificacion: 5,
        texto: 'Como estudiante de la Poli, se siente genial tener una plataforma hecha por y para la comunidad gamer del campus.',
    },
    {
        nombre: 'Daniela Ponce',
        calificacion: 4,
        texto: 'Muy buena experiencia en general, la biblioteca de juegos comprados queda ordenada y siempre sé qué tengo disponible.',
    },
];

const Estrellas = ({ valor }) => (
    <div className="testimonial-stars">
        {[1, 2, 3, 4, 5].map((n) => (
            <FaStar key={n} className={n <= valor ? 'filled' : ''} />
        ))}
    </div>
);

const Testimonials = () => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    return (
        <section className="testimonials-section" ref={ref}>
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6 }}
            >
                <div className="section-header">
                    <div className="section-tag">💬 Comunidad</div>
                    <h2 className="section-title">Lo que dicen <span>nuestros gamers</span></h2>
                </div>

                <div className="testimonials-grid">
                    {TESTIMONIOS.map((t, i) => (
                        <motion.div
                            className="testimonial-card"
                            key={t.nombre}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={inView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ delay: Math.min(i, 6) * 0.08 }}
                        >
                            <FaQuoteLeft className="testimonial-quote-icon" />
                            <Estrellas valor={t.calificacion} />
                            <p className="testimonial-text">{t.texto}</p>
                            <div className="testimonial-author">
                                <div className="testimonial-avatar">
                                    <FaUser />
                                </div>
                                <span className="testimonial-name">{t.nombre}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    );
};

export default Testimonials;
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, User, Users, Swords } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { carouselApi } from '../api/agent';
import type { CarouselItemResponse } from '../types';

const HomePage = () => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [carousels, setCarousels] = useState<CarouselItemResponse[]>([]);

    useEffect(() => {
        carouselApi.getAll().then(res => setCarousels(res.data)).catch(console.error);
    }, []);

    // Auto-advance carousel
    useEffect(() => {
        if (carousels.length === 0) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % carousels.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [carousels.length]);

    const goNext = () => carousels.length > 0 && setCurrentIndex((prev) => (prev + 1) % carousels.length);
    const goPrev = () => carousels.length > 0 && setCurrentIndex((prev) => (prev - 1 + carousels.length) % carousels.length);

    return (
        <div className="page-content" style={{ padding: 0 }}>
            {/* ─── Hero Carousel ─── */}
            <div style={{ position: 'relative', height: '60vh', minHeight: 400, width: '100%', overflow: 'hidden', backgroundColor: '#000' }}>
                {carousels.map((stadium, idx) => (
                    <div
                        key={stadium.id}
                        style={{
                            position: 'absolute',
                            top: 0, left: 0, width: '100%', height: '100%',
                            opacity: idx === currentIndex ? 1 : 0,
                            transition: 'opacity 0.8s ease-in-out',
                            zIndex: idx === currentIndex ? 1 : 0,
                            backgroundImage: `url(https://localhost:7091${stadium.imageUrl})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                        }}
                    >
                        {/* Dark Gradient Overlay */}
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(to top, rgba(15,23,42,1) 0%, rgba(15,23,42,0.4) 50%, rgba(15,23,42,0.1) 100%)'
                        }} />

                        {/* Text Content */}
                        <div style={{
                            position: 'absolute',
                            bottom: 0, left: 0, width: '100%',
                            padding: '40px 5%',
                            color: '#fff',
                            textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                        }}>
                            <span style={{
                                display: 'inline-block',
                                background: 'var(--accent)',
                                padding: '4px 12px',
                                borderRadius: 20,
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                marginBottom: 12,
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>Top Məkanlar</span>
                            <h1 style={{ fontSize: '3rem', margin: '0 0 8px', fontWeight: 800, lineHeight: 1.1 }}>{stadium.title}</h1>
                            <p style={{ maxWidth: 600, fontSize: '1.05rem', lineHeight: 1.5, opacity: 0.9 }}>
                                {stadium.description}
                            </p>
                        </div>
                    </div>
                ))}

                {/* Controls */}
                <button
                    onClick={goPrev}
                    style={{
                        position: 'absolute', top: '50%', left: '2%', transform: 'translateY(-50%)', zIndex: 10,
                        background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
                        width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', backdropFilter: 'blur(4px)', transition: 'background 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                    <ChevronLeft size={24} />
                </button>
                <button
                    onClick={goNext}
                    style={{
                        position: 'absolute', top: '50%', right: '2%', transform: 'translateY(-50%)', zIndex: 10,
                        background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
                        width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', backdropFilter: 'blur(4px)', transition: 'background 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                    <ChevronRight size={24} />
                </button>

                {/* Dots */}
                <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8, zIndex: 10 }}>
                    {carousels.map((s, idx) => (
                        <div
                            key={s.id}
                            onClick={() => setCurrentIndex(idx)}
                            style={{
                                width: 10, height: 10, borderRadius: '50%',
                                background: idx === currentIndex ? 'var(--accent)' : 'rgba(255,255,255,0.3)',
                                cursor: 'pointer',
                                transition: 'all 0.3s'
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* ─── Informative Section ─── */}
            <div style={{ padding: '40px 5%' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: 32, textAlign: 'center', color: 'var(--text-primary)' }}>Niyə <span style={{ color: 'var(--accent)' }}>StrikerAz?</span></h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                    <div style={{ background: 'var(--bg-card)', padding: 32, borderRadius: 16, textAlign: 'center', border: '1px solid var(--border)' }}>
                        <div style={{ width: 64, height: 64, background: 'rgba(99,102,241,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <Users size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: 12, color: 'var(--text-primary)' }}>Öz Komandanızı Qurun</h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>Dostlarınızla birlikdə komanda yaradın, xəyal etdiyiniz oyunçu heyətini toplayın və meydanda gücünüzü göstərin.</p>
                        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/teams')}>Kəşf Et</button>
                    </div>

                    <div style={{ background: 'var(--bg-card)', padding: 32, borderRadius: 16, textAlign: 'center', border: '1px solid var(--border)' }}>
                        <div style={{ width: 64, height: 64, background: 'rgba(34,197,94,0.1)', color: '#22c55e', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <User size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: 12, color: 'var(--text-primary)' }}>Parlaq Profil Yarat</h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>Oynadığınız mövqeləri və şəhərləri qeyd edin, öz şəkilinizi və xüsusiyyətlərinizi əlavə edərək skautlara fərqlənin.</p>
                        <button className="btn btn-ghost" style={{ marginTop: 20, border: '1px solid var(--border)' }} onClick={() => navigate('/profile')}>Profilimə Get</button>
                    </div>

                    <div style={{ background: 'var(--bg-card)', padding: 32, borderRadius: 16, textAlign: 'center', border: '1px solid var(--border)' }}>
                        <div style={{ width: 64, height: 64, background: 'rgba(249,115,22,0.1)', color: '#f97316', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <Swords size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: 12, color: 'var(--text-primary)' }}>Oyunlar və Reytinqlər</h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>Rəqib komandalara meydan oxuyun. Oyun sonrası rəqiblərinizə reytinq xalları yazaraq liderlər sırasına yüksəlin.</p>
                        <button className="btn btn-primary" style={{ marginTop: 20, background: 'linear-gradient(135deg, #f97316, #ef4444)' }} onClick={() => navigate('/teams?tab=matchListings')}>Oyun Axtar</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;

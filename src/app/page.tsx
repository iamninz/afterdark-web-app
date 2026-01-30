'use client';

import Image from "next/image";
import Link from "next/link";
import { Armchair, Martini, Utensils, PartyPopper, Instagram, Facebook } from "lucide-react";
import { useEffect, useState } from 'react';
import ParticleBackground from '@/components/ParticleBackground';

export default function Home() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <main>
      <header style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        width: '100%',
        background: 'transparent',
      }}>
        <div className="container" style={{
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ width: '80px' }}>
            <Image
              src="/logo.png"
              alt="After Dark Logo"
              width={521}
              height={182}
              style={{ maxWidth: '100%', height: 'auto' }}
              priority
            />
          </div>
          <nav style={{ display: 'flex', gap: '2rem' }}>
            <a href="/#vibe-selection" style={{ color: 'white', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '0.05em' }}>BOOK NOW</a>
            <Link href="#" style={{ color: 'white', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '0.05em' }}>FOOD MENU</Link>
            <Link href="#" style={{ color: 'white', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '0.05em' }}>CONTACT US</Link>
          </nav>
        </div>
      </header>

      <section className="section" style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        background: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url(/hero-bg.png)',
        backgroundAttachment: 'fixed',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        paddingTop: '80px'
      }}>
        <div className="container animate-fade-in" style={{ maxWidth: '800px', position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem', lineHeight: '1.1' }}>
            <span style={{ display: 'block', fontWeight: 300 }}>Bean Stalker</span>
            <span style={{ color: 'var(--brand-green)', fontWeight: 700, letterSpacing: '0.1em' }}>AFTER DARK</span>
          </h1>
          <p className="text-muted" style={{ fontSize: '1.1rem', margin: '0 auto 2.5rem', lineHeight: '1.6', maxWidth: '700px', color: '#ccc' }}>
            By day, Beanstalker Café has become a familiar ritual, your meeting point, your reset, your local. After Dark continues that story, but with a twist Williamstown hasn't seen before: late-night cocktails & real food served right through to midnight.
          </p>
          <a href="/#vibe-selection" className="btn" style={{
            background: 'var(--brand-green)',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '50px',
            fontWeight: 600,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            border: 'none',
            display: 'inline-block'
          }}>
            RESERVE YOUR EXPERIENCE
          </a>
        </div>
      </section>

      <section className="section" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* <ParticleBackground /> */}
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <h2 className="text-center" style={{ marginBottom: '4rem' }}>Exclusivity Redefined</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div className="animate-fade-in delay-1" style={{ background: '#111', padding: '2rem', borderRadius: '8px', border: '1px solid #222' }}>
              <div style={{ marginBottom: '1rem', color: 'white' }}>
                <Armchair size={32} />
              </div>
              <h3 className="text-brand-green" style={{ marginBottom: '1rem' }}>Private Spaces</h3>
              <p className="text-muted">
                Escape the crowd in our secluded lounges designed for intimate gatherings and private conversations.
              </p>
            </div>

            <div className="animate-fade-in delay-2" style={{ background: '#111', padding: '2rem', borderRadius: '8px', border: '1px solid #222' }}>
              <div style={{ marginBottom: '1rem', color: 'white' }}>
                <Martini size={32} />
              </div>
              <h3 className="text-brand-green" style={{ marginBottom: '1rem' }}>Premium Drinks</h3>
              <p className="text-muted">
                A curated selection of the finest spirits and signature cocktails crafted by expert mixologists.
              </p>
            </div>

            <div className="animate-fade-in delay-3" style={{ background: '#111', padding: '2rem', borderRadius: '8px', border: '1px solid #222' }}>
              <div style={{ marginBottom: '1rem', color: 'white' }}>
                <PartyPopper size={32} />
              </div>
              <h3 className="text-brand-green" style={{ marginBottom: '1rem' }}>Custom Events</h3>
              <p className="text-muted">
                From birthdays to corporate celebrations, we tailor every detail to create unforgettable moments.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="vibe-selection" className="section" style={{
        background: 'linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(/vibe-bg.png)',
        backgroundAttachment: 'fixed',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '8rem 0'
      }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '4rem' }}>
            <p className="text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.9rem', marginBottom: '0.5rem', color: '#ccc' }}>Book Your Experience</p>
            <h1 style={{ color: '#fff' }}>Choose Your Vibe</h1>
            <p className="text-muted" style={{ color: '#ccc' }}>From intimate booth reservations to exclusive private events</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
            {/* Dark Card */}
            <div className="animate-fade-in delay-1" style={{
              background: 'rgba(17, 17, 17, 0.95)',
              padding: '3rem 2.5rem',
              borderRadius: '24px',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                background: '#1a1a1a',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem',
                color: '#2a5a42'
              }}>
                {/* Simple Wine Glass Icon placeholder */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 22h8" /><path d="M7 12a5 5 0 0 0 10 0" /><line x1="12" y1="22" x2="12" y2="12" /><path d="M8 6h8" /><path d="M12 6V2" /></svg>
              </div>

              <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Book a Booth</h3>
              <p className="text-muted" style={{ marginBottom: '2rem' }}>Reserve your exclusive booth for a memorable night out</p>

              <div style={{ marginTop: 'auto', marginBottom: '2.5rem', color: '#888', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', gap: '0.75rem' }}>
                  <span style={{ color: '#2a5a42' }}>🕒</span> Thursday: 5:30pm - 10:00pm
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', gap: '0.75rem' }}>
                  <span style={{ color: '#2a5a42' }}>🕒</span> Fri & Sat: 5:30pm - 12:30am
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ color: '#2a5a42' }}>🕒</span> Sunday: 2:00pm - 8:00pm
                </div>
              </div>

              <Link href="/book-booth" className="btn" style={{
                background: 'var(--brand-green)',
                color: '#fff',
                textAlign: 'center',
                border: 'none',
                width: '100%',
                padding: '1rem',
                borderRadius: '8px'
              }}>
                Reserve Booth
              </Link>
            </div>

            {/* Green Card */}
            <div className="animate-fade-in delay-2" style={{
              background: 'rgba(42, 90, 66, 0.95)',
              padding: '3rem 2.5rem',
              borderRadius: '24px',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              border: '1px solid var(--brand-green)',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{
                position: 'absolute',
                top: '2rem',
                right: '2rem',
                background: '#d4c4a4',
                color: '#000',
                padding: '0.25rem 0.75rem',
                borderRadius: '50px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}>
                <span>✨</span> POPULAR
              </div>

              <div style={{
                width: '50px',
                height: '50px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem',
                color: '#fff'
              }}>
                {/* Party Popper Icon placeholder */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5.8 11.3 2 22l10.7-3.79" /><path d="M4 3h.01" /><path d="M22 8h.01" /><path d="M15 2h.01" /><path d="M22 20h.01" /><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12v0c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" /><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11v0c-.11.7-.72 1.22-1.43 1.22H17" /><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98v0C9.52 4.9 9 5.52 9 6.23V7" /><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z" /></svg>
              </div>

              <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: '#fff' }}>Private Garden Lounge</h3>
              <p style={{ marginBottom: '2rem', color: 'rgba(255,255,255,0.8)' }}>Host your private event in our exclusive garden space</p>

              <div style={{ marginTop: 'auto', marginBottom: '2.5rem', color: '#fff', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', gap: '0.75rem' }}>
                  <span>👥</span> Up to 35+ guests capacity
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', gap: '0.75rem' }}>
                  <span>🍸</span> Private bartender & service
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span>⭐</span> Packages from $150
                </div>
              </div>

              <Link href="/private-garden" className="btn" style={{
                background: '#fff',
                color: '#2a5a42',
                textAlign: 'center',
                border: 'none',
                width: '100%',
                padding: '1rem',
                borderRadius: '8px'
              }}>
                Book Garden Lounge
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#050505' }}>
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: '3rem' }}>The Gallery</h2>
          <div className="gallery-grid">
            <div className="gallery-item animate-fade-in delay-1">
              <Image src="/gallery-1.png" alt="Signature Cocktail" width={400} height={300} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="gallery-item animate-fade-in delay-2">
              <Image src="/gallery-2.png" alt="Private Booths" width={400} height={300} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="gallery-item animate-fade-in delay-3">
              <Image src="/gallery-3.png" alt="Bar Atmosphere" width={400} height={300} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </section>

      <footer className="section" style={{ background: '#080808', borderTop: '1px solid #111', padding: '4rem 0' }}>
        <div className="container text-center">
          <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'center' }}>
            <Image
              src="/logo.png"
              alt="After Dark Logo"
              width={120}
              height={70}
              style={{ height: 'auto' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginBottom: '2rem', alignItems: 'center' }}>
            <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', textDecoration: 'none' }}>
              <Instagram size={24} />
            </a>
            <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', textDecoration: 'none' }}>
              <Facebook size={24} />
            </a>
            <span style={{ color: 'var(--brand-green)', fontWeight: 'bold' }}>@beanstalker.afterdark</span>
          </div>

          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            2 Cole St Williamstown VIC 3016<br />
            info@beanstalker.com.au
          </p>
          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
            &copy; {new Date().getFullYear()} Bean Stalker After Dark. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}

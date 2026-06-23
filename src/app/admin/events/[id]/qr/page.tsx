'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { ArrowLeft, Download } from 'lucide-react';

interface Event {
  id: string;
  name: string;
}

export default function QRCodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<Event | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [appUrl, setAppUrl] = useState<string>('');

  useEffect(() => {
    fetchEvent();
    
    // Generate URL for the event (Attendee side)
    const url = `${window.location.origin}/e/${id}`;
    setAppUrl(url);

    // Generate QR Code
    QRCode.toDataURL(url, {
      width: 400,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      }
    }).then(setQrUrl).catch(console.error);

  }, [id]);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${id}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data);
      }
    } catch (error) {
      console.error('Failed to fetch event', error);
    }
  };

  if (!event || !qrUrl) return <div className="container">Yükleniyor...</div>;

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem' }}>
        <Link href="/admin" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Geri Dön
        </Link>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{event.name} - QR Kod</h1>
      </header>

      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          Bu QR kodu masalara yerleştirebilirsiniz. Katılımcılar telefonlarının kamerasıyla okutarak etkinliğe bağlanabilirler.
        </p>
        
        <div style={{ background: 'white', padding: '1rem', borderRadius: '1rem' }}>
          <img src={qrUrl} alt="Event QR Code" style={{ display: 'block', width: '100%', maxWidth: '300px' }} />
        </div>

        <div style={{ width: '100%' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Manuel Giriş Linki</label>
          <input 
            type="text" 
            className="input-field" 
            value={appUrl} 
            readOnly 
            onClick={(e) => (e.target as HTMLInputElement).select()}
          />
        </div>

        <a 
          href={qrUrl} 
          download={`${event.name}-QR.png`}
          className="btn-primary" 
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'center' }}
        >
          <Download size={20} />
          QR Kodu İndir
        </a>
      </div>
    </div>
  );
}

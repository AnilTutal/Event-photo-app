'use client';

import { useState, useEffect, use } from 'react';
import { Camera, Upload, Image as ImageIcon, Download } from 'lucide-react';
import styles from './Event.module.css';

interface Media {
  id: string;
  url: string;
  type: string;
  isApproved: boolean;
  guestId: string;
}

interface Event {
  id: string;
  name: string;
  maxPhotosPerGuest: number;
  media: Media[];
}

export default function AttendeeEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<Event | null>(null);
  const [guestId, setGuestId] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Generate a simple guest ID and store in localStorage for anonymous session
    let storedGuestId = localStorage.getItem('event_guest_id');
    if (!storedGuestId) {
      storedGuestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('event_guest_id', storedGuestId);
    }
    setGuestId(storedGuestId);

    fetchEvent();
    
    // Auto refresh gallery every 10 seconds
    const interval = setInterval(fetchEvent, 10000);
    return () => clearInterval(interval);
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check limits before upload
    const myUploadsCount = event?.media.filter(m => m.guestId === guestId).length || 0;
    if (event && myUploadsCount >= event.maxPhotosPerGuest) {
      setError('Maksimum yükleme limitine ulaştınız.');
      return;
    }

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('eventId', id);
    formData.append('guestId', guestId);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        fetchEvent(); // Refresh gallery
      } else {
        const data = await res.json();
        setError(data.error || 'Yükleme başarısız oldu.');
      }
    } catch (error) {
      setError('Bir hata oluştu.');
    } finally {
      setUploading(false);
      // Clear input
      e.target.value = '';
    }
  };

  if (!event) return <div className="container" style={{ textAlign: 'center', paddingTop: '5rem' }}>Etkinlik yükleniyor...</div>;

  const myUploads = event.media.filter(m => m.guestId === guestId);
  const uploadsLeft = Math.max(0, event.maxPhotosPerGuest - myUploads.length);
  
  // Gallery shows all approved media PLUS user's own unapproved media
  const visibleMedia = event.media.filter(m => m.isApproved || m.guestId === guestId);

  return (
    <div className="container">
      <header className={styles.header}>
        <h1 className={styles.title}>{event.name}</h1>
        <p className={styles.subtitle}>En güzel anları paylaşın</p>
      </header>

      <section className={`glass-card ${styles.uploadSection}`}>
        <Camera size={48} className={styles.uploadIcon} />
        <h2>Fotoğraf veya Video Yükle</h2>
        <p className={styles.limitText}>
          Kalan Yükleme Hakkınız: <strong>{uploadsLeft}</strong> / {event.maxPhotosPerGuest}
        </p>

        {error && <p style={{ color: 'var(--danger-color)', fontSize: '0.875rem' }}>{error}</p>}

        {uploadsLeft > 0 ? (
          <div>
            <label className={styles.uploadLabel}>
              {uploading ? 'Yükleniyor...' : (
                <>
                  <Upload size={20} />
                  <span>Seç ve Yükle</span>
                </>
              )}
              <input 
                type="file" 
                accept="image/*,video/*" 
                className={styles.fileInput} 
                onChange={handleFileUpload}
                disabled={uploading}
              />
            </label>
          </div>
        ) : (
          <p style={{ color: 'var(--success-color)', fontWeight: 600 }}>Tüm haklarınızı kullandınız. Teşekkürler!</p>
        )}
      </section>

      <section>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
          <ImageIcon size={20} /> Etkinlik Galerisi
        </h3>
        
        <div className={styles.gallery}>
          {visibleMedia.map(item => (
            <div key={item.id} className={styles.mediaCard}>
              {item.type === 'VIDEO' ? (
                <video src={item.url} className={styles.mediaItem} muted loop playsInline />
              ) : (
                <img src={item.url} alt="Gallery" className={styles.mediaItem} loading="lazy" />
              )}
              
              {/* YENİ EKLENEN İNDİRME BUTONU */}
              {item.isApproved && (
                <a 
                  href={item.url} 
                  download 
                  className={styles.downloadBtn}
                  title="İndir"
                >
                  <Download size={16} />
                </a>
              )}
              
              {item.guestId === guestId && (
                <span className={styles.myUploadBadge}>Benim Yüklemem</span>
              )}
              
              {!item.isApproved && item.guestId === guestId && (
                <div className={styles.pendingBadge}>Onay Bekliyor</div>
              )}
            </div>
          ))}
          
          {visibleMedia.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
              Henüz fotoğraf yüklenmemiş. İlk yükleyen sen ol!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Trash2, X } from 'lucide-react';
import styles from './Media.module.css';

interface Media {
  id: string;
  url: string;
  type: string;
  isApproved: boolean;
  guestId: string;
  createdAt: string;
}

interface Event {
  id: string;
  name: string;
  media: Media[];
}

export default function EventMediaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<Event | null>(null);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${id}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data);
      }
    } catch (error) {
      console.error('Failed to fetch event details', error);
    }
  };

  const toggleApproval = async (mediaId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/media/${mediaId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isApproved: !currentStatus }),
      });
      if (res.ok) {
        fetchEvent(); // Refresh
      }
    } catch (error) {
      console.error('Failed to update media status', error);
    }
  };

  const deleteMedia = async (mediaId: string) => {
    if (!confirm('Bu medyayı silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch(`/api/media/${mediaId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchEvent(); // Refresh
      }
    } catch (error) {
      console.error('Failed to delete media', error);
    }
  };

  if (!event) return <div className="container">Yükleniyor...</div>;

  return (
    <div className="container">
      <header className={styles.header}>
        <div>
          <Link href="/admin" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            <ArrowLeft size={16} /> Geri Dön
          </Link>
          <h1 className={styles.title}>{event.name} - Medya Yönetimi</h1>
        </div>
      </header>

      <section className={styles.gallery}>
        {event.media.map(item => (
          <div key={item.id} className={styles.mediaCard}>
            {item.type === 'VIDEO' ? (
              <video src={item.url} className={styles.mediaItem} controls />
            ) : (
              <img src={item.url} alt="Event Media" className={styles.mediaItem} />
            )}
            
            <div className={styles.mediaOverlay}>
              <span className={`${styles.badge} ${item.isApproved ? styles.badgeApproved : styles.badgePending}`}>
                {item.isApproved ? 'Onaylı' : 'Bekliyor'}
              </span>
              
              <div className={styles.actions}>
                <button 
                  onClick={() => toggleApproval(item.id, item.isApproved)} 
                  className={`${styles.actionBtn} ${styles.approve}`}
                  title={item.isApproved ? "Onayı Kaldır" : "Onayla"}
                >
                  {item.isApproved ? <X size={16} /> : <Check size={16} />}
                </button>
                <button 
                  onClick={() => deleteMedia(item.id)} 
                  className={`${styles.actionBtn} ${styles.delete}`}
                  title="Sil"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {event.media.length === 0 && (
          <p style={{ color: 'var(--text-secondary)' }}>Henüz medya yüklenmemiş.</p>
        )}
      </section>
    </div>
  );
}

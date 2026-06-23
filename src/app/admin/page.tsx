'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Settings, Image as ImageIcon } from 'lucide-react';
import styles from './Admin.module.css';

interface Event {
  id: string;
  name: string;
  date: string;
  maxPhotosPerGuest: number;
}

export default function AdminDashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [name, setName] = useState('');
  const [limit, setLimit] = useState(5);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    }
  };

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, maxPhotosPerGuest: limit }),
      });
      if (res.ok) {
        setName('');
        setLimit(5);
        fetchEvents();
      }
    } catch (error) {
      console.error('Failed to create event', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className={styles.header}>
        <h1 className={styles.title}>Yönetici Paneli</h1>
      </header>

      <section className={`glass-card ${styles.createSection}`}>
        <h2>Yeni Etkinlik Oluştur</h2>
        <form onSubmit={createEvent} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className={styles.formGroup} style={{ flex: 1, minWidth: '200px' }}>
            <label className={styles.label}>Etkinlik Adı</label>
            <input 
              type="text" 
              className="input-field" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: Ahmet & Ayşe Düğün"
              required
            />
          </div>
          <div className={styles.formGroup} style={{ width: '150px' }}>
            <label className={styles.label}>Kişi Başı Limit</label>
            <input 
              type="number" 
              className="input-field" 
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              min={1}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={20} />
            {loading ? 'Oluşturuluyor...' : 'Oluştur'}
          </button>
        </form>
      </section>

      <section>
        <h2 style={{ marginBottom: '1.5rem' }}>Etkinlikler</h2>
        <div className={styles.eventGrid}>
          {events.map(event => (
            <div key={event.id} className={`glass-card ${styles.eventCard}`}>
              <div>
                <h3 className={styles.eventName}>{event.name}</h3>
                <p className={styles.eventMeta}>
                  Tarih: {new Date(event.date).toLocaleDateString('tr-TR')} • Limit: {event.maxPhotosPerGuest}
                </p>
              </div>
              
              <div className={styles.cardActions}>
                <Link href={`/admin/events/${event.id}`} className={styles.linkBtn}>
                  <ImageIcon size={16} /> Medya Yönetimi
                </Link>
                <Link href={`/admin/events/${event.id}/qr`} className={styles.linkBtn}>
                  <Settings size={16} /> QR Kod
                </Link>
              </div>
            </div>
          ))}
          {events.length === 0 && (
            <p style={{ color: 'var(--text-secondary)' }}>Henüz etkinlik bulunmuyor.</p>
          )}
        </div>
      </section>
    </div>
  );
}

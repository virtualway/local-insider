'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import MapView from '../../components/MapView';

interface ChatMessage {
  id: number;
  sender: 'user' | 'expert';
  text: string;
}

export default function PostsPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, sender: 'expert', text: 'Hallo! Wie kann ich dir helfen?' },
  ]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [places, setPlaces] = useState<
    { name: string; lat: number; lng: number }[]
  >([]);

  const router = useRouter();

  // Auto-Login & Session-Check
  useEffect(() => {
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        router.push('/auth');
      } else {
        setUserEmail(data.user.email);
      }
    };

    checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/auth');
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [router]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: messages.length + 1,
      sender: 'user',
      text: newMessage.trim(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setNewMessage('');
  };

  const handleAudioChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAudioFile(file);

      // Sofort Nachricht für Audio einfügen
      const newMsg: ChatMessage = {
        id: messages.length + 1,
        sender: 'user',
        text: '🎙️ [Audio-Nachricht gesendet]',
      };
      setMessages((prev) => [...prev, newMsg]);

      // Starte AI/Maps-Simulation
      setIsLoading(true);
      await simulateAIResponse();
      setIsLoading(false);
    }
  };

  // Dummy AI & Maps Simulation
  const simulateAIResponse = async () => {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const aiMsg: ChatMessage = {
      id: messages.length + 1,
      sender: 'expert',
      text: `✅ Übersetzung: "Wo finde ich die besten Restaurants in München?"\n\n👉 **Empfehlungen:**\n• Hofbräuhaus München\n• Restaurant Dallmayr\n• Tantris`,
    };

    setMessages((prev) => [...prev, aiMsg]);

    // Dummy-Koordinaten für München
    setPlaces([
      {
        name: 'Hofbräuhaus München',
        lat: 48.137189,
        lng: 11.57935,
      },
      {
        name: 'Restaurant Dallmayr',
        lat: 48.1375,
        lng: 11.5761,
      },
      {
        name: 'Tantris',
        lat: 48.1793,
        lng: 11.5867,
      },
    ]);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1 className="chat-title">
          Chat mit Local Expert
        </h1>
        <button
          onClick={handleLogout}
          className="chat-logout"
        >
          Ausloggen
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-message ${msg.sender}`}>
            {msg.text.split('\n').map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        ))}
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          placeholder="Nachricht eingeben..."
          className="chat-input"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
        >
          Senden
        </button>
      </div>

      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <label htmlFor="audio-upload" className="chat-audio-btn">
          🎙️ Audio hochladen
        </label>
        <input
          id="audio-upload"
          type="file"
          accept="audio/*"
          style={{ display: 'none' }}
          onChange={handleAudioChange}
        />
        {audioFile && (
          <div className="audio-preview">
            Ausgewählte Datei: {audioFile.name}
          </div>
        )}
        {isLoading && <div className="api-loading">AI antwortet ...</div>}
      </div>

      {places.length > 0 && <MapView places={places} />}
    </div>
  );
}

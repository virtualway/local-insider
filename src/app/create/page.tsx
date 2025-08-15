'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function CreatePostPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Post erstellt:', { title, description });
    setTitle('');
    setDescription('');
    alert('Post wurde erstellt (siehe Konsole)');
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md rounded-b-2xl px-4 py-4 flex justify-between items-center sticky top-0">
        <h1 className="text-xl font-bold text-gray-800">Neuen Post erstellen</h1>
        <Link href="/posts">
          <button className="bg-blue-500 text-white px-4 py-2 rounded-full shadow hover:bg-blue-600 active:bg-blue-700 transition">
            Alle Posts
          </button>
        </Link>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4 mt-6">
        <input
          type="text"
          placeholder="Titel"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-300 rounded-lg p-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
        <textarea
          placeholder="Beschreibung"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border border-gray-300 rounded-lg p-3 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[120px]"
          required
        />
        <button
          type="submit"
          className="bg-green-500 text-white text-lg rounded-full py-3 shadow hover:bg-green-600 active:bg-green-700 transition"
        >
          Erstellen
        </button>
      </form>
    </div>
  );
}

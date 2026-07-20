import React, { useState } from 'react';
import { Send, Paperclip, User } from 'lucide-react';

const InternalNotes = ({ complaintId, notes, onNoteAdded }) => {
  const [newNote, setNewNote] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const response = await fetch(`http://127.0.0.1:8003/api/complaints/${complaintId}/notes?author_id=2`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note_text: newNote })
      });
      if (response.ok) {
        const addedNote = await response.json();
        onNoteAdded(addedNote);
        setNewNote('');
      }
    } catch (error) {
      console.error("Error adding note:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
        <h3 className="font-semibold text-white">Internal Notes</h3>
        <span className="text-xs text-slate-500">{notes?.length || 0} Comments</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[500px]">
        {notes && notes.map((note) => (
          <div key={note.id} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex-1">
              <div className="bg-slate-800 rounded-2xl rounded-tl-none p-3 shadow-sm">
                <p className="text-sm text-slate-300">{note.note_text}</p>
              </div>
              <div className="flex items-center gap-2 mt-1 ml-1">
                <span className="text-[10px] text-slate-500 font-medium uppercase">Officer {note.author_id}</span>
                <span className="text-[10px] text-slate-600">•</span>
                <span className="text-[10px] text-slate-600">{new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        ))}
        {(!notes || notes.length === 0) && (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 py-10">
            <p className="text-sm">No internal notes yet.</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="relative flex items-center">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Type an internal note..."
            className="w-full bg-slate-800 border-none rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <div className="absolute right-2 flex items-center gap-1">
            <button type="button" className="p-2 text-slate-500 hover:text-slate-300">
              <Paperclip className="w-4 h-4" />
            </button>
            <button type="submit" className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InternalNotes;

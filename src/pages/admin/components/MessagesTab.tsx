import React, { useState } from 'react';
import { Mail, Search, Trash2, Send, Clock, X } from 'lucide-react';
import { Message } from '../../../types';

interface MessagesTabProps {
  messages: Message[];
  onToggleRead: (id: string, currentRead: boolean) => void;
  onDeleteMessage: (id: string) => void;
}

const isMsgRead = (m: Message) => Boolean(m.isRead ?? m.read);

export const MessagesTab: React.FC<MessagesTabProps> = ({
  messages,
  onToggleRead,
  onDeleteMessage,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = messages.filter((m) => !isMsgRead(m)).length;

  const filteredMessages = messages.filter((m) => {
    const read = isMsgRead(m);
    if (filter === 'unread' && read) return false;
    if (filter === 'read' && !read) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.subject?.toLowerCase().includes(q) ||
        m.message?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5 flex-wrap">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Client Inquiries & Contact Leads
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {messages.length} total
              {unreadCount > 0 && ` · ${unreadCount} unread`}
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Review incoming project proposals, engineering inquiries, and contact form submissions.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAE3E5]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inquiries by name, email, subject, or message..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#761A30]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#18181B] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center space-x-1 p-1 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] shrink-0">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                filter === 'all'
                  ? 'bg-white text-[#761A30] shadow-2xs border border-[#EAE3E5]'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              All ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                filter === 'unread'
                  ? 'bg-white text-[#761A30] shadow-2xs border border-[#EAE3E5]'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              Unread ({unreadCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('read')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                filter === 'read'
                  ? 'bg-white text-[#761A30] shadow-2xs border border-[#EAE3E5]'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              Read ({messages.length - unreadCount})
            </button>
          </div>
        </div>
      </div>

      {/* Messages List (Clean Hairline Rows inside Single Card) */}
      {filteredMessages.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <Mail className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No messages match your criteria</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            {searchQuery ? 'Try clearing your search query.' : 'Your inbox is clear.'}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-full bg-[#FAF8F9] border border-[#E4E4E7] text-xs font-semibold text-[#52525B] hover:bg-[#FAF3F5] cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#EAE3E5] overflow-hidden divide-y divide-[#F1EBEB]">
          {filteredMessages.map((msg) => {
            const id = msg._id || msg.id || '';
            const read = isMsgRead(msg);
            const dateFormatted = new Date(msg.createdAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short'
            });

            return (
              <article
                key={id}
                className={`p-6 transition-colors ${
                  read ? 'bg-white hover:bg-[#FAF8F9]' : 'bg-[#FAF3F5]/45 hover:bg-[#FAF3F5]/70'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${read ? 'bg-[#D4D4D8]' : 'bg-[#761A30]'}`}
                        aria-hidden="true"
                      />
                      <h3 className={`font-bold text-sm ${read ? 'text-[#18181B]' : 'text-[#761A30]'}`}>
                        {msg.name}
                      </h3>
                      <a
                        href={`mailto:${msg.email}`}
                        className="text-xs text-[#71717A] hover:text-[#761A30] hover:underline font-medium"
                      >
                        {msg.email}
                      </a>
                    </div>

                    <div className="flex items-center space-x-1.5 text-[11px] text-[#8E8387] tabular-nums">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      <span>{dateFormatted}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 self-end sm:self-start shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRead(id, read)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        read
                          ? 'bg-[#FAF8F9] border border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5]'
                          : 'bg-[#761A30] text-white hover:bg-[#5E1426]'
                      }`}
                    >
                      {read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                    <a
                      href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'Portfolio Inquiry')}`}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E4E4E7] text-[#761A30] hover:bg-[#FAF3F5] text-xs font-semibold transition-colors"
                      title="Reply via email client"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reply</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteMessage(id)}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                      title="Delete message"
                      aria-label={`Delete message from ${msg.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#F1EBEB]/70 space-y-1.5">
                  <p className="text-xs font-bold text-[#18181B]">
                    {msg.subject || 'Portfolio Inquiry'}
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#52525B] leading-relaxed whitespace-pre-wrap">
                    {msg.message}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

"use client";

import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, Check, X } from "lucide-react";

export default function GuestCombobox({
  guests = [],
  selectedGuest,
  onSelect,
  placeholder = "Search guest, room or booking ID...",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Filter by name, room, or booking ID
  const filteredGuests = guests.filter((g) => {
    const search = query.toLowerCase().trim();
    if (!search) return true;
    return (
      g.name?.toLowerCase().includes(search) ||
      g.room?.toLowerCase().includes(search) ||
      g.bookingId?.toLowerCase().includes(search)
    );
  });

  const handleSelect = (guest) => {
    onSelect(guest);
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block w-full max-w-xs">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-full border border-[#d6cfc2] bg-white px-4 py-2 text-sm text-[#1e2d2b] shadow-sm transition hover:border-[#b8ad99] focus:outline-none focus:ring-2 focus:ring-[#c49a45]/40"
      >
        <span className="truncate font-medium">
          {selectedGuest
            ? `${selectedGuest.name} (${selectedGuest.room})`
            : "Select a guest"}
        </span>
        <ChevronDown
          className={`ml-2 h-4 w-4 shrink-0 text-[#5c6664] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#e3ddd2] bg-white shadow-lg">
          {/* Search Input */}
          <div className="flex items-center border-b border-[#ece7de] px-3 py-2.5">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#7d8583]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent text-sm text-[#1e2d2b] placeholder-[#9aa19f] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="ml-1 rounded-full p-0.5 text-[#7d8583] hover:bg-[#f4f1ea] hover:text-[#1e2d2b]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Options List */}
          <ul className="max-h-64 overflow-y-auto py-1.5">
            {filteredGuests.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-[#7d8583]">
                No guest found for &ldquo;{query}&rdquo;
              </li>
            ) : (
              filteredGuests.map((guest) => {
                const isSelected = selectedGuest?.bookingId === guest.bookingId;
                return (
                  <li key={guest.bookingId}>
                    <button
                      type="button"
                      onClick={() => handleSelect(guest)}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left transition ${
                        isSelected
                          ? "bg-[#f5efe2] text-[#1e2d2b]"
                          : "hover:bg-[#faf8f4] text-[#1e2d2b]"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium">
                          {guest.name}{" "}
                          <span className="text-[#6b7572]">({guest.room})</span>
                        </div>
                        <div className="text-xs text-[#8c7a5b]">
                          {guest.bookingId}
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#b08632]" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
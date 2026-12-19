/**
 * Seed data for the 12 resort rooms (4 VIP villas, 4 signature suites,
 * and 4 best-price deluxe rooms). Swap with the /rooms API once connected.
 */

import { makeGallery } from './media';

export const INITIAL_ROOMS = [
  // VIP Villas (V-101 to V-104)
  {
    id: 'RM-1', number: 'V-101', name: 'Oceanfront Horizon Villa', tier: 'vip', badge: 'VIP Collection',
    category: 'Villa', beds: 1, bed: '1 Super King Bed', capacity: 2, size: 84, basePrice: 320, price: 320,
    rating: 4.96, view: 'Panoramic Gulf View', status: 'Clean',
    description: 'Perched directly above the limestone shoreline with floor-to-ceiling teak glass and a private salt-plunge terrace.',
    amenities: ['Private Plunge Pool', 'Oceanfront Deck', 'Outdoor Rain Shower', 'Butler Service', 'Espresso Bar', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-2', number: 'V-102', name: 'Coastal Cliff Pool Villa', tier: 'vip', badge: 'VIP Collection',
    category: 'Villa', beds: 2, bed: '2 King Beds', capacity: 4, size: 108, basePrice: 380, price: 380,
    rating: 4.98, view: 'Western Sunset Cliff', status: 'Occupied',
    description: 'Elevated along the western headland for golden-hour sunsets, featuring an infinity plunge pool and shaded dining loggia.',
    amenities: ['Infinity Plunge Pool', 'Sunset Dining Loggia', 'Soaking Stone Tub', 'Private Wine Fridge', 'Sound System', 'Complimentary Transfers'],
    gallery: makeGallery('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-3', number: 'V-103', name: 'Presidential Sunset Residence', tier: 'vip', badge: 'VIP Collection',
    category: 'Villa', beds: 3, bed: '3 King Bedrooms', capacity: 6, size: 156, basePrice: 520, price: 520,
    rating: 4.99, view: '270° Ocean & Island View', status: 'Clean',
    description: 'Our flagship three-bedroom coastal residence with a 12-meter private infinity pool, dedicated butler pantry, and private beach steps.',
    amenities: ['12m Infinity Pool', 'Private Beach Steps', 'Dedicated Butler', 'Full Chef Kitchen', '3 En-Suite Baths', 'Sunset Pavilion'],
    gallery: makeGallery('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-4', number: 'V-104', name: 'Sanctuary Lagoon Villa', tier: 'vip', badge: 'VIP Collection',
    category: 'Villa', beds: 2, bed: '1 King + 1 Queen Bed', capacity: 4, size: 112, basePrice: 440, price: 440,
    rating: 4.95, view: 'Private Tidal Lagoon', status: 'Maintenance',
    description: 'Secluded over-water deck framed by tropical palms with direct kayak access and tranquil architectural reflection ponds.',
    amenities: ['Private Lagoon Deck', 'Double Rain Shower', 'Sunken Lounge', 'Kayak Access', 'Organic Bath Rituals', 'Espresso Bar'],
    gallery: makeGallery('https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80'),
  },
  // Signature Suites (S-201 to S-204)
  {
    id: 'RM-5', number: 'S-201', name: 'Limestone Garden Suite', tier: 'suite', badge: 'Signature Suite',
    category: 'Suite', beds: 1, bed: '1 King Bed', capacity: 2, size: 62, basePrice: 220, price: 220,
    rating: 4.91, view: 'Botanical Courtyard', status: 'Clean',
    description: 'Framed by native frangipani trees and carved local stone, offering a sunken reading lounge and private veranda.',
    amenities: ['Private Garden Veranda', 'Sunken Reading Lounge', 'Deep Soaking Tub', 'Artisan Tea Set', 'Climate Control', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-6', number: 'S-202', name: 'Sea Breeze Terrace Suite', tier: 'suite', badge: 'Signature Suite',
    category: 'Suite', beds: 2, bed: '2 Queen Beds', capacity: 4, size: 74, basePrice: 250, price: 250,
    rating: 4.93, view: 'Elevated Sea View', status: 'Clean',
    description: 'Expansive teak wrap-around balcony designed to catch the afternoon sea breeze with bespoke woven textiles.',
    amenities: ['Wrap-Around Sea Terrace', 'Dual Vanity Bath', 'Lounging Daybed', 'Curated Minibar', 'Bluetooth Audio', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-7', number: 'S-203', name: 'Panoramic Family Suite', tier: 'suite', badge: 'Signature Suite',
    category: 'Suite', beds: 3, bed: '1 King + 2 Twin Beds', capacity: 6, size: 96, basePrice: 295, price: 295,
    rating: 4.94, view: 'Bay & Horizon View', status: 'Dirty',
    description: 'Thoughtfully proportioned family sanctuary with interconnecting bedrooms, dining table, and panoramic ocean windows.',
    amenities: ['Interconnecting Rooms', 'Family Dining Area', 'Ocean Balcony', 'Two Bathrooms', 'Smart TV', 'Kids Welcome Kit'],
    gallery: makeGallery('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-8', number: 'S-204', name: 'Botanical Courtyard Suite', tier: 'suite', badge: 'Signature Suite',
    category: 'Suite', beds: 1, bed: '1 King Bed', capacity: 2, size: 64, basePrice: 235, price: 235,
    rating: 4.90, view: 'Lotus Pond & Palms', status: 'Clean',
    description: 'Quiet ground-level retreat opening onto private lotus ponds with natural cedar louvers and hand-glazed ceramics.',
    amenities: ['Private Lotus Patio', 'Outdoor Daybed', 'Rain Shower', 'Yoga Mats', 'Organic Linens', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'),
  },
  // Best Price Deluxe (D-301 to D-304)
  {
    id: 'RM-9', number: 'D-301', name: 'Coastal Deluxe King', tier: 'best', badge: 'Best Price',
    category: 'Deluxe', beds: 1, bed: '1 King Bed', capacity: 2, size: 46, basePrice: 165, price: 165,
    rating: 4.88, view: 'Partial Ocean & Palm', status: 'Clean',
    description: 'Sun-filled modern coastal room with warm oak finishes, private Juliet balcony, and direct walkway to the infinity pool.',
    amenities: ['Juliet Balcony', 'Walk-In Rain Shower', 'Work Desk', 'Espresso Machine', 'In-Room Safe', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-10', number: 'D-302', name: 'Coastal Deluxe Twin', tier: 'best', badge: 'Best Price',
    category: 'Deluxe', beds: 2, bed: '2 Queen Twin Beds', capacity: 4, size: 52, basePrice: 175, price: 175,
    rating: 4.89, view: 'Coastal Promenade', status: 'Clean',
    description: 'Bathed in soft morning light with bespoke rattan accents, acoustic insulation, and two plush queen beds.',
    amenities: ['Two Queen Beds', 'Garden Balcony', 'Rain Shower', 'Tea & Coffee Station', 'Smart TV', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-11', number: 'D-303', name: 'Garden Breeze Deluxe', tier: 'best', badge: 'Best Price',
    category: 'Deluxe', beds: 1, bed: '1 King Bed', capacity: 2, size: 42, basePrice: 145, price: 145,
    rating: 4.86, view: 'Tropical Orchard', status: 'Clean',
    description: 'Our best-value coastal escape surrounded by fragrant mango and frangipani groves, steps from the wellness pavilion.',
    amenities: ['Orchard Terrace', 'Natural Stone Bath', 'Organic Toiletries', 'Climate Control', 'In-Room Safe', 'High-Speed Wi-Fi'],
    gallery: makeGallery('https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80'),
  },
  {
    id: 'RM-12', number: 'D-304', name: 'Coral View Trio Room', tier: 'best', badge: 'Best Price',
    category: 'Deluxe', beds: 3, bed: '3 Single / Queen Beds', capacity: 6, size: 60, basePrice: 195, price: 195,
    rating: 4.87, view: 'Coral Bay & Pool', status: 'Clean',
    description: 'Smart, airy coastal room designed for friends or families traveling together with generous lounge seating.',
    amenities: ['Three Comfortable Beds', 'Poolside Access', 'Dual Sink Bath', 'Mini Fridge', 'High-Speed Wi-Fi', 'Daily Housekeeping'],
    gallery: makeGallery('https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'),
  },
];


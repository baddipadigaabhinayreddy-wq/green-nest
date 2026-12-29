export const seedProducts = [
  { id: 1, name: 'Monstera Deliciosa', category: 'Indoor plants', price: 649, care: 'Bright, indirect light', tag: 'Popular' },
  { id: 2, name: 'Rubber Plant', category: 'Indoor plants', price: 499, care: 'Medium to bright light', tag: 'Easy care' },
  { id: 3, name: 'Zebra Succulent', category: 'Indoor plants', price: 249, care: 'Bright, indirect light' },
  { id: 4, name: 'Aloe Haworthia', category: 'Indoor plants', price: 299, care: 'Bright light, less water' },
  { id: 5, name: 'Poppy Flower Seeds', category: 'Seeds', price: 99, care: 'Full sun' },
  { id: 6, name: 'Succulent Starter Set', category: 'Indoor plants', price: 399, care: 'Bright, indirect light' },
  { id: 7, name: 'Garden Trowel', category: 'Garden tools', price: 199, care: 'For everyday potting' },
  { id: 8, name: 'Mint Ceramic Planter', category: 'Pots & planters', price: 349, care: 'Ceramic pot with plant' },
  { id: 9, name: 'California Poppy Plant', category: 'Outdoor plants', tags: ['Flowering plants'], price: 179, care: 'Full sun, well-drained soil' },
  { id: 20, name: 'Rubber Plant', category: 'Indoor plants', price: 459, care: 'Medium to bright light', providerId: 'nursery-bengaluru', city: 'Bengaluru', imageKey: 'rubber' },
  { id: 21, name: 'California Poppy Plant', category: 'Outdoor plants', tags: ['Flowering plants'], price: 189, care: 'Full sun, well-drained soil', providerId: 'nursery-bengaluru', city: 'Bengaluru', imageKey: 'flowers' },
  { id: 22, name: 'Zebra Succulent', category: 'Indoor plants', price: 259, care: 'Bright, indirect light', providerId: 'nursery-hyderabad', city: 'Hyderabad', imageKey: 'zebra' },
  { id: 23, name: 'Poppy Flower Seeds', category: 'Seeds', price: 109, care: 'Full sun', providerId: 'nursery-hyderabad', city: 'Hyderabad', imageKey: 'flowers' },
]

export const initialAdminData = {
  applications: [
    { id: 1, name: 'Greenleaf Nursery', type: 'Nursery', status: 'Pending' },
    { id: 2, name: 'Priya Nair', type: 'Gardener', status: 'Pending', specialty: 'Home gardens & plant care', services: ['Home gardening', 'Plant care & pruning'] },
  ],
  customCategories: [], hiddenCategories: [], hiddenProducts: [],
  complaints: [{ id: 1, subject: 'Sample request about a damaged plant', status: 'Open' }],
}

export const services = [
  { name: 'Home gardening', price: 799, duration: '90 minutes', description: 'Planting and general garden care.' },
  { name: 'Lawn maintenance', price: 599, duration: '60 minutes', description: 'Lawn trimming and routine upkeep.' },
  { name: 'Plant care & pruning', price: 449, duration: '60 minutes', description: 'Pruning, repotting and plant care.' },
]
// Sample profiles and time slots for the booking preview.
export const gardeners = [
  { id: 1, name: 'Meera Rao', city: 'Ahmedabad', specialty: 'Home gardens & plant care', services: ['Home gardening', 'Plant care & pruning'], initials: 'MR' },
  { id: 2, name: 'Arjun Patel', city: 'Bengaluru', specialty: 'Lawns & outdoor gardens', services: ['Home gardening', 'Lawn maintenance'], initials: 'AP' },
  { id: 3, name: 'Neha Sharma', city: 'Hyderabad', specialty: 'Plant care & pruning', services: ['Lawn maintenance', 'Plant care & pruning'], initials: 'NS' },
  { id: 4, name: 'Ravi Shah', city: 'Ahmedabad', specialty: 'Lawns and outdoor gardens', services: ['Home gardening', 'Lawn maintenance'], initials: 'RS' },
  { id: 5, name: 'Anika Rao', city: 'Bengaluru', specialty: 'Plant care and gardens', services: ['Home gardening', 'Plant care & pruning'], initials: 'AR' },
  { id: 6, name: 'Kiran Rao', city: 'Hyderabad', specialty: 'Home gardens and lawns', services: ['Home gardening', 'Lawn maintenance'], initials: 'KR' },
]
export const bookingTimes = ['09:00', '11:00', '14:00', '16:00']


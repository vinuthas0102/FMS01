import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Calendar, Users, Building2, Music, TreePine, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PropertyType } from '../types';

export const LandingPage: React.FC = () => {
  const [searchMode, setSearchMode] = useState<'stay' | 'event'>('stay');

  const facilities = [
    {
      type: PropertyType.GUEST_HOUSE,
      title: 'Guest Houses',
      description: 'Comfortable accommodations for government officials and public',
      icon: Home,
      color: 'from-blue-500 to-cyan-500',
      stats: '50+ Properties',
    },
    {
      type: PropertyType.AUDITORIUM,
      title: 'Auditoriums & Theaters',
      description: 'State-of-the-art venues for conferences and cultural events',
      icon: Music,
      color: 'from-purple-500 to-pink-500',
      stats: '25+ Venues',
    },
    {
      type: PropertyType.COMMUNITY_HALL,
      title: 'Community Halls',
      description: 'Spacious halls for weddings, ceremonies, and gatherings',
      icon: Building2,
      color: 'from-orange-500 to-red-500',
      stats: '40+ Halls',
    },
    {
      type: PropertyType.PARK,
      title: 'Parks & Gardens',
      description: 'Beautiful outdoor spaces for events and recreation',
      icon: TreePine,
      color: 'from-green-500 to-emerald-500',
      stats: '15+ Parks',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-400/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold text-slate-900 mb-6"
          >
            Facilities Management
            <span className="block text-primary-600">Made Simple</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-slate-600 mb-12 max-w-3xl mx-auto"
          >
            Book guest houses, auditoriums, community halls, and parks with ease.
            Professional government facility management at your fingertips.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="max-w-4xl mx-auto"
          >
            <Card variant="glass" className="p-8">
              <div className="flex items-center justify-center space-x-4 mb-6">
                <button
                  onClick={() => setSearchMode('stay')}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    searchMode === 'stay'
                      ? 'bg-primary-600 text-white shadow-lg'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Home className="inline mr-2" size={20} />
                  Stay
                </button>
                <button
                  onClick={() => setSearchMode('event')}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    searchMode === 'event'
                      ? 'bg-primary-600 text-white shadow-lg'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Music className="inline mr-2" size={20} />
                  Events
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search location or property..."
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="date"
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="number"
                    placeholder="Guests"
                    min="1"
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <Link to="/properties">
                <Button size="lg" className="w-full md:w-auto">
                  <Search className="mr-2" size={20} />
                  Search Facilities
                </Button>
              </Link>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Explore Our Facilities
            </h2>
            <p className="text-xl text-slate-600">
              Choose from a wide range of government-managed properties
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {facilities.map((facility, index) => {
              const Icon = facility.icon;
              return (
                <motion.div
                  key={facility.type}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Link to={`/properties?type=${facility.type}`}>
                    <Card hover className="h-full">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${facility.color} flex items-center justify-center mb-4`}>
                        <Icon size={32} className="text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        {facility.title}
                      </h3>
                      <p className="text-slate-600 mb-4">{facility.description}</p>
                      <p className="text-sm font-medium text-primary-600">
                        {facility.stats}
                      </p>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">500+</div>
              <div className="text-lg text-slate-600">Properties Available</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">10K+</div>
              <div className="text-lg text-slate-600">Successful Bookings</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">95%</div>
              <div className="text-lg text-slate-600">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

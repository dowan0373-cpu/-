import React, { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, where, orderBy } from '../firebase';
import { Photo } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn } from 'lucide-react';

interface PortfolioProps {
  category: 'homepage_hero' | 'executives' | 'org_chart';
  title?: string;
  description?: string;
}

const Portfolio: React.FC<PortfolioProps> = ({ category, title, description }) => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'photos'),
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const photoData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Photo[];
      setPhotos(photoData);
    });

    return () => unsubscribe();
  }, [category]);

  if (photos.length === 0) return null;

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto">
      {title && (
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter mb-4">{title}</h2>
          {description && <p className="text-gray-600 font-bold max-w-2xl mx-auto">{description}</p>}
          <div className="w-24 h-1 bg-[#001a33] mx-auto mt-6 rounded-full"></div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {photos.map((photo, index) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100 cursor-pointer"
            onClick={() => setSelectedPhoto(photo)}
          >
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src={photo.url}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-white mb-1">{photo.title}</h3>
                  {photo.description && <p className="text-gray-300 text-sm font-bold line-clamp-2">{photo.description}</p>}
                </div>
                <div className="bg-white/20 p-3 rounded-full backdrop-blur-md">
                  <ZoomIn className="text-white" size={24} />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
            onClick={() => setSelectedPhoto(null)}
          >
            <button
              className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors"
              onClick={() => setSelectedPhoto(null)}
            >
              <X size={48} strokeWidth={1} />
            </button>
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-5xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.title}
                className="max-h-[70vh] w-auto object-contain rounded-2xl shadow-2xl mb-8"
                referrerPolicy="no-referrer"
              />
              <div className="text-center text-white max-w-2xl px-4">
                <h3 className="text-3xl font-black mb-4 tracking-tighter">{selectedPhoto.title}</h3>
                {selectedPhoto.description && (
                  <p className="text-lg text-white/70 font-bold leading-relaxed">
                    {selectedPhoto.description}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Portfolio;

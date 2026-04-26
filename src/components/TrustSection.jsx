import React from 'react';
import { CheckCircle, Leaf, Shield, Heart } from 'lucide-react';

const TrustSection = () => {
  const trustPoints = [
    {
      icon: CheckCircle,
      title: "100% Natural",
      description: "Pure Multani Mitti from the finest sources"
    },
    {
      icon: Leaf,
      title: "No Chemicals",
      description: "Free from parabens, sulfates, and artificial additives"
    },
    {
      icon: Shield,
      title: "Dermatologically Safe",
      description: "Tested and proven safe for all skin types"
    },
    {
      icon: Heart,
      title: "Cruelty-Free",
      description: "Never tested on animals, always ethical"
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-white to-sand/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {trustPoints.map((point, index) => (
            <div
              key={index}
              className="text-center group hover:transform hover:scale-105 transition-all duration-300"
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-gold/10 rounded-full flex items-center justify-center group-hover:bg-gold/20 transition-colors duration-300">
                <point.icon className="w-8 h-8 text-gold" />
              </div>
              <h3 className="text-lg font-semibold text-brown mb-2">
                {point.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;

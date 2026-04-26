import React from 'react';
import { Droplets, Zap, Sun, Snowflake } from 'lucide-react';

const BenefitsSection = () => {
  const benefits = [
    {
      icon: Droplets,
      title: "Oil Control",
      description: "Absorbs excess oil and controls sebum production for matte, fresh skin",
      color: "from-brown/20 to-brown/40"
    },
    {
      icon: Zap,
      title: "Acne Reduction",
      description: "Deep cleanses pores and fights acne-causing bacteria for clearer skin",
      color: "from-brown/20 to-brown/40"
    },
    {
      icon: Sun,
      title: "Skin Brightening",
      description: "Removes dead skin cells and reveals brighter, more radiant complexion",
      color: "from-brown/20 to-brown/40"
    },
    {
      icon: Snowflake,
      title: "Cooling Effect",
      description: "Natural cooling properties soothe inflammation and calm irritated skin",
      color: "from-brown/20 to-brown/40"
    }
  ];

  return (
    <section id="benefits" className="py-20 bg-gradient-to-b from-sand/30 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-brown mb-6">
            Transform Your Skin
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover the powerful benefits of Multani Mitti that have been trusted for centuries 
            in Ayurvedic skincare traditions.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${benefit.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`}></div>
              
              {/* Icon */}
              <div className={`relative w-16 h-16 mx-auto mb-6 bg-gradient-to-br ${benefit.color} rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300`}>
                <benefit.icon className="w-8 h-8 text-brown" />
              </div>

              {/* Content */}
              <div className="relative text-center">
                <h3 className="text-xl font-semibold text-brown mb-3 group-hover:text-gold transition-colors duration-300">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {benefit.description}
                </p>
              </div>

              {/* Decorative Element */}
              <div className={`absolute top-4 right-4 w-2 h-2 bg-gradient-to-br ${benefit.color} rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;

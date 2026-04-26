import React from 'react';
import { Droplets, Clock, Sun, Sparkles } from 'lucide-react';

const HowToUse = ({ settings = {} }) => {
  const storeName = settings.storeName || 'Ayurmitti';

  const steps = [
    {
      icon: Droplets,
      title: "Mix",
      description: "Mix 2 tablespoons of Multani Mitti with rose water or plain water to form a smooth paste"
    },
    {
      icon: Sparkles,
      title: "Apply",
      description: "Apply evenly on clean face, avoiding eye area. Use gentle upward strokes"
    },
    {
      icon: Clock,
      title: "Wait",
      description: "Let it dry for 15-20 minutes or until the mask feels firm to touch"
    },
    {
      icon: Sparkles,
      title: "Rinse",
      description: "Wash off with lukewarm water using gentle circular motions. Pat dry with soft towel"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-brown mb-6">
            How to Use
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Follow these simple steps to get the most out of your {storeName} Multani Mitti experience.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Step Number */}
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-gold text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                {index + 1}
              </div>

              {/* Step Card */}
              <div className="bg-gradient-to-b from-sand/50 to-white rounded-2xl p-8 border border-sand/30 hover:shadow-lg transition-all duration-300 h-full">
                {/* Icon */}
                <div className="w-16 h-16 bg-brown/10 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                  <step.icon className="w-8 h-8 text-brown" />
                </div>

                {/* Content */}
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-brown mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowToUse;

import React from 'react';
import { Leaf, History, Award, Globe } from 'lucide-react';

const Ingredients = ({ settings = {} }) => {
  const storeName = settings.storeName || 'Ayurmitti';

  const ingredients = [
    {
      name: "Pure Multani Mitti",
      description: "Sourced from the finest clay deposits, our Multani Mitti is 100% natural and packed with minerals that nourish your skin.",
      benefits: ["Rich in minerals", "Deep cleansing", "Oil absorption", "Skin tightening"]
    },
    {
      name: "Natural Calcium Silicate",
      description: "This natural compound helps to remove dead skin cells and promotes cell regeneration for brighter, healthier skin.",
      benefits: ["Exfoliation", "Cell renewal", "Brightening", "Anti-aging"]
    },
    {
      name: "Magnesium & Iron Oxides",
      description: "Essential minerals that improve blood circulation and provide natural protection against environmental damage.",
      benefits: ["Blood circulation", "Natural protection", "Skin nourishment", "Anti-inflammatory"]
    }
  ];

  const ayurvedicPrinciples = [
    {
      icon: History,
      title: "5000 Years of Wisdom",
      description: "Multani Mitti has been used in Ayurvedic medicine for millennia, trusted by generations for its healing properties."
    },
    {
      icon: Leaf,
      title: "Panchabhuta Balance",
      description: "Balances the five elements (earth, water, fire, air, ether) in your body, promoting holistic skin health."
    },
    {
      icon: Award,
      title: "Tridosha Harmony",
      description: "Helps balance Vata, Pitta, and Kapha doshas, addressing the root cause of skin issues."
    },
    {
      icon: Globe,
      title: "Sustainably Sourced",
      description: "Ethically harvested from traditional sources, supporting local communities and preserving ancient practices."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-brown mb-6">
            The Ayurvedic Story
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover the ancient wisdom and natural power behind {storeName} Multani Mitti
          </p>
        </div>

        {/* Main Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div className="bg-gradient-to-br from-sand to-brown/10 rounded-3xl p-8 md:p-12">
            <h3 className="text-3xl font-serif font-bold text-brown mb-6">
              Ancient Wisdom, Modern Results
            </h3>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                In the heart of ancient India, sages discovered the remarkable healing properties of Multani Mitti - 
                nature's gift to humanity. This sacred clay, known as "Fuller's Earth" in the West, has been the 
                cornerstone of Ayurvedic skincare for over 5,000 years.
              </p>
              <p>
                Our Multani Mitti is sourced from the same pristine regions mentioned in ancient Ayurvedic texts. 
                Each batch is carefully processed using traditional methods that preserve its natural mineral content 
                and therapeutic properties.
              </p>
              <p>
                {storeName} reflects the earth-first philosophy behind the brand: simple ingredients, careful sourcing,
                and a formulation that stays close to the traditional way Multani Mitti has been used for generations.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-brown/5 to-gold/5 rounded-3xl p-8 md:p-12">
            <h3 className="text-3xl font-serif font-bold text-brown mb-6">
              The Science Behind the Magic
            </h3>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Modern science has now validated what Ayurvedic practitioners have known for centuries. 
                Multani Mitti's unique molecular structure allows it to absorb excess oil and impurities while 
                delivering essential minerals directly to your skin.
              </p>
              <p>
                Rich in silica, magnesium, calcium, and iron oxides, our Multani Mitti works at a cellular level 
                to detoxify, nourish, and rejuvenate your skin. The natural pH balance ensures it's gentle enough 
                for daily use while being powerful enough to deliver visible results.
              </p>
              <p>
                In practice, regular use can help absorb excess oil, refresh the skin, and support a cleaner-looking
                complexion when used consistently as part of a simple skincare routine.
              </p>
            </div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="mb-16">
          <h3 className="text-3xl font-serif font-bold text-brown mb-8 text-center">
            Pure Ingredients, Powerful Results
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ingredients.map((ingredient, index) => (
              <div key={index} className="bg-white border-2 border-sand/30 rounded-2xl p-6 hover:border-gold/50 transition-colors duration-300">
                <h4 className="text-xl font-semibold text-brown mb-3">
                  {ingredient.name}
                </h4>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  {ingredient.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {ingredient.benefits.map((benefit, i) => (
                    <span key={i} className="bg-gold/10 text-brown/80 px-3 py-1 rounded-full text-sm font-medium">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ayurvedic Principles */}
        <div className="bg-gradient-to-r from-brown to-gold rounded-3xl p-8 md:p-12 text-white">
          <h3 className="text-3xl font-serif font-bold mb-8 text-center">
            Guided by Ayurvedic Principles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ayurvedicPrinciples.map((principle, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <principle.icon className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-lg font-semibold mb-2">
                  {principle.title}
                </h4>
                <p className="text-white/90 text-sm leading-relaxed">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quality Promise */}
        <div className="mt-16 text-center bg-sand/30 rounded-3xl p-8 md:p-12">
          <h3 className="text-3xl font-serif font-bold text-brown mb-6">
            Our Quality Promise
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div>
              <div className="text-4xl font-bold text-gold mb-2">100%</div>
              <p className="text-gray-700">Authentic & Pure</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-gold mb-2">0%</div>
              <p className="text-gray-700">Chemicals & Additives</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-gold mb-2">GMP</div>
              <p className="text-gray-700">Certified Manufacturing</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Ingredients;
